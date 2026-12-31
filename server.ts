import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { EXAM_PROBLEMS } from './src/data/examData.ts';
import { QUESTIONS } from './src/data/questions.ts';
import {
  enforceGradingInvariants,
  validatePhotoPayloads,
  type GradeResult,
  type StepCategory,
  type TranscribeResult,
  type VerifiedProblemPayload,
} from './src/lib/fotoJawabanLogic.ts';

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function lookupVerifiedProblem(kind: unknown, id: unknown): VerifiedProblemPayload | null {
  if (typeof kind !== 'string' || typeof id !== 'string') return null;
  const cleanId = id.trim();
  if (!cleanId || cleanId.length > 80) return null;

  if (kind === 'bank') {
    const q = QUESTIONS.find((item) => item.id === cleanId);
    if (!q || (q.type !== 'isian' && q.type !== 'uraian')) return null;
    const isUraian = q.type === 'uraian';
    return {
      kind: 'bank',
      id: q.id,
      title: q.title,
      prompt: q.code ? `${q.prompt}\n\nKode:\n${q.code}` : q.prompt,
      verifiedSolution: [...q.solution, `Pengecekan n kecil: ${q.checkN}`],
      numericAnswer: q.numericAnswer,
      rubric: isUraian
        ? [
            { aspect: 'Cara penyelesaian (operasi dasar, rekurens/rumus, basis, metode, aljabar, konstanta)', maxPoints: 8 },
            { aspect: 'Jawaban akhir & kelas kompleksitas', maxPoints: 2 },
          ]
        : [
            { aspect: 'Cara penyelesaian (langkah hitung / rumus yang tepat)', maxPoints: 7 },
            { aspect: 'Jawaban akhir numerik', maxPoints: 3 },
          ],
    };
  }

  if (kind === 'exam') {
    const p = EXAM_PROBLEMS.find((item) => item.id === cleanId);
    if (!p) return null;
    return {
      kind: 'exam',
      id: p.id,
      title: `Soal ${p.number}: ${p.title}`,
      prompt: [
        p.story,
        p.code ? `Kode:\n${p.code}` : '',
        p.subQuestions.join('\n'),
      ]
        .filter(Boolean)
        .join('\n\n'),
      verifiedSolution: p.solutionSteps,
      rubric: p.rubric,
      correctionNote: p.correctionNote,
    };
  }

  return null;
}

function getSplitMaxPoints(rubric: VerifiedProblemPayload['rubric']): {
  methodMax: number;
  finalAnswerMax: number;
} {
  if (rubric.length <= 1) {
    const total = rubric[0]?.maxPoints ?? 10;
    const finalMax = Math.max(1, Math.round(total * 0.25));
    return { methodMax: Math.max(1, total - finalMax), finalAnswerMax: finalMax };
  }
  const finalIdx = rubric.length - 1;
  const finalCandidate = rubric[finalIdx];
  const isFinalLike = /akhir|jumlah operasi|kompleksitas|hasil/i.test(finalCandidate.aspect);
  if (isFinalLike) {
    const methodMax = rubric.slice(0, -1).reduce((s, r) => s + r.maxPoints, 0);
    return { methodMax: Math.max(1, methodMax), finalAnswerMax: Math.max(1, finalCandidate.maxPoints) };
  }
  const total = rubric.reduce((s, r) => s + r.maxPoints, 0);
  const finalMax = Math.max(1, Math.round(total * 0.2));
  return { methodMax: Math.max(1, total - finalMax), finalAnswerMax: finalMax };
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  const lower = raw.toLowerCase();
  if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'Kuota layanan AI sedang penuh. Coba lagi nanti atau gunakan pembahasan dan rubrik mandiri di bawah.',
    };
  }
  if (lower.includes('403') || lower.includes('api_key_invalid') || lower.includes('permission_denied')) {
    return {
      status: 503,
      message: 'Layanan AI belum dapat diakses dengan kunci API saat ini. Periksa konfigurasi di Settings > Secrets.',
    };
  }
  if (lower.includes('timeout') || lower.includes('deadline') || lower.includes('abort')) {
    return {
      status: 504,
      message: 'Waktu pemrosesan AI habis. Coba kirim ulang atau nilai mandiri memakai rubrik.',
    };
  }
  return {
    status: 502,
    message: 'Gagal memproses jawaban lewat AI saat ini. Silakan coba lagi atau nilai mandiri dengan rubrik.',
  };
}

const TRANSCRIBE_SCHEMA = {
  type: 'object',
  properties: {
    transcription: {
      type: 'string',
      description:
        'Transkripsi tulisan tangan baris demi baris dalam Bahasa Indonesia/notasi matematika polos. Tulis [tidak terbaca] untuk bagian yang kabur/tidak yakin. Jangan menebak.',
    },
    unreadableParts: {
      type: 'array',
      items: { type: 'string' },
      description:
        'Daftar pertanyaan singkat kepada mahasiswa untuk mengonfirmasi bagian tulisan tangan atau simbol yang kabur/meragukan. Kosongkan jika semuanya terbaca jelas.',
    },
    readingNote: {
      type: 'string',
      description: 'Catatan singkat 1 kalimat tentang keterbacaan foto.',
    },
  },
  required: ['transcription', 'unreadableParts', 'readingNote'],
} as const;

const STEP_CATEGORIES: StepCategory[] = [
  'operasi_dasar',
  'rekurens',
  'basis',
  'metode',
  'aljabar',
  'konstanta',
  'jawaban_akhir',
  'kelas_kompleksitas',
];

const GRADE_SCHEMA = {
  type: 'object',
  properties: {
    overallSummary: { type: 'string' },
    alternativeMethodAccepted: { type: 'boolean' },
    firstWrongLine: { type: 'string' },
    firstWrongReason: { type: 'string' },
    firstWrongFix: { type: 'string' },
    methodScore: { type: 'number' },
    finalAnswerScore: { type: 'number' },
    finalAnswerCorrect: { type: 'boolean' },
    steps: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          category: { type: 'string', enum: STEP_CATEGORIES },
          label: { type: 'string' },
          status: { type: 'string', enum: ['benar', 'salah', 'tidak_terlihat', 'tidak_berlaku'] },
          studentLine: { type: 'string' },
          explanation: { type: 'string' },
          correction: { type: 'string' },
        },
        required: ['category', 'label', 'status', 'studentLine', 'explanation', 'correction'],
      },
    },
    aiDisclaimer: { type: 'string' },
  },
  required: [
    'overallSummary',
    'alternativeMethodAccepted',
    'firstWrongLine',
    'firstWrongReason',
    'firstWrongFix',
    'methodScore',
    'finalAnswerScore',
    'finalAnswerCorrect',
    'steps',
    'aiDisclaimer',
  ],
} as const;

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '14mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health check for debugging
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, aiConfigured: !!getGeminiClient() });
  });

  // Step 1: Transcribe handwritten solution photos without guessing unreadable parts
  app.post('/api/foto-jawaban/transcribe', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Layanan AI belum aktif di server. Kamu tetap bisa membuka pembahasan dan rubrik untuk menilai sendiri.',
      });
      return;
    }

    const body = req.body as { kind?: unknown; problemId?: unknown; images?: unknown };
    const problem = lookupVerifiedProblem(body?.kind, body?.problemId);
    if (!problem) {
      res.status(400).json({ error: 'Soal tidak ditemukan atau tidak mendukung unggah foto.' });
      return;
    }

    const imgCheck = validatePhotoPayloads(body?.images, 4);
    if (!imgCheck.ok) {
      res.status(400).json({ error: imgCheck.error });
      return;
    }

    try {
      const contentBlocks: Array<
        { type: 'image'; mime_type: string; data: string } | { type: 'text'; text: string }
      > = imgCheck.images.map((img) => ({
        type: 'image' as const,
        mime_type: img.mimeType,
        data: img.data,
      }));

      contentBlocks.push({
        type: 'text',
        text: [
          `Tugas: Transkripsikan tulisan tangan mahasiswa dari foto berikut untuk soal "${problem.title}".`,
          `Konteks soal (hanya untuk membantu membaca istilah algoritma, BUKAN untuk mengarang jawaban mahasiswa):`,
          problem.prompt,
          '',
          'Aturan WAJIB:',
          '1. Baca semua foto sesuai urutan (Foto 1, Foto 2, ...). Tulis baris demi baris apa adanya.',
          '2. JANGAN menebak angka, tanda +/-, pangkat, subskrip, batas sigma, atau kata yang kabur/terpotong.',
          '3. Jika ada bagian yang tidak terbaca atau meragukan, tulis [tidak terbaca] pada transkripsi DAN tambahkan pertanyaan singkat di unreadableParts.',
          '4. Jangan menilai benar/salah di tahap ini. Jangan menyebut atau menyimpan nama/NIM jika kebetulan terlihat.',
        ].join('\n'),
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: contentBlocks,
        system_instruction:
          'Kamu adalah asisten OCR matematika yang teliti dan jujur dalam Bahasa Indonesia. Jika ragu terhadap satu karakter, tandai sebagai tidak terbaca dan tanyakan ke mahasiswa.',
        generation_config: { thinking_level: 'medium' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: TRANSCRIBE_SCHEMA as unknown as Record<string, unknown>,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Model AI tidak mengembalikan teks transkripsi.' });
        return;
      }

      const parsed = JSON.parse(rawText) as Partial<TranscribeResult>;
      const result: TranscribeResult = {
        transcription: typeof parsed.transcription === 'string' ? parsed.transcription : '',
        unreadableParts: Array.isArray(parsed.unreadableParts)
          ? parsed.unreadableParts.filter((s): s is string => typeof s === 'string').slice(0, 12)
          : [],
        readingNote:
          typeof parsed.readingNote === 'string'
            ? parsed.readingNote
            : 'Periksa kembali hasil bacaan di bawah sebelum dinilai.',
      };

      res.json(result);
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Step 2: Grade confirmed transcription (optionally with photos) step-by-step
  app.post('/api/foto-jawaban/grade', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Layanan AI belum aktif di server. Kamu tetap bisa membuka pembahasan dan rubrik untuk menilai sendiri.',
      });
      return;
    }

    const body = req.body as {
      kind?: unknown;
      problemId?: unknown;
      transcription?: unknown;
      images?: unknown;
    };

    const problem = lookupVerifiedProblem(body?.kind, body?.problemId);
    if (!problem) {
      res.status(400).json({ error: 'Soal tidak ditemukan atau tidak mendukung penilaian foto.' });
      return;
    }

    const transcription = typeof body?.transcription === 'string' ? body.transcription.trim() : '';
    if (!transcription || transcription.length > 15000) {
      res.status(400).json({ error: 'Teks jawaban hasil bacaan kosong atau terlalu panjang.' });
      return;
    }

    let validatedImages: Array<{ mimeType: string; data: string }> = [];
    if (body?.images !== undefined && Array.isArray(body.images) && body.images.length > 0) {
      const imgCheck = validatePhotoPayloads(body.images, 4);
      if (!imgCheck.ok) {
        res.status(400).json({ error: imgCheck.error });
        return;
      }
      validatedImages = imgCheck.images;
    }

    const { methodMax, finalAnswerMax } = getSplitMaxPoints(problem.rubric);

    try {
      const contentBlocks: Array<
        { type: 'image'; mime_type: string; data: string } | { type: 'text'; text: string }
      > = validatedImages.map((img) => ({
        type: 'image' as const,
        mime_type: img.mimeType,
        data: img.data,
      }));

      contentBlocks.push({
        type: 'text',
        text: [
          '=== SOAL ===',
          problem.title,
          problem.prompt,
          '',
          '=== KUNCI JAWABAN TERVERIFIKASI ===',
          problem.verifiedSolution.map((s, i) => `${i + 1}. ${s}`).join('\n'),
          problem.numericAnswer !== undefined ? `Angka akhir terverifikasi: ${problem.numericAnswer}` : '',
          problem.correctionNote ? `Catatan koreksi penting: ${problem.correctionNote}` : '',
          '',
          '=== RUBRIK PENILAIAN ===',
          problem.rubric.map((r) => `- ${r.aspect} (maks ${r.maxPoints} poin)`).join('\n'),
          `Pemisahan skor yang WAJIB dipakai:`,
          `- methodMax (Cara penyelesaian) = ${methodMax}`,
          `- finalAnswerMax (Jawaban akhir) = ${finalAnswerMax}`,
          '',
          '=== JAWABAN MAHASISWA (SUDAH DIKONFIRMASI/DIKOREKSI) ===',
          transcription,
          '',
          '=== INSTRUKSI PENILAIAN ===',
          '1. Utamakan teks jawaban yang sudah dikonfirmasi mahasiswa. Foto hanya sebagai rujukan visual.',
          '2. Periksa WAJIB 8 aspek secara berurutan di array steps:',
          '   operasi_dasar, rekurens, basis, metode, aljabar, konstanta, jawaban_akhir, kelas_kompleksitas.',
          '   Jika sebuah aspek memang tidak relevan untuk soal ini (misalnya soal iteratif tidak punya rekurens), beri status "tidak_berlaku". Jika seharusnya ada tetapi tidak tertulis di jawaban mahasiswa, beri status "tidak_terlihat".',
          '3. Cara penyelesaian lain yang sah secara matematis (misalnya substitusi vs pohon rekursi vs induksi vs Teorema Master) tetap diterima penuh bila langkah dan alasannya benar. Set alternativeMethodAccepted = true jika memakai cara sah selain kunci.',
          '4. Jika ada kesalahan, isi firstWrongLine dengan kutipan persis baris PERTAMA yang salah, firstWrongReason dengan alasan singkat yang ramah seperti dosen sabar, dan firstWrongFix dengan cara memperbaikinya. Jika tidak ada kesalahan sama sekali, isi ketiga string tersebut dengan "".',
          `5. Nilai cara penyelesaian (methodScore dari 0 sampai ${methodMax}) dan jawaban akhir (finalAnswerScore dari 0 sampai ${finalAnswerMax}) secara TERPISAH.`,
          '6. ATURAN TEGAS: Jika jawaban akhir benar tetapi cara penyelesaiannya salah atau lompat tanpa dasar yang benar, JANGAN beri nilai penuh.',
          '7. Jangan menulis nama/NIM mahasiswa. Gunakan Bahasa Indonesia yang jelas dan ramah untuk pemula.',
        ]
          .filter((line) => line !== undefined)
          .join('\n'),
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: contentBlocks,
        system_instruction:
          'Kamu adalah dosen Analisis Kompleksitas Algoritma yang sabar, adil, dan teliti. Kamu membandingkan jawaban mahasiswa terhadap kunci terverifikasi dan rubrik secara jujur. Cara lain yang benar tetap diterima; jawaban akhir benar dengan cara salah tidak mendapat nilai penuh.',
        generation_config: { thinking_level: 'high' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: GRADE_SCHEMA as unknown as Record<string, unknown>,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Model AI tidak mengembalikan hasil penilaian.' });
        return;
      }

      const parsed = JSON.parse(rawText) as Partial<GradeResult>;
      const safeSteps = Array.isArray(parsed.steps)
        ? parsed.steps
            .filter(
              (s): s is GradeResult['steps'][number] =>
                !!s &&
                typeof s === 'object' &&
                STEP_CATEGORIES.includes(s.category as StepCategory)
            )
            .map((s) => ({
              category: s.category,
              label: typeof s.label === 'string' ? s.label : s.category,
              status:
                s.status === 'benar' ||
                s.status === 'salah' ||
                s.status === 'tidak_terlihat' ||
                s.status === 'tidak_berlaku'
                  ? s.status
                  : 'tidak_terlihat',
              studentLine: typeof s.studentLine === 'string' ? s.studentLine : '',
              explanation: typeof s.explanation === 'string' ? s.explanation : '',
              correction: typeof s.correction === 'string' ? s.correction : '',
            }))
        : [];

      const normalized = enforceGradingInvariants({
        overallSummary:
          typeof parsed.overallSummary === 'string'
            ? parsed.overallSummary
            : 'Penilaian selesai. Periksa rincian tiap langkah di bawah.',
        alternativeMethodAccepted: !!parsed.alternativeMethodAccepted,
        firstWrongLine: typeof parsed.firstWrongLine === 'string' ? parsed.firstWrongLine : null,
        firstWrongReason:
          typeof parsed.firstWrongReason === 'string' ? parsed.firstWrongReason : null,
        firstWrongFix: typeof parsed.firstWrongFix === 'string' ? parsed.firstWrongFix : null,
        methodScore: Number(parsed.methodScore ?? 0),
        methodMax,
        finalAnswerScore: Number(parsed.finalAnswerScore ?? 0),
        finalAnswerMax,
        finalAnswerCorrect: !!parsed.finalAnswerCorrect,
        steps: safeSteps,
        aiDisclaimer:
          typeof parsed.aiDisclaimer === 'string' && parsed.aiDisclaimer.trim()
            ? parsed.aiDisclaimer
            : 'Catatan: Penilaian AI dapat salah membaca tulisan tangan atau simbol. Cocokkan selalu dengan pembahasan dan rubrik.',
      });

      res.json(normalized);
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Mount Vite middlewares in dev, serve dist/ in production
  if (!isProd) {
    // Vite 8 injects /@vite/client which still attempts ws://localhost:24678
    // even with hmr: false and ws: false in middlewareMode. Serve a minimal
    // WebSocket-free shim with Vite's 5 client exports so styles and modules
    // work cleanly with zero console WebSocket errors behind the proxy.
    app.get('/@vite/client', (_req: Request, res: Response) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function injectQuery(url, queryToInject) {
  if (typeof url !== 'string' || !url || (url[0] !== '.' && url[0] !== '/')) return url;
  const parts = url.split('#');
  const base = parts[0];
  const hash = parts.length > 1 ? '#' + parts.slice(1).join('#') : '';
  const sep = base.includes('?') ? '&' : '?';
  return base + sep + queryToInject + hash;
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    decline() {},
    on() {},
    off() {},
    send() {},
  };
}
export class ErrorOverlay extends HTMLElement {
  constructor(err) {
    super();
    this.textContent = err && err.message ? String(err.message) : '';
  }
}
if (typeof customElements !== 'undefined' && !customElements.get('vite-error-overlay')) {
  customElements.define('vite-error-overlay', ErrorOverlay);
}
`);
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AKA Lab server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

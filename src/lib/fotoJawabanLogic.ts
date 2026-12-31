export type StepCategory =
  | 'operasi_dasar'
  | 'rekurens'
  | 'basis'
  | 'metode'
  | 'aljabar'
  | 'konstanta'
  | 'jawaban_akhir'
  | 'kelas_kompleksitas';

export const STEP_CATEGORY_LABELS: Record<StepCategory, string> = {
  operasi_dasar: 'Operasi dasar',
  rekurens: 'Relasi rekurens',
  basis: 'Kondisi basis',
  metode: 'Metode',
  aljabar: 'Aljabar',
  konstanta: 'Konstanta',
  jawaban_akhir: 'Jawaban akhir',
  kelas_kompleksitas: 'Kelas kompleksitas',
};

export type StepVerdict = 'benar' | 'salah' | 'tidak_terlihat' | 'tidak_berlaku';

export interface TranscribeResult {
  transcription: string;
  unreadableParts: string[];
  readingNote: string;
}

export interface GradedStep {
  category: StepCategory;
  label: string;
  status: StepVerdict;
  studentLine: string;
  explanation: string;
  correction: string;
}

export interface GradeResult {
  overallSummary: string;
  alternativeMethodAccepted: boolean;
  firstWrongLine: string | null;
  firstWrongReason: string | null;
  firstWrongFix: string | null;
  methodScore: number;
  methodMax: number;
  finalAnswerScore: number;
  finalAnswerMax: number;
  finalAnswerCorrect: boolean;
  steps: GradedStep[];
  aiDisclaimer: string;
}

export interface RubricItem {
  aspect: string;
  maxPoints: number;
}

export interface VerifiedProblemPayload {
  kind: 'bank' | 'exam';
  id: string;
  title: string;
  prompt: string;
  verifiedSolution: string[];
  rubric: RubricItem[];
  numericAnswer?: number;
  correctionNote?: string;
}

const MAX_METHOD_RATIO_IF_WRONG_METHOD = 1; // method itself is scored honestly
const DEFAULT_FINAL_ANSWER_CAP_IF_METHOD_WRONG = 0.25;

/**
 * Enforces the strict pedagogical grading rule:
 * "Jawaban akhir benar dengan cara salah tidak diberi nilai penuh."
 * Also clamps scores strictly to valid [0, max] bounds.
 */
export function enforceGradingInvariants(raw: GradeResult): GradeResult {
  const methodMax = Math.max(1, Math.round(raw.methodMax || 8));
  const finalAnswerMax = Math.max(1, Math.round(raw.finalAnswerMax || 2));

  const hasWrongMethodStep = raw.steps.some(
    (s) =>
      s.status === 'salah' &&
      s.category !== 'jawaban_akhir' &&
      s.category !== 'kelas_kompleksitas'
  );

  let methodScore = Math.min(methodMax, Math.max(0, Math.round(raw.methodScore || 0)));
  let finalAnswerScore = Math.min(
    finalAnswerMax,
    Math.max(0, Math.round(raw.finalAnswerScore || 0))
  );

  if (hasWrongMethodStep) {
    // Ensure wrong method cannot earn full combined points even if final answer matches.
    if (methodScore >= methodMax) {
      methodScore = Math.max(0, methodMax - 1);
    }
    const totalMax = methodMax + finalAnswerMax;
    const totalGot = methodScore + finalAnswerScore;
    if (totalGot >= totalMax) {
      methodScore = Math.max(0, Math.floor(methodMax * DEFAULT_FINAL_ANSWER_CAP_IF_METHOD_WRONG));
    }
  } else {
    methodScore = Math.min(Math.round(methodMax * MAX_METHOD_RATIO_IF_WRONG_METHOD), methodScore);
  }

  return {
    ...raw,
    methodScore,
    methodMax,
    finalAnswerScore,
    finalAnswerMax,
    firstWrongLine: raw.firstWrongLine?.trim() || null,
    firstWrongReason: raw.firstWrongReason?.trim() || null,
    firstWrongFix: raw.firstWrongFix?.trim() || null,
    aiDisclaimer:
      raw.aiDisclaimer?.trim() ||
      'Catatan: Penilaian AI dapat salah membaca tulisan tangan atau simbol matematika. Selalu cocokkan dengan pembahasan dan rubrik di bawah.',
  };
}

export interface ValidatedImageInput {
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  data: string;
}

const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const BASE64_REGEX = /^[A-Za-z0-9+/]+={0,2}$/;

/** Validates uploaded photo arrays strictly on the server before calling Gemini. */
export function validatePhotoPayloads(
  images: unknown,
  maxPhotos = 4,
  maxCharsPerImage = 5_500_000
): { ok: true; images: ValidatedImageInput[] } | { ok: false; error: string } {
  if (!Array.isArray(images) || images.length === 0) {
    return { ok: false, error: 'Unggah minimal 1 foto jawaban.' };
  }
  if (images.length > maxPhotos) {
    return { ok: false, error: `Maksimal ${maxPhotos} foto per pengiriman.` };
  }

  const out: ValidatedImageInput[] = [];
  for (let i = 0; i < images.length; i += 1) {
    const item = images[i] as { mimeType?: unknown; data?: unknown } | null;
    if (!item || typeof item.mimeType !== 'string' || typeof item.data !== 'string') {
      return { ok: false, error: `Format foto ke-${i + 1} tidak valid.` };
    }
    const mimeType = item.mimeType.trim().toLowerCase();
    if (!ALLOWED_MIMES.has(mimeType)) {
      return {
        ok: false,
        error: `Tipe file foto ke-${i + 1} tidak didukung (gunakan JPEG, PNG, atau WebP).`,
      };
    }
    const cleanData = item.data.replace(/\s+/g, '');
    if (!cleanData || cleanData.length > maxCharsPerImage || !BASE64_REGEX.test(cleanData)) {
      return {
        ok: false,
        error: `Ukuran atau isi foto ke-${i + 1} tidak valid (maks ~4 MB per foto).`,
      };
    }
    out.push({
      mimeType: mimeType as ValidatedImageInput['mimeType'],
      data: cleanData,
    });
  }

  return { ok: true, images: out };
}

import { useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crop,
  ImagePlus,
  Loader2,
  RefreshCw,
  RotateCw,
  Send,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { GradeResult, RubricItem, StepVerdict, TranscribeResult } from '../lib/fotoJawabanLogic';
import {
  DEFAULT_CROP,
  MAX_PHOTOS,
  fileToDataUrl,
  formatKB,
  processPhotoDataUrl,
  rotateNext,
  stripDataUrlPrefix,
  type CropRect,
  type DraftPhoto,
} from '../lib/imageUtils';
import { PhotoCropModal } from './PhotoCropModal';

type Stage = 'idle' | 'transcribing' | 'review' | 'grading' | 'graded' | 'error';

export interface FotoJawabanPanelProps {
  kind: 'bank' | 'exam';
  problemId: string;
  problemTitle: string;
  fallbackSolution: string[];
  fallbackRubric?: RubricItem[];
  onShowFallback?: () => void;
  onGraded?: (result: GradeResult) => void;
}

const VERDICT_META: Record<
  StepVerdict,
  { label: string; badgeCls: string; icon: typeof CheckCircle2 }
> = {
  benar: {
    label: 'Benar',
    badgeCls:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
    icon: CheckCircle2,
  },
  salah: {
    label: 'Salah',
    badgeCls:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60',
    icon: XCircle,
  },
  tidak_terlihat: {
    label: 'Perlu dicek',
    badgeCls:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
    icon: AlertTriangle,
  },
  tidak_berlaku: {
    label: 'Tidak berlaku',
    badgeCls:
      'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
    icon: AlertCircle,
  },
};

function makePhotoId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function FotoJawabanPanel({
  kind,
  problemId,
  problemTitle,
  fallbackSolution,
  fallbackRubric,
  onShowFallback,
  onGraded,
}: FotoJawabanPanelProps) {
  const [open, setOpen] = useState(false);
  const [photos, setPhotos] = useState<DraftPhoto[]>([]);
  const [cropTargetId, setCropTargetId] = useState<string | null>(null);
  const [processingUpload, setProcessingUpload] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const [stage, setStage] = useState<Stage>('idle');
  const [lastFailedAction, setLastFailedAction] = useState<'transcribe' | 'grade' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [transcribeInfo, setTranscribeInfo] = useState<TranscribeResult | null>(null);
  const [editedText, setEditedText] = useState('');
  const [gradeResult, setGradeResult] = useState<GradeResult | null>(null);

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const cropTarget = cropTargetId ? photos.find((p) => p.id === cropTargetId) ?? null : null;

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadNotice(null);

    const remaining = MAX_PHOTOS - photos.length;
    if (remaining <= 0) {
      setUploadNotice(`Maksimal ${MAX_PHOTOS} foto per jawaban. Hapus salah satu foto untuk mengganti.`);
      return;
    }

    const picked = Array.from(fileList).slice(0, remaining);
    if (fileList.length > remaining) {
      setUploadNotice(`Hanya ${remaining} foto pertama yang ditambahkan (batas maksimal ${MAX_PHOTOS} foto).`);
    }

    setProcessingUpload(true);
    try {
      const added: DraftPhoto[] = [];
      for (const file of picked) {
        if (!file.type.startsWith('image/')) {
          setUploadNotice(`File "${file.name}" bukan gambar. Pilih file JPG, PNG, atau WebP.`);
          continue;
        }
        const sourceUrl = await fileToDataUrl(file);
        const processed = await processPhotoDataUrl(sourceUrl, 0, DEFAULT_CROP);
        added.push({
          id: makePhotoId(),
          name: file.name || 'foto-jawaban.jpg',
          sourceUrl,
          rotationDeg: 0,
          crop: DEFAULT_CROP,
          compressedDataUrl: processed.dataUrl,
          compressedBytes: processed.bytes,
          mimeType: 'image/jpeg',
        });
      }
      if (added.length > 0) {
        setPhotos((prev) => [...prev, ...added]);
        if (stage === 'error') {
          setStage('idle');
          setErrorMsg(null);
        }
      }
    } catch (err) {
      setUploadNotice(
        err instanceof Error ? err.message : 'Gagal memproses foto. Coba ambil ulang gambar.'
      );
    } finally {
      setProcessingUpload(false);
      if (cameraInputRef.current) cameraInputRef.current.value = '';
      if (galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  const handleRotate = async (id: string) => {
    const target = photos.find((p) => p.id === id);
    if (!target) return;
    const nextDeg = rotateNext(target.rotationDeg);
    setProcessingUpload(true);
    try {
      const processed = await processPhotoDataUrl(target.sourceUrl, nextDeg, DEFAULT_CROP);
      setPhotos((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                rotationDeg: nextDeg,
                crop: DEFAULT_CROP,
                compressedDataUrl: processed.dataUrl,
                compressedBytes: processed.bytes,
              }
            : p
        )
      );
    } catch {
      setUploadNotice('Gagal memutar foto. Coba lagi.');
    } finally {
      setProcessingUpload(false);
    }
  };

  const handleApplyCrop = async (crop: CropRect) => {
    if (!cropTarget) return;
    const targetId = cropTarget.id;
    const sourceUrl = cropTarget.sourceUrl;
    const rotationDeg = cropTarget.rotationDeg;
    setCropTargetId(null);
    setProcessingUpload(true);
    try {
      const processed = await processPhotoDataUrl(sourceUrl, rotationDeg, crop);
      setPhotos((prev) =>
        prev.map((p) =>
          p.id === targetId
            ? {
                ...p,
                crop,
                compressedDataUrl: processed.dataUrl,
                compressedBytes: processed.bytes,
              }
            : p
        )
      );
    } catch {
      setUploadNotice('Gagal memotong foto. Coba lagi.');
    } finally {
      setProcessingUpload(false);
    }
  };

  const handleRemove = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    setUploadNotice(null);
  };

  const buildImagePayload = () => {
    const images: { mimeType: string; data: string }[] = [];
    for (const p of photos) {
      const parsed = stripDataUrlPrefix(p.compressedDataUrl);
      if (!parsed) {
        throw new Error(`Data foto "${p.name}" tidak valid. Hapus dan unggah ulang.`);
      }
      images.push(parsed);
    }
    return images;
  };

  const runTranscribe = async () => {
    if (photos.length === 0) {
      setUploadNotice('Tambahkan minimal 1 foto jawaban terlebih dahulu.');
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setLastFailedAction('transcribe');
      setErrorMsg(
        'Perangkat sedang offline. Pemeriksaan foto membutuhkan koneksi internet — gunakan pembahasan dan rubrik di bawah untuk menilai mandiri.'
      );
      setStage('error');
      onShowFallback?.();
      return;
    }

    setStage('transcribing');
    setErrorMsg(null);
    setLastFailedAction(null);
    setUploadNotice(null);

    try {
      const images = buildImagePayload();
      const resp = await fetch('/api/foto-jawaban/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, problemId, images }),
      });

      const body = (await resp.json().catch(() => ({}))) as Partial<TranscribeResult> & {
        error?: string;
      };

      if (!resp.ok) {
        throw new Error(
          body.error || 'Gagal membaca tulisan dari foto. Coba lagi atau gunakan rubrik mandiri.'
        );
      }

      const result: TranscribeResult = {
        transcription: typeof body.transcription === 'string' ? body.transcription : '',
        unreadableParts: Array.isArray(body.unreadableParts) ? body.unreadableParts : [],
        readingNote: typeof body.readingNote === 'string' ? body.readingNote : '',
      };

      setTranscribeInfo(result);
      setEditedText(result.transcription);
      setStage('review');
    } catch (err) {
      setLastFailedAction('transcribe');
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Tidak dapat terhubung ke layanan penilaian. Gunakan pembahasan di bawah untuk menilai mandiri.'
      );
      setStage('error');
      onShowFallback?.();
    }
  };

  const runGrade = async () => {
    if (!editedText.trim()) {
      setUploadNotice('Isi atau perbaiki hasil bacaan tulisan sebelum dinilai.');
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setLastFailedAction('grade');
      setErrorMsg(
        'Perangkat sedang offline. Penilaian membutuhkan koneksi internet — gunakan pembahasan dan rubrik di bawah untuk menilai mandiri.'
      );
      setStage('error');
      onShowFallback?.();
      return;
    }

    setStage('grading');
    setErrorMsg(null);
    setLastFailedAction(null);
    setUploadNotice(null);

    try {
      const images = buildImagePayload();
      const resp = await fetch('/api/foto-jawaban/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind,
          problemId,
          transcription: editedText.trim(),
          images,
        }),
      });

      const body = (await resp.json().catch(() => ({}))) as Partial<GradeResult> & {
        error?: string;
      };

      if (!resp.ok) {
        throw new Error(
          body.error || 'Gagal menilai jawaban. Coba lagi atau gunakan rubrik mandiri.'
        );
      }

      const result = body as GradeResult;
      setGradeResult(result);
      setStage('graded');
      onGraded?.(result);
    } catch (err) {
      setLastFailedAction('grade');
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Tidak dapat terhubung ke layanan penilaian. Gunakan pembahasan di bawah untuk menilai mandiri.'
      );
      setStage('error');
      onShowFallback?.();
    }
  };

  const handleRetry = () => {
    if (lastFailedAction === 'grade') {
      void runGrade();
    } else {
      void runTranscribe();
    }
  };

  const resetToUpload = () => {
    setStage('idle');
    setErrorMsg(null);
    setLastFailedAction(null);
    setGradeResult(null);
  };

  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-[#f8f8fc] dark:border-slate-800 dark:bg-[#101225]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm font-semibold text-[#1b1c32] hover:bg-slate-100/70 dark:text-slate-100 dark:hover:bg-slate-800/50 rounded-xl cursor-pointer"
      >
        <span className="flex items-center gap-2">
          <Camera className="h-4 w-4 text-[#6d4aff] dark:text-[#a78bfa]" />
          <span>Foto Jawaban</span>
          {photos.length > 0 && (
            <span className="font-mono text-xs font-normal text-slate-500 dark:text-slate-400">
              ({photos.length}/{MAX_PHOTOS} foto)
            </span>
          )}
        </span>
        {open ? (
          <ChevronUp className="h-4 w-4 text-slate-500" />
        ) : (
          <ChevronDown className="h-4 w-4 text-slate-500" />
        )}
      </button>

      {open && (
        <div className="border-t border-slate-200 px-4 py-4 dark:border-slate-800">
          {/* Privacy notice */}
          <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-[#16182c] dark:text-slate-300">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#6d4aff] dark:text-[#a78bfa]" />
            <p>
              <strong>Privasi:</strong> Foto dikirim ke layanan AI hanya untuk dibaca dan dinilai,
              tidak disimpan permanen di server kami. Sebaiknya <strong>jangan memotret nama atau NIM</strong>{' '}
              (potong bagian identitas sebelum mengirim).
            </p>
          </div>

          {/* Hidden file inputs */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            aria-label={`Ambil foto jawaban untuk ${problemTitle}`}
            onChange={(e) => void handleFilesSelected(e.target.files)}
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            aria-label={`Pilih foto dari galeri untuk ${problemTitle}`}
            onChange={(e) => void handleFilesSelected(e.target.files)}
          />

          {/* Stage: Upload & edit photos */}
          {(stage === 'idle' || stage === 'transcribing' || stage === 'error') && (
            <div className="mt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={processingUpload || stage === 'transcribing' || photos.length >= MAX_PHOTOS}
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-[#1b1c32] hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-[#16182c] dark:text-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>Ambil Foto</span>
                </button>
                <button
                  type="button"
                  disabled={processingUpload || stage === 'transcribing' || photos.length >= MAX_PHOTOS}
                  onClick={() => galleryInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-[#1b1c32] hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-[#16182c] dark:text-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>Pilih dari Galeri</span>
                </button>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Maksimal {MAX_PHOTOS} foto (otomatis dikompres)
                </span>
              </div>

              {processingUpload && (
                <p className="mt-3 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#6d4aff]" />
                  <span>Memproses dan mengompres gambar...</span>
                </p>
              )}

              {uploadNotice && (
                <p
                  role="alert"
                  className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/35 dark:text-amber-100"
                >
                  {uploadNotice}
                </p>
              )}

              {photos.length > 0 && (
                <div
                  className={
                    photos.length === 1
                      ? 'mt-4 max-w-sm'
                      : 'mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2'
                  }
                >
                  {photos.map((photo, idx) => (
                    <div
                      key={photo.id}
                      className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#16182c]"
                    >
                      <div className="flex aspect-[4/3] items-center justify-center bg-slate-100 dark:bg-[#0b0d1b]">
                        <img
                          src={photo.compressedDataUrl}
                          alt={`Pratinjau foto jawaban ${idx + 1}: ${photo.name}`}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-2.5 py-2 text-xs dark:border-slate-800">
                        <span className="min-w-0 truncate font-mono text-slate-600 dark:text-slate-400">
                          {idx + 1}. {formatKB(photo.compressedBytes)}
                        </span>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            disabled={processingUpload || stage === 'transcribing'}
                            onClick={() => void handleRotate(photo.id)}
                            aria-label={`Putar foto ${idx + 1} sebesar 90 derajat`}
                            className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-[#1b1c32] hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <RotateCw className="h-3 w-3" />
                            <span>Putar</span>
                          </button>
                          <button
                            type="button"
                            disabled={processingUpload || stage === 'transcribing'}
                            onClick={() => setCropTargetId(photo.id)}
                            aria-label={`Potong foto ${idx + 1}`}
                            className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-[#1b1c32] hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Crop className="h-3 w-3" />
                            <span>Potong</span>
                          </button>
                          <button
                            type="button"
                            disabled={processingUpload || stage === 'transcribing'}
                            onClick={() => handleRemove(photo.id)}
                            aria-label={`Hapus foto ${idx + 1}`}
                            className="inline-flex items-center gap-1 rounded border border-rose-200 px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900/70 dark:text-rose-300 dark:hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {photos.length > 0 && stage !== 'transcribing' && (
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={processingUpload}
                    onClick={() => void runTranscribe()}
                    className="aka-gradient-btn inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-60 cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>Kirim</span>
                  </button>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Langkah 1: AI membaca tulisanmu dulu agar bisa kamu periksa sebelum dinilai.
                  </span>
                </div>
              )}

              {stage === 'transcribing' && (
                <div
                  role="status"
                  className="mt-4 flex items-center gap-2.5 rounded-lg border border-[#6d4aff]/30 bg-white px-4 py-3 text-sm text-[#1b1c32] dark:border-[#a78bfa]/30 dark:bg-[#16182c] dark:text-slate-100"
                >
                  <Loader2 className="h-4 w-4 animate-spin text-[#6d4aff] dark:text-[#a78bfa]" />
                  <span>Membaca tulisan tangan dari foto...</span>
                </div>
              )}
            </div>
          )}

          {/* Stage: Review & Edit Transcription */}
          {(stage === 'review' || stage === 'grading') && (
            <div className="mt-4 space-y-3">
              <div className="text-sm font-semibold text-[#1b1c32] dark:text-white">
                Langkah 1 — Periksa hasil bacaan tulisanmu
              </div>
              {transcribeInfo?.readingNote && (
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {transcribeInfo.readingNote}
                </p>
              )}

              {transcribeInfo && transcribeInfo.unreadableParts.length > 0 && (
                <div className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/35 dark:text-amber-100">
                  <div className="font-semibold">
                    Bagian yang tidak terbaca — mohon klarifikasi (tidak ditebak):
                  </div>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5">
                    {transcribeInfo.unreadableParts.map((part, i) => (
                      <li key={i}>{part}</li>
                    ))}
                  </ul>
                </div>
              )}

              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Hasil bacaan (boleh kamu koreksi jika ada huruf atau simbol yang salah terbaca)
                <textarea
                  rows={6}
                  disabled={stage === 'grading'}
                  value={editedText}
                  onChange={(e) => setEditedText(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-sm text-[#1b1c32] dark:border-slate-700 dark:bg-[#16182c] dark:text-slate-100"
                />
              </label>

              {uploadNotice && (
                <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">
                  {uploadNotice}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={stage === 'grading'}
                  onClick={() => setStage('idle')}
                  className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-[#1b1c32] hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-[#16182c] dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Kembali ke foto
                </button>
                <button
                  type="button"
                  disabled={stage === 'grading'}
                  onClick={() => void runGrade()}
                  className="aka-gradient-btn inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-60 cursor-pointer"
                >
                  {stage === 'grading' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Menilai langkah...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Nilai Jawaban</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Stage: Graded */}
          {stage === 'graded' && gradeResult && (
            <div className="mt-4 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#16182c]">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-[#1b1c32] dark:text-white">
                    Ringkasan Penilaian
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {gradeResult.overallSummary}
                  </p>
                  {gradeResult.alternativeMethodAccepted && (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Metode penyelesaian alternatif yang sah diterima.</span>
                    </p>
                  )}
                </div>

                {/* Separate method vs final answer scores */}
                <div className="flex shrink-0 flex-wrap gap-3 text-center tabular-nums">
                  <div className="rounded-lg border border-slate-200 bg-[#f8f8fc] px-3 py-2 dark:border-slate-700 dark:bg-[#101225]">
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Cara penyelesaian
                    </div>
                    <div className="mt-0.5 font-mono text-base font-bold text-[#1b1c32] dark:text-white">
                      {gradeResult.methodScore}/{gradeResult.methodMax}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-[#f8f8fc] px-3 py-2 dark:border-slate-700 dark:bg-[#101225]">
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Jawaban akhir
                    </div>
                    <div className="mt-0.5 font-mono text-base font-bold text-[#1b1c32] dark:text-white">
                      {gradeResult.finalAnswerScore}/{gradeResult.finalAnswerMax}
                    </div>
                  </div>
                </div>
              </div>

              {gradeResult.firstWrongLine && (
                <div className="rounded-lg border border-rose-300 bg-rose-50/80 p-3.5 text-sm text-rose-950 dark:border-rose-800/80 dark:bg-rose-950/35 dark:text-rose-100">
                  <div className="font-semibold">Baris pertama yang salah</div>
                  <p className="mt-1 rounded bg-white/70 px-2.5 py-1.5 font-mono text-xs text-rose-900 dark:bg-black/30 dark:text-rose-200">
                    {gradeResult.firstWrongLine}
                  </p>
                  {gradeResult.firstWrongReason && (
                    <p className="mt-2 text-xs leading-relaxed">
                      <strong>Alasan:</strong> {gradeResult.firstWrongReason}
                    </p>
                  )}
                  {gradeResult.firstWrongFix && (
                    <p className="mt-1 text-xs leading-relaxed">
                      <strong>Cara memperbaiki:</strong> {gradeResult.firstWrongFix}
                    </p>
                  )}
                </div>
              )}

              {/* Step-by-step table */}
              <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#16182c]">
                <table className="w-full min-w-[520px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-[#f3f4fa] dark:border-slate-800 dark:bg-[#101225]">
                      <th className="px-3 py-2 font-semibold">Langkah</th>
                      <th className="px-3 py-2 font-semibold">Status</th>
                      <th className="px-3 py-2 font-semibold">Catatan & Perbaikan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {gradeResult.steps.map((s) => {
                      const meta = VERDICT_META[s.status] ?? VERDICT_META.tidak_terlihat;
                      const Icon = meta.icon;
                      return (
                        <tr key={s.category} className="align-top">
                          <td className="px-3 py-2.5 font-medium text-[#1b1c32] dark:text-slate-100 whitespace-nowrap">
                            {s.label}
                          </td>
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium ${meta.badgeCls}`}
                            >
                              <Icon className="h-3 w-3" />
                              <span>{meta.label}</span>
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300 leading-relaxed">
                            {s.studentLine && (
                              <div className="mb-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                Terbaca: {s.studentLine}
                              </div>
                            )}
                            <div>{s.explanation}</div>
                            {s.correction && (
                              <div className="mt-1 text-slate-900 dark:text-slate-100">
                                <strong>Saran:</strong> {s.correction}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <p className="rounded-lg border border-amber-300 bg-amber-50/70 px-3.5 py-2 text-xs text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/30 dark:text-amber-100">
                {gradeResult.aiDisclaimer}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStage('review')}
                  className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-[#1b1c32] hover:bg-slate-100 dark:border-slate-700 dark:bg-[#16182c] dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Koreksi hasil bacaan
                </button>
                <button
                  type="button"
                  onClick={resetToUpload}
                  className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-[#1b1c32] hover:bg-slate-100 dark:border-slate-700 dark:bg-[#16182c] dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Ubah foto / kirim ulang
                </button>
              </div>
            </div>
          )}

          {/* Stage: Error + Self-grading fallback */}
          {stage === 'error' && errorMsg && (
            <div className="mt-4 space-y-3">
              <div
                role="alert"
                className="rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-3 text-xs text-rose-950 dark:border-rose-800 dark:bg-rose-950/35 dark:text-rose-100"
              >
                <div className="font-semibold">Penilaian foto belum berhasil</div>
                <p className="mt-1 leading-relaxed">{errorMsg}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400 bg-white px-3 py-1.5 text-xs font-medium text-rose-900 hover:bg-rose-100 dark:border-rose-700 dark:bg-[#16182c] dark:text-rose-200 dark:hover:bg-rose-950/60 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Coba lagi</span>
                  </button>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-[#16182c]">
                <div className="font-semibold text-[#1b1c32] dark:text-white">
                  Cadangan: Pembahasan & Rubrik untuk Nilai Mandiri
                </div>
                <ol className="mt-2 list-decimal space-y-1 pl-5 leading-relaxed text-slate-700 dark:text-slate-300">
                  {fallbackSolution.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ol>
                {fallbackRubric && fallbackRubric.length > 0 && (
                  <div className="mt-3 overflow-x-auto rounded border border-slate-200 dark:border-slate-700">
                    <table className="w-full min-w-[280px] border-collapse text-left text-xs tabular-nums">
                      <thead>
                        <tr className="border-b border-slate-200 bg-[#f3f4fa] dark:border-slate-800 dark:bg-[#101225]">
                          <th className="px-2.5 py-1.5 font-semibold">Aspek Rubrik</th>
                          <th className="px-2.5 py-1.5 font-semibold text-right">Bobot Maks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {fallbackRubric.map((r, i) => (
                          <tr key={i}>
                            <td className="px-2.5 py-1.5 text-slate-700 dark:text-slate-300">
                              {r.aspect}
                            </td>
                            <td className="px-2.5 py-1.5 text-right font-mono">{r.maxPoints}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {cropTarget && (
        <PhotoCropModal
          sourceUrl={cropTarget.sourceUrl}
          rotationDeg={cropTarget.rotationDeg}
          initialCrop={cropTarget.crop}
          fileName={cropTarget.name}
          onCancel={() => setCropTargetId(null)}
          onApply={(crop) => void handleApplyCrop(crop)}
        />
      )}
    </div>
  );
}

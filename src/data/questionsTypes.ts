export type QuestionType =
  | 'pilgan'
  | 'isian'
  | 'urutkan'
  | 'cari-salah'
  | 'cerita'
  | 'coding'
  | 'uraian';

export type QuestionDifficulty = 'mudah' | 'sedang' | 'sulit';

export interface Question {
  id: string;
  moduleId: string;
  type: QuestionType;
  difficulty: QuestionDifficulty;
  title: string;
  prompt: string;
  code?: string;
  options?: string[];
  /** Index of correct option for pilgan / cari-salah */
  correctIndex?: number;
  /** Exact numeric answer for isian */
  numericAnswer?: number;
  /** Correctly ordered steps for urutkan */
  orderedSteps?: string[];
  hint1: string;
  hint2: string;
  solution: string[];
  checkN: string;
  source?: string;
}

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  pilgan: 'Pilihan Ganda',
  isian: 'Isian Angka',
  urutkan: 'Urutkan Langkah',
  'cari-salah': 'Cari Kesalahan',
  cerita: 'Soal Cerita',
  coding: 'Soal Coding',
  uraian: 'Uraian Mirip UAS',
};

export const DIFFICULTY_LABELS: Record<QuestionDifficulty, string> = {
  mudah: 'Mudah',
  sedang: 'Sedang',
  sulit: 'Sulit',
};

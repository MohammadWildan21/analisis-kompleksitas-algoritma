import type { MathStep } from '../components/MathText';

export type SimulationKind =
  | 'growth-chart'
  | 'nested-loop'
  | 'binary-iter'
  | 'apacoba'
  | 'hanoi'
  | 'factorial'
  | 'rec-tree'
  | 'bin-rec'
  | 'master';

export interface CheckRow {
  n: string;
  byCode: string;
  byFormula: string;
  match: string;
}

export interface ModuleSection {
  heading: string;
  paragraphs?: string[];
  code?: { title: string; content: string };
  formula?: { expr: string; caption?: string };
  callout?: { title: string; body: string; tone?: 'info' | 'correction' | 'tip' };
  table?: { headers: string[]; rows: string[][] };
  bullets?: string[];
}

export interface ModuleData {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  summary: string;
  estMinutes: number;
  sourceRef: string;
  materi: {
    analogy: string;
    intro: string[];
    sections: ModuleSection[];
    smallCheck: { title: string; rows: CheckRow[]; note?: string };
    miniPractice: { prompt: string; hint: string; answer: string };
  };
  teori: {
    definitions: { term: string; meaning: string }[];
    theorems: { title: string; statement: string; whenToUse: string }[];
    commonMistakes: { mistake: string; whyWrong: string; fix: string }[];
  };
  matematika: {
    intro: string;
    derivations: {
      title: string;
      problem: string;
      steps: MathStep[];
      correctionNote?: string;
    }[];
  };
  simulasi: {
    defaultKind: SimulationKind;
    availableKinds: { kind: SimulationKind; label: string }[];
    guidance: string;
  };
}

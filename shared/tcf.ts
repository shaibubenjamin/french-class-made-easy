// TCF Canada practice exam: types and scoring.
//
// Format (France Éducation international): listening 39 questions / 35 min,
// reading 39 questions / 60 min, writing 3 tasks / 60 min, speaking 3 tasks / 12 min.
// Listening and reading are scored 0–699, writing and speaking 0–20.

export type Level = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
export type Section = "listening" | "reading" | "writing" | "speaking";

export interface Line {
  /** Voice: "f" woman, "m" man. */
  v: "f" | "m";
  t: string;
}

export interface McqItem {
  level: Level;
  question: string;
  options: [string, string, string, string];
  /** Index of the right option, 0–3. */
  answer: 0 | 1 | 2 | 3;
}

export interface ListeningItem extends McqItem {
  /** What the candidate is told before hearing it, e.g. "Écoutez ce message." */
  intro: string;
  script: Line[];
}

export interface ReadingItem extends McqItem {
  text: string;
}

export interface WritingTask {
  title: string;
  prompt: string;
  /** Extra documents shown with the task (task 3 gives two opinions). */
  documents?: { title: string; text: string }[];
  min: number;
  max: number;
  model: string;
  checklist: string[];
}

export interface SpeakingTask {
  title: string;
  prompt: string;
  /** Preparation time, in seconds (only task 2 has one). */
  prepSeconds: number;
  seconds: number;
  /** Ideas or sample questions shown after the task. */
  ideas: string[];
  model: string;
  checklist: string[];
}

export interface Mock {
  id: string;
  title: string;
  listening: ListeningItem[];
  reading: ReadingItem[];
  writing: WritingTask[];
  speaking: SpeakingTask[];
}

export const SECTION_MINUTES: Record<Section, number> = { listening: 35, reading: 60, writing: 60, speaking: 12 };

/**
 * Points per question by level. The 39 questions run from A1 to C2
 * (4 × A1, 6 × A2, 9 × B1, 10 × B2, 6 × C1, 4 × C2), so a full paper totals 699.
 * This is the commonly used estimate, not an official TCF formula.
 */
export const LEVEL_POINTS: Record<Level, number> = { A1: 3, A2: 9, B1: 15, B2: 21, C1: 26, C2: 33 };
export const FULL_LEVELS: Level[] = [
  ...Array<Level>(4).fill("A1"),
  ...Array<Level>(6).fill("A2"),
  ...Array<Level>(9).fill("B1"),
  ...Array<Level>(10).fill("B2"),
  ...Array<Level>(6).fill("C1"),
  ...Array<Level>(4).fill("C2"),
];

/** Estimated score out of 699; a shortened paper is scaled up to the full range. */
export function mcqScore(items: McqItem[], answers: (number | null)[]): number {
  let got = 0;
  let possible = 0;
  items.forEach((item, i) => {
    possible += LEVEL_POINTS[item.level];
    if (answers[i] === item.answer) got += LEVEL_POINTS[item.level];
  });
  return possible ? Math.round((got * 699) / possible) : 0;
}

/** Questions used by the quick version: every third one, so all levels stay in. */
export function quickIndexes(count: number): number[] {
  return Array.from({ length: count }, (_, i) => i).filter((i) => i % 3 === 0);
}

// IRCC conversion of TCF Canada results to NCLC (canada.ca, Express Entry
// language testing page). Lowest score for each level, highest level first.
const NCLC_TABLE: Record<Section, [number, number][]> = {
  listening: [[10, 549], [9, 523], [8, 503], [7, 458], [6, 398], [5, 369], [4, 331]],
  reading: [[10, 549], [9, 524], [8, 499], [7, 453], [6, 406], [5, 375], [4, 342]],
  writing: [[10, 16], [9, 14], [8, 12], [7, 10], [6, 7], [5, 6], [4, 4]],
  speaking: [[10, 16], [9, 14], [8, 12], [7, 10], [6, 7], [5, 6], [4, 4]],
};

/** NCLC level for a score, or 0 when it is below NCLC 4. */
export function nclc(section: Section, score: number): number {
  for (const [level, min] of NCLC_TABLE[section]) if (score >= min) return level;
  return 0;
}

export function nclcLabel(level: number): string {
  if (level >= 10) return "NCLC 10+";
  return level ? `NCLC ${level}` : "Below NCLC 4";
}

export function wordCount(text: string): number {
  return text
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

/** Writing and speaking self-marking: each criterion 0–5, averaged over tasks, out of 20. */
export function rubricScore(tasks: number[][]): number {
  const marked = tasks.filter((t) => t.length > 0);
  if (!marked.length) return 0;
  const perTask = marked.map((t) => (t.reduce((a, b) => a + b, 0) / (t.length * 5)) * 20);
  return Math.round(perTask.reduce((a, b) => a + b, 0) / marked.length);
}

// Study planner: how many hours a day it takes to go from one CEFR level to
// another in a chosen number of months.
//
// Hours per level are estimates of total study time (lessons plus practice),
// in line with commonly published guided-learning figures for French. The
// learner can change them.

export const STAGES = ["A0", "A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type Stage = (typeof STAGES)[number];

export interface Band {
  /** The level reached at the end of this band: its 12 lessons are the syllabus. */
  to: Exclude<Stage, "A0">;
  from: Stage;
  hours: number;
}

export const DEFAULT_HOURS: Record<Band["to"], number> = { A1: 100, A2: 100, B1: 200, B2: 250, C1: 300, C2: 300 };
export const MIN_MONTHS = 5;
export const MAX_MONTHS = 24;
export const WEEKS_PER_MONTH = 52 / 12;
/** Share of a level's hours spent on its 12 lessons; the rest is practice across the four skills. */
export const LESSON_SHARE = 0.6;
export const LESSONS_PER_LEVEL = 12;

export function bands(start: Stage, target: Stage, hours: Record<Band["to"], number> = DEFAULT_HOURS): Band[] {
  const a = STAGES.indexOf(start);
  const b = STAGES.indexOf(target);
  const out: Band[] = [];
  for (let i = a + 1; i <= b; i++) {
    const to = STAGES[i] as Band["to"];
    out.push({ from: STAGES[i - 1], to, hours: hours[to] });
  }
  return out;
}

/** Splits `months` across the bands in proportion to their hours, in half-month steps (at least half a month each). */
export function suggestMonths(list: Band[], months: number): number[] {
  if (!list.length) return [];
  const steps = Math.round(months * 2);
  const total = list.reduce((n, b) => n + b.hours, 0);
  const raw = list.map((b) => (b.hours / total) * steps);
  const out = raw.map((r) => Math.max(1, Math.floor(r)));
  let left = steps - out.reduce((n, x) => n + x, 0);
  // Hand out the remaining half-months to the biggest remainders, or take back from the largest.
  const order = raw.map((r, i) => ({ i, rem: r - Math.floor(r) })).sort((x, y) => y.rem - x.rem);
  for (let k = 0; left > 0; k++, left--) out[order[k % order.length].i]++;
  while (left < 0) {
    const i = out.indexOf(Math.max(...out));
    if (out[i] <= 1) break;
    out[i]--;
    left++;
  }
  return out.map((x) => x / 2);
}

export function hoursPerDay(hours: number, months: number, daysPerWeek: number): number {
  if (months <= 0 || daysPerWeek <= 0) return Infinity;
  return hours / (months * WEEKS_PER_MONTH * daysPerWeek);
}

export interface Pace {
  label: string;
  tone: "good" | "warn" | "bad";
  note: string;
}

export function pace(perDay: number): Pace {
  if (perDay <= 1) return { label: "Relaxed", tone: "good", note: "Fits around a full-time job easily." };
  if (perDay <= 2) return { label: "Steady", tone: "good", note: "Realistic next to a full-time job with daily discipline." };
  if (perDay <= 3.5) return { label: "Intensive", tone: "warn", note: "Hard next to a full-time job; easier part-time." };
  if (perDay <= 6) return { label: "Very intensive", tone: "warn", note: "Like a full-time course: realistic only if French is your main job." };
  return { label: "Not realistic", tone: "bad", note: "More than most people can absorb. Give yourself more months." };
}

/** Hours for each of a level's 12 lessons, rounded to the half hour, and what is left for practice. */
export function lessonHours(levelHours: number): { perLesson: number; practice: number } {
  const perLesson = Math.max(0.5, Math.round(((levelHours * LESSON_SHARE) / LESSONS_PER_LEVEL) * 2) / 2);
  return { perLesson, practice: Math.max(0, levelHours - perLesson * LESSONS_PER_LEVEL) };
}

/** The date `months` (may be fractional) after `start`. */
export function addMonths(start: Date, months: number): Date {
  const d = new Date(start);
  const whole = Math.floor(months);
  d.setMonth(d.getMonth() + whole);
  d.setDate(d.getDate() + Math.round((months - whole) * 30.44));
  return d;
}

export function formatHours(h: number): string {
  if (!Number.isFinite(h)) return "—";
  const total = Math.round(h * 60);
  const hh = Math.floor(total / 60);
  const mm = total % 60;
  if (!hh) return `${mm} min`;
  return mm ? `${hh} h ${String(mm).padStart(2, "0")}` : `${hh} h`;
}

/** Quiz pass mark, the same as the course's level gate. */
export const PASS_MARK = 0.8;

// ---------------------------------------------------------------------------
// A balanced day. Beginners usually overdo grammar and leave speaking for
// later; this split keeps speaking and listening in every day from the start.
// ---------------------------------------------------------------------------

export type Skill = "speaking" | "listening" | "words" | "reading" | "writing";

/** Percent of each day per skill, by the level being worked towards. */
export const SKILL_MIX: Record<Band["to"], Record<Skill, number>> = {
  A1: { speaking: 25, listening: 30, words: 30, reading: 10, writing: 5 },
  A2: { speaking: 25, listening: 25, words: 25, reading: 15, writing: 10 },
  B1: { speaking: 25, listening: 25, words: 20, reading: 15, writing: 15 },
  B2: { speaking: 25, listening: 20, words: 15, reading: 20, writing: 20 },
  C1: { speaking: 25, listening: 20, words: 10, reading: 25, writing: 20 },
  C2: { speaking: 25, listening: 20, words: 10, reading: 25, writing: 20 },
};

/** Minutes per skill for one study day, rounded to 5 minutes (at least 5 each). */
export function dayMix(level: Band["to"], perDayHours: number): { skill: Skill; minutes: number }[] {
  const total = Math.round(perDayHours * 60);
  return (Object.entries(SKILL_MIX[level]) as [Skill, number][]).map(([skill, pct]) => ({
    skill,
    minutes: Math.max(5, Math.round((total * pct) / 100 / 5) * 5),
  }));
}

export interface PlanSettings {
  start: Stage;
  target: Stage;
  months: number;
  days: number;
  startDate: string;
  split: number[] | null;
  hours: Record<Band["to"], number>;
}

export const PLAN_STORE = "parlons-plan-v1";

export interface PlanRow {
  band: Band;
  months: number;
  from: Date;
  to: Date;
  perDay: number;
}

/** Each level of the plan with its months, dates and hours per day. */
export function schedule(s: PlanSettings): PlanRow[] {
  const list = bands(s.start, s.target, s.hours);
  const split = s.split && s.split.length === list.length ? s.split : suggestMonths(list, s.months);
  const begin = new Date(`${s.startDate}T12:00:00`);
  let done = 0;
  return list.map((band, i) => {
    const from = addMonths(begin, done);
    done += split[i];
    return { band, months: split[i], from, to: addMonths(begin, done), perDay: hoursPerDay(band.hours, split[i], s.days) };
  });
}

/** The level of the plan that `day` falls in (the first before it starts, the last after it ends). */
export function rowFor(rows: PlanRow[], day: Date): PlanRow | undefined {
  return rows.find((r) => day < r.to) ?? rows[rows.length - 1];
}

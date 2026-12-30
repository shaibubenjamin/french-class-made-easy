import type { LessonContent } from "../../shared/lesson-schema.ts";
import { gradeByRules } from "./grading.ts";

// A short check for one topic (one lesson of the course): its auto-marked
// exercises plus vocabulary questions, 8 in all. Answers stay on the server.

export const QUIZ_SIZE = 8;

export interface QuizItem {
  id: string;
  type: "mcq" | "fill_blank" | "reorder";
  prompt: string;
  options: string[];
  answer: string;
  accepted: string[];
  explanation: string;
}

function seeded(items: string[], seed: string): string[] {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    const j = (h >>> 0) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function buildQuiz(lesson: LessonContent): QuizItem[] {
  const items: QuizItem[] = lesson.exercises
    .filter((e): e is typeof e & { type: QuizItem["type"] } => e.type === "mcq" || e.type === "fill_blank" || e.type === "reorder")
    .map((e) => ({ id: e.id, type: e.type, prompt: e.prompt, options: e.options, answer: e.answer, accepted: e.accepted, explanation: e.explanation }));

  const vocab = lesson.vocabulary;
  for (let i = 0; items.length < QUIZ_SIZE && i < vocab.length; i++) {
    const v = vocab[i];
    const wrong = vocab.filter((_, k) => k !== i).map((w) => w.en);
    const picks = seeded(wrong, v.fr).slice(0, 3);
    if (picks.length < 3) break;
    items.push({
      id: `v${i + 1}`,
      type: "mcq",
      prompt: `Que veut dire « ${v.fr} » ?`,
      options: seeded([v.en, ...picks], v.fr + v.en),
      answer: v.en,
      accepted: [],
      explanation: `« ${v.fr} » = ${v.en}. Exemple : ${v.example}`,
    });
  }
  return items.slice(0, QUIZ_SIZE);
}

/** What the learner sees: no answers. */
export function publicQuiz(items: QuizItem[]) {
  return items.map(({ id, type, prompt, options }) => ({ id, type, prompt, options }));
}

export function gradeQuiz(items: QuizItem[], answers: Record<string, string>) {
  const results = items.map((item) => {
    const given = answers[item.id] ?? "";
    const r = given ? gradeByRules({ type: item.type, answer: item.answer, accepted: item.accepted }, given) : { correct: false };
    return { id: item.id, correct: r.correct === true, accentWarning: Boolean(r.accentWarning), answer: item.answer, explanation: item.explanation };
  });
  const score = results.filter((r) => r.correct).length;
  return { score, total: items.length, results };
}

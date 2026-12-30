import type { Config, Context } from "@netlify/functions";
import { z } from "zod";
import { requireUser } from "../lib/auth.ts";
import { handle, HttpError, json, readBody } from "../lib/http.ts";
import { buildQuiz, gradeQuiz, publicQuiz } from "../lib/topic-quiz.ts";
import { CURRICULUM } from "../../data/curriculum/index.ts";
import { isLevel } from "../../shared/levels.ts";

const Body = z.object({ answers: z.record(z.string(), z.string().max(500)) });

// GET  /api/plan/quiz/:level/:seq — the 8 questions for one topic (no answers)
// POST /api/plan/quiz/:level/:seq — marks the answers
export default handle(async (req, context: Context) => {
  await requireUser(req);
  const { level, seq } = context.params;
  const lesson = isLevel(level) ? CURRICULUM[level].find((l) => String(l.seq) === seq) : undefined;
  if (!lesson) throw new HttpError(404, "Topic not found");
  const quiz = buildQuiz(lesson);
  if (req.method === "GET") return json({ level, seq: lesson.seq, theme: lesson.theme, grammar: lesson.grammar.topic, questions: publicQuiz(quiz) });
  const body = await readBody(req, Body);
  return json(gradeQuiz(quiz, body.answers));
});

export const config: Config = { path: "/api/plan/quiz/:level/:seq", method: ["GET", "POST"] };

import type { Config } from "@netlify/functions";
import { requireUser } from "../lib/auth.ts";
import { handle, json } from "../lib/http.ts";
import { courseFor } from "../lib/lessons.ts";
import { CURRICULUM } from "../../data/curriculum/index.ts";
import { LEVELS } from "../../shared/levels.ts";

// GET /api/plan/syllabus — the table of contents of every level (all 72
// topics), with the lesson id to open each one. No answers.
export default handle(async (req) => {
  await requireUser(req);
  const ids = await Promise.all(
    LEVELS.map((level) =>
      courseFor(level)
        .then((rows) => new Map(rows.map((r) => [r.seq, r.id])))
        .catch(() => new Map<number | null, string>()),
    ),
  );
  const levels = Object.fromEntries(
    LEVELS.map((level, n) => [
      level,
      CURRICULUM[level].map((l) => ({
        seq: l.seq,
        theme: l.theme,
        grammar: l.grammar.topic,
        words: l.vocabulary.slice(0, 4).map((v) => v.fr),
        vocabulary: l.vocabulary.length,
        lesson_id: ids[n].get(l.seq) ?? null,
      })),
    ]),
  );
  return json({ levels });
});

export const config: Config = { path: "/api/plan/syllabus", method: "GET" };

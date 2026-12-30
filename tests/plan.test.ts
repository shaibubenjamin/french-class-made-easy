import { describe, expect, it } from "vitest";
import { addMonths, bands, formatHours, hoursPerDay, lessonHours, pace, suggestMonths } from "../shared/plan.ts";
import { buildQuiz, gradeQuiz, publicQuiz, QUIZ_SIZE } from "../netlify/lib/topic-quiz.ts";
import { CURRICULUM } from "../data/curriculum/index.ts";
import { LEVELS } from "../shared/levels.ts";

describe("study plan", () => {
  it("lists the levels between start and target", () => {
    expect(bands("A0", "B2").map((b) => `${b.from}-${b.to}:${b.hours}`)).toEqual(["A0-A1:100", "A1-A2:100", "A2-B1:200", "B1-B2:250"]);
    expect(bands("A2", "C1").map((b) => b.to)).toEqual(["B1", "B2", "C1"]);
    expect(bands("B2", "B2")).toEqual([]);
  });

  it("splits any timeline from 5 to 24 months, in half months, adding up exactly", () => {
    for (const target of ["B2", "C1", "C2"] as const) {
      const list = bands("A0", target);
      for (let m = 5; m <= 24; m++) {
        const split = suggestMonths(list, m);
        expect(split.reduce((a, b) => a + b, 0)).toBe(m);
        expect(Math.min(...split)).toBeGreaterThanOrEqual(0.5);
        for (const x of split) expect(x * 2).toBe(Math.round(x * 2));
      }
    }
    // Harder levels get more time.
    const [a1, , b1, b2] = suggestMonths(bands("A0", "B2"), 12);
    expect(b2).toBeGreaterThan(a1);
    expect(b1).toBeGreaterThan(a1);
  });

  it("works out hours per day", () => {
    // Zero to B2 (650 h) in 6 months, 6 days a week: about 4 h 10 a day.
    expect(hoursPerDay(650, 6, 6)).toBeCloseTo(4.17, 1);
    expect(pace(hoursPerDay(650, 6, 6)).label).toBe("Very intensive");
    expect(pace(hoursPerDay(650, 24, 6)).label).toBe("Steady");
    expect(pace(hoursPerDay(400, 24, 7)).label).toBe("Relaxed");
    expect(formatHours(4.1667)).toBe("4 h 10");
    expect(formatHours(0.75)).toBe("45 min");
  });

  it("gives each topic its hours and the rest to practice", () => {
    expect(lessonHours(100)).toEqual({ perLesson: 5, practice: 40 });
    expect(lessonHours(250)).toEqual({ perLesson: 12.5, practice: 100 });
  });

  it("adds fractional months", () => {
    const d = addMonths(new Date("2027-01-01T12:00:00"), 1.5);
    expect(d.toISOString().slice(0, 10)).toBe("2027-02-16");
  });
});

describe("topic quizzes", () => {
  it("every one of the 72 topics has a full quiz that marks its own answers right", () => {
    for (const level of LEVELS) {
      expect(CURRICULUM[level]).toHaveLength(12);
      for (const lesson of CURRICULUM[level]) {
        const quiz = buildQuiz(lesson);
        expect(quiz.length, `${level} ${lesson.seq}`).toBe(QUIZ_SIZE);
        expect(new Set(quiz.map((q) => q.id)).size).toBe(QUIZ_SIZE);
        for (const q of quiz) if (q.type === "mcq") expect(q.options).toContain(q.answer);
        const all = Object.fromEntries(quiz.map((q) => [q.id, q.answer]));
        expect(gradeQuiz(quiz, all).score, `${level} ${lesson.seq}`).toBe(QUIZ_SIZE);
        expect(gradeQuiz(quiz, {}).score).toBe(0);
      }
    }
  });

  it("never sends the answers to the browser", () => {
    const pub = publicQuiz(buildQuiz(CURRICULUM.A1[0]));
    for (const q of pub) expect(Object.keys(q).sort()).toEqual(["id", "options", "prompt", "type"]);
  });
});

import { describe, expect, it } from "vitest";
import { achievements, newlyEarned, weekCompare, type ActivityStats } from "../shared/achievements.ts";

const zero: ActivityStats = { longestStreak: 0, lessonsCompleted: 0, daysPractised: 0, levelsPassed: 0, speakingAnswers: 0, topicQuizzesPassed: 0, examSectionsDone: 0 };

describe("achievements", () => {
  it("nothing earned at the start, with a plain next step", () => {
    const list = achievements(zero);
    expect(list.every((a) => !a.earned)).toBe(true);
    expect(list.find((a) => a.id === "first-lesson")!.next).toBe("1 more lesson");
    expect(list.find((a) => a.id === "streak-7")!.next).toBe("7 more days in a row");
  });

  it("earns by thresholds and reports progress", () => {
    const list = achievements({ ...zero, lessonsCompleted: 3, longestStreak: 7 });
    expect(list.find((a) => a.id === "first-lesson")!.earned).toBe(true);
    expect(list.find((a) => a.id === "streak-7")!.earned).toBe(true);
    expect(list.find((a) => a.id === "lessons-6")!.progress).toBe(0.5);
  });

  it("only new ones are flagged", () => {
    const list = achievements({ ...zero, lessonsCompleted: 1, speakingAnswers: 1 });
    expect(newlyEarned(list, ["first-lesson"]).map((a) => a.id)).toEqual(["first-words"]);
  });

  it("compares this week with last week", () => {
    expect(weekCompare(["2026-12-30", "2026-12-28", "2026-12-20", "2026-12-01"], "2026-12-30")).toEqual({ thisWeek: 2, lastWeek: 1 });
  });
});

import { nounGender } from "../shared/gender.ts";
describe("nounGender", () => {
  it("reads the article", () => {
    expect(nounGender("le pays")).toBe("m");
    expect(nounGender("une panne")).toBe("f");
    expect(nounGender("l'école")).toBeNull();
    expect(nounGender("un, deux, trois")).toBeNull();
    expect(nounGender("bonjour")).toBeNull();
  });
});

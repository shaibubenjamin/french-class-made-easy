import { describe, expect, it } from "vitest";
import { MOCKS } from "../data/tcf/mock1.ts";
import { FULL_LEVELS, LEVEL_POINTS, mcqScore, nclc, quickIndexes, rubricScore, wordCount } from "../shared/tcf.ts";

describe("TCF Canada scoring", () => {
  it("a full paper is worth 699", () => {
    expect(FULL_LEVELS.reduce((n, l) => n + LEVEL_POINTS[l], 0)).toBe(699);
  });

  it("converts scores with IRCC's table", () => {
    expect(nclc("listening", 330)).toBe(0);
    expect(nclc("listening", 331)).toBe(4);
    expect(nclc("listening", 458)).toBe(7);
    expect(nclc("reading", 458)).toBe(7);
    expect(nclc("reading", 452)).toBe(6);
    expect(nclc("reading", 524)).toBe(9);
    expect(nclc("listening", 523)).toBe(9);
    expect(nclc("writing", 10)).toBe(7);
    expect(nclc("speaking", 6)).toBe(5);
    expect(nclc("speaking", 20)).toBe(10);
  });

  it("weights harder questions more and scales short papers", () => {
    const items = [
      { level: "A1" as const, answer: 0 as const },
      { level: "C2" as const, answer: 1 as const },
    ].map((x) => ({ ...x, question: "", options: ["", "", "", ""] as [string, string, string, string] }));
    expect(mcqScore(items, [0, 1])).toBe(699);
    expect(mcqScore(items, [0, 0])).toBe(Math.round((3 * 699) / 36));
    expect(mcqScore(items, [null, 1])).toBe(Math.round((33 * 699) / 36));
  });

  it("quick version keeps every level", () => {
    const idx = quickIndexes(39);
    expect(idx).toHaveLength(13);
    expect(new Set(idx.map((i) => FULL_LEVELS[i])).size).toBe(6);
  });

  it("counts words and self-marks", () => {
    expect(wordCount("Bonjour à tous, je m'appelle Daniel !")).toBe(6);
    expect(rubricScore([[5, 5, 5, 5], [0, 0, 0, 0]])).toBe(10);
    expect(rubricScore([[3, 3, 3, 3]])).toBe(12);
  });
});

describe("practice exam content", () => {
  for (const mock of MOCKS) {
    it(`${mock.id} follows the real format`, () => {
      for (const part of [mock.listening, mock.reading]) {
        expect(part).toHaveLength(39);
        expect(part.map((q) => q.level)).toEqual(FULL_LEVELS);
        for (const q of part) {
          expect(new Set(q.options).size).toBe(4);
          expect(q.answer).toBeGreaterThanOrEqual(0);
          expect(q.answer).toBeLessThanOrEqual(3);
        }
        // Right answers are spread over A–D.
        const counts = [0, 1, 2, 3].map((k) => part.filter((q) => q.answer === k).length);
        expect(Math.min(...counts)).toBeGreaterThanOrEqual(6);
      }
      for (const q of mock.listening) expect(q.script.length).toBeGreaterThan(0);
      expect(mock.writing.map((t) => [t.min, t.max])).toEqual([[60, 120], [120, 150], [120, 180]]);
      for (const t of mock.writing) {
        const n = wordCount(t.model);
        expect(n).toBeGreaterThanOrEqual(t.min);
        expect(n).toBeLessThanOrEqual(t.max);
      }
      expect(mock.speaking.map((t) => t.prepSeconds + t.seconds)).toEqual([120, 330, 270]);
    });
  }
});

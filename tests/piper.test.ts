import { describe, expect, it } from "vitest";
import { drillSamples, isPiperVoice, PIPER_VOICES, toInt16 } from "../src/lib/piper.ts";

describe("free voices", () => {
  it("knows its voices", () => {
    expect(PIPER_VOICES.map((v) => v.id)).toEqual(["siwis", "tom", "jessica", "pierre"]);
    expect(isPiperVoice("tom")).toBe(true);
    expect(isPiperVoice("fr-FR-DeniseNeural")).toBe(false);
  });

  it("builds a drill: each sentence repeated with its pause", () => {
    const a = { samples: Float32Array.from([0.5, 0.5]), sampleRate: 4 };
    const b = { samples: Float32Array.from([-0.25]), sampleRate: 4 };
    const out = drillSamples([{ pcm: a, pause: 0.5 }, { pcm: b, pause: 0.25 }], 2);
    expect(out.sampleRate).toBe(4);
    // a + 2 silent, a + 2 silent, b + 1 silent, b + 1 silent
    expect(Array.from(out.samples)).toEqual([0.5, 0.5, 0, 0, 0.5, 0.5, 0, 0, -0.25, 0, -0.25, 0]);
  });

  it("converts to 16-bit without overflowing", () => {
    expect(Array.from(toInt16(Float32Array.from([0, 1, -1, 2, -2])))).toEqual([0, 32767, -32768, 32767, -32768]);
  });
});

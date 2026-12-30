import { describe, expect, it } from "vitest";
import {
  clampRate,
  gapSeconds,
  joinMp3,
  mp3AudioFrames,
  mp3FrameLength,
  parsePronunciation,
  sentenceSsml,
  silenceBlocks,
  splitSentences,
} from "../shared/voice.ts";

describe("listen & repeat helpers", () => {
  it("splits French text into sentences", () => {
    expect(splitSentences("Bonjour ! Je m'appelle Ben.  Et toi ? « Oui. »")).toEqual(["Bonjour !", "Je m'appelle Ben.", "Et toi ?", "« Oui. »"]);
    expect(splitSentences("   ")).toEqual([]);
  });

  it("cuts very long sentences at a comma", () => {
    const long = `${"mot ".repeat(60)}, ${"autre ".repeat(80)}fin.`;
    const parts = splitSentences(long);
    expect(parts.length).toBeGreaterThan(1);
    expect(parts.every((p) => p.length <= 600)).toBe(true);
  });

  it("builds safe SSML with the speed as a percentage", () => {
    const s = sentenceSsml("Tom & Jerry <3", "fr-CA-SylvieNeural", 0.8);
    expect(s).toContain('xml:lang="fr-CA"');
    expect(s).toContain('rate="-20%"');
    expect(s).toContain("Tom &amp; Jerry &lt;3");
    expect(sentenceSsml("Oui", "fr-FR-HenriNeural", 1)).toContain('rate="+0%"');
    expect(clampRate(9)).toBe(1.3);
    expect(clampRate(Number.NaN)).toBe(1);
  });

  it("works out pauses", () => {
    expect(gapSeconds("shadow", 2.1)).toBe(3);
    expect(gapSeconds("2", 5)).toBe(2);
    expect(gapSeconds("0", 5)).toBe(0);
    expect(silenceBlocks(3.25)).toEqual({ ones: 3, quarters: 1 });
  });

  it("reads Microsoft's pronunciation JSON", () => {
    const r = parsePronunciation({
      NBest: [{ Display: "Bonjour.", PronScore: 81.4, AccuracyScore: 90, FluencyScore: 70.2, CompletenessScore: 100, Words: [{ Word: "bonjour", AccuracyScore: 88, ErrorType: "None" }] }],
    });
    expect(r).toEqual({ overall: 81, accuracy: 90, fluency: 70, completeness: 100, heard: "Bonjour.", words: [{ word: "bonjour", accuracy: 88, error: "None" }] });
    expect(parsePronunciation({ RecognitionStatus: "NoMatch" })).toBeNull();
  });

  it("drops the Xing frame when joining MP3 parts", () => {
    // MPEG-2 Layer III, 96 kbit/s, 24 kHz, no padding: 72000*96/24000 = 288 bytes per frame.
    const frame = (tag = "") => {
      const f = new Uint8Array(288);
      f.set([0xff, 0xf3, 0xa4, 0xc4]);
      f.set([...tag].map((c) => c.charCodeAt(0)), 4 + 17);
      return f;
    };
    expect(mp3FrameLength(frame(), 0)).toBe(288);
    const part = new Uint8Array([...frame("Xing"), ...frame(), ...frame()]);
    expect(mp3AudioFrames(part).length).toBe(576);
    expect(joinMp3([part, part]).length).toBe(1152);
  });
});

// Helpers for the "Listen & repeat" page, shared by the browser and the
// voice functions (and tested in Node).

/** Microsoft neural French voices offered on the page. */
export const NEURAL_VOICES = [
  { id: "fr-FR-DeniseNeural", label: "Denise · France · female" },
  { id: "fr-FR-HenriNeural", label: "Henri · France · male" },
  { id: "fr-CA-SylvieNeural", label: "Sylvie · Canada · female" },
  { id: "fr-CA-AntoineNeural", label: "Antoine · Canada · male" },
  { id: "fr-CA-JeanNeural", label: "Jean · Canada · male" },
] as const;

export type NeuralVoiceId = (typeof NEURAL_VOICES)[number]["id"];
export const NEURAL_VOICE_IDS = NEURAL_VOICES.map((v) => v.id) as [NeuralVoiceId, ...NeuralVoiceId[]];

/** Locale of a voice id ("fr-CA-SylvieNeural" → "fr-CA"). */
export const voiceLocale = (id: string): "fr-FR" | "fr-CA" => (id.startsWith("fr-CA") ? "fr-CA" : "fr-FR");

export const MIN_RATE = 0.5;
export const MAX_RATE = 1.3;
export const MAX_SENTENCE_CHARS = 600;

export function clampRate(rate: number): number {
  if (!Number.isFinite(rate)) return 1;
  return Math.min(MAX_RATE, Math.max(MIN_RATE, Math.round(rate * 100) / 100));
}

/** Splits text into sentences, keeping closing punctuation and quotes. Long sentences are cut at commas or spaces. */
export function splitSentences(text: string): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const parts = clean.split(/(?<=[.!?…])\s+(?=[«"“A-ZÀ-ÖØ-Þ0-9-])/u);
  const out: string[] = [];
  for (const part of parts) {
    let rest = part.trim();
    while (rest.length > MAX_SENTENCE_CHARS) {
      const window = rest.slice(0, MAX_SENTENCE_CHARS);
      const cut = Math.max(window.lastIndexOf(", "), window.lastIndexOf("; "));
      const at = cut > 100 ? cut + 1 : window.lastIndexOf(" ") > 100 ? window.lastIndexOf(" ") : MAX_SENTENCE_CHARS;
      out.push(rest.slice(0, at).trim());
      rest = rest.slice(at).trim();
    }
    if (rest) out.push(rest);
  }
  return out;
}

export const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

/** SSML for one sentence at a given speed (1 = normal). */
export function sentenceSsml(text: string, voice: NeuralVoiceId, rate: number): string {
  const pct = Math.round((clampRate(rate) - 1) * 100);
  const prosody = `${pct >= 0 ? "+" : ""}${pct}%`;
  return (
    `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${voiceLocale(voice)}">` +
    `<voice name="${voice}"><prosody rate="${prosody}">${escapeXml(text)}</prosody></voice></speak>`
  );
}

/** SSML that produces only silence (used to build pauses in downloaded MP3s). */
export function silenceSsml(ms: number, voice: NeuralVoiceId = "fr-FR-DeniseNeural"): string {
  return (
    `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${voiceLocale(voice)}">` +
    `<voice name="${voice}"><break time="${Math.round(ms)}ms"/></voice></speak>`
  );
}

/** Pause after a sentence: a fixed number of seconds, or "shadow" = long enough to repeat it aloud. */
export function gapSeconds(gap: string, sentenceSeconds: number): number {
  if (gap === "shadow") return Math.round((sentenceSeconds + 1) * 4) / 4;
  const n = Number(gap);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Breaks a pause into whole 1-second and quarter-second silence blocks. */
export function silenceBlocks(seconds: number): { ones: number; quarters: number } {
  const q = Math.max(0, Math.round(seconds * 4));
  return { ones: Math.floor(q / 4), quarters: q % 4 };
}

export interface WordScore {
  word: string;
  accuracy: number | null;
  error: string;
}
export interface PronunciationResult {
  overall: number | null;
  accuracy: number | null;
  fluency: number | null;
  completeness: number | null;
  heard: string;
  words: WordScore[];
}

type Num = number | undefined;
interface AzureWord {
  Word?: string;
  AccuracyScore?: Num;
  ErrorType?: string;
  PronunciationAssessment?: { AccuracyScore?: Num; ErrorType?: string };
}
interface AzureNBest {
  Display?: string;
  AccuracyScore?: Num;
  FluencyScore?: Num;
  CompletenessScore?: Num;
  PronScore?: Num;
  PronunciationAssessment?: { AccuracyScore?: Num; FluencyScore?: Num; CompletenessScore?: Num; PronScore?: Num };
  Words?: AzureWord[];
}

const round = (n: Num) => (typeof n === "number" && Number.isFinite(n) ? Math.round(n) : null);

/** Turns Microsoft's detailed recognition JSON (REST or SDK shape) into a small result. */
export function parsePronunciation(json: { RecognitionStatus?: string; DisplayText?: string; NBest?: AzureNBest[] }): PronunciationResult | null {
  const best = json.NBest?.[0];
  if (!best) return null;
  const s = best.PronunciationAssessment ?? best;
  return {
    overall: round(s.PronScore),
    accuracy: round(s.AccuracyScore),
    fluency: round(s.FluencyScore),
    completeness: round(s.CompletenessScore),
    heard: best.Display ?? json.DisplayText ?? "",
    words: (best.Words ?? []).map((w) => {
      const p = w.PronunciationAssessment ?? w;
      return { word: w.Word ?? "", accuracy: round(p.AccuracyScore), error: p.ErrorType ?? "None" };
    }),
  };
}

// ---------------------------------------------------------------------------
// MP3 joining. Each MP3 from Microsoft may start with an ID3 tag and an
// "Xing"/"Info" frame that states the file's length. Players trust that frame,
// so when files are joined it must be dropped from every part.
// ---------------------------------------------------------------------------

const BITRATES_V1_L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
const BITRATES_V2_L3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
const RATES: Record<number, number[]> = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };

/** Length in bytes of the MPEG Layer III frame starting at `i`, or 0 if there is no valid frame there. */
export function mp3FrameLength(b: Uint8Array, i: number): number {
  if (i + 4 > b.length || b[i] !== 0xff || (b[i + 1] & 0xe0) !== 0xe0) return 0;
  const version = (b[i + 1] >> 3) & 3;
  const layer = (b[i + 1] >> 1) & 3;
  const bitrateIdx = b[i + 2] >> 4;
  const rateIdx = (b[i + 2] >> 2) & 3;
  const padding = (b[i + 2] >> 1) & 1;
  if (version === 1 || layer !== 1 || bitrateIdx === 0 || bitrateIdx === 15 || rateIdx === 3) return 0;
  const kbps = (version === 3 ? BITRATES_V1_L3 : BITRATES_V2_L3)[bitrateIdx];
  const rate = RATES[version][rateIdx];
  return Math.floor(((version === 3 ? 144000 : 72000) * kbps) / rate) + padding;
}

/** The audio frames of an MP3, without an ID3v2 tag or a leading Xing/Info/VBRI frame. */
export function mp3AudioFrames(b: Uint8Array): Uint8Array {
  let i = 0;
  if (b.length > 10 && b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) {
    i = 10 + ((b[6] & 0x7f) << 21 | (b[7] & 0x7f) << 14 | (b[8] & 0x7f) << 7 | (b[9] & 0x7f));
  }
  while (i < b.length && !mp3FrameLength(b, i)) i++;
  if (i >= b.length) return new Uint8Array(0);
  const len = mp3FrameLength(b, i);
  const head = String.fromCharCode(...b.subarray(i + 4, Math.min(i + len, i + 64)));
  if (/Xing|Info|VBRI/.test(head)) i += len;
  return b.subarray(i);
}

/** Joins MP3 parts (same format) into one file. */
export function joinMp3(parts: Uint8Array[]): Uint8Array {
  const frames = parts.map(mp3AudioFrames);
  const out = new Uint8Array(frames.reduce((n, f) => n + f.length, 0));
  let o = 0;
  for (const f of frames) {
    out.set(f, o);
    o += f.length;
  }
  return out;
}

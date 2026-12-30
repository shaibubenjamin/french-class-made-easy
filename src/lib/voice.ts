import { api, ApiError, authHeader } from "./api.ts";
import { joinMp3, silenceBlocks, type NeuralVoiceId, type PronunciationResult } from "../../shared/voice.ts";

// ---------------------------------------------------------------------------
// Microsoft neural voices, through /api/voice/speak (the key stays on the server).
// ---------------------------------------------------------------------------

const mp3Cache = new Map<string, Promise<Uint8Array>>();

async function postForAudio(body: unknown): Promise<Uint8Array> {
  const res = await fetch("/api/voice/speak", {
    method: "POST",
    headers: { ...(await authHeader()), "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    let message = `Voice request failed (${res.status})`;
    try {
      message = ((await res.json()) as { error?: string }).error ?? message;
    } catch {
      // not JSON
    }
    throw new ApiError(res.status, message);
  }
  return new Uint8Array(await res.arrayBuffer());
}

/** MP3 bytes for one sentence. Cached for the session, so repeats cost nothing. */
export function neuralMp3(text: string, voice: NeuralVoiceId, rate: number): Promise<Uint8Array> {
  const key = `${voice}|${rate}|${text}`;
  let p = mp3Cache.get(key);
  if (!p) {
    p = postForAudio({ text, voice, rate });
    p.catch(() => mp3Cache.delete(key));
    mp3Cache.set(key, p);
  }
  return p;
}

function silenceMp3(ms: 250 | 1000): Promise<Uint8Array> {
  const key = `silence|${ms}`;
  let p = mp3Cache.get(key);
  if (!p) {
    p = postForAudio({ silence_ms: ms });
    p.catch(() => mp3Cache.delete(key));
    mp3Cache.set(key, p);
  }
  return p;
}

/** One downloadable MP3: each sentence played `reps` times with a pause after each. */
export async function buildDrillMp3(
  items: { mp3: Uint8Array; pause: number }[],
  reps: number,
): Promise<Blob> {
  const [one, quarter] = await Promise.all([silenceMp3(1000), silenceMp3(250)]);
  const parts: Uint8Array[] = [];
  for (const { mp3, pause } of items) {
    const { ones, quarters } = silenceBlocks(pause);
    for (let k = 0; k < reps; k++) {
      parts.push(mp3);
      for (let i = 0; i < ones; i++) parts.push(one);
      for (let i = 0; i < quarters; i++) parts.push(quarter);
    }
  }
  return new Blob([joinMp3(parts) as BlobPart], { type: "audio/mpeg" });
}

// ---------------------------------------------------------------------------
// Web Audio playback
// ---------------------------------------------------------------------------

let ctx: AudioContext | null = null;
export function audioContext(): AudioContext {
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new Ctor();
  }
  return ctx;
}

const decoded = new WeakMap<Uint8Array, Promise<AudioBuffer>>();
export function decodeMp3(mp3: Uint8Array): Promise<AudioBuffer> {
  let p = decoded.get(mp3);
  if (!p) {
    // decodeAudioData detaches its input, so give it a copy.
    p = audioContext().decodeAudioData(mp3.slice().buffer);
    decoded.set(mp3, p);
  }
  return p;
}

// ---------------------------------------------------------------------------
// Device voices (play only)
// ---------------------------------------------------------------------------

export function deviceFrenchVoices(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return Promise.resolve([]);
  const pick = () => window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("fr"));
  const now = pick();
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => resolve(pick());
    window.speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1500);
  });
}

export function speakWithDevice(text: string, voiceName: string, rate: number): Promise<void> {
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    const v = window.speechSynthesis.getVoices().find((x) => x.name === voiceName);
    if (v) {
      u.voice = v;
      u.lang = v.lang;
    } else u.lang = "fr-FR";
    u.rate = rate;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
  });
}

// ---------------------------------------------------------------------------
// Pronunciation scoring
// ---------------------------------------------------------------------------

function wav16(samples: Float32Array, rate: number): Uint8Array {
  const out = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(out);
  const w = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF");
  v.setUint32(4, 36 + samples.length * 2, true);
  w(8, "WAVE");
  w(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  w(36, "data");
  v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Uint8Array(out);
}

/** Converts a browser recording (webm/mp4) to 16 kHz mono WAV, as base64. */
async function recordingToWavBase64(url: string): Promise<string> {
  const blob = await (await fetch(url)).blob();
  const buf = await audioContext().decodeAudioData(await blob.arrayBuffer());
  if (buf.duration > 58) throw new Error("Keep recordings under a minute – practise one sentence at a time.");
  const off = new OfflineAudioContext(1, Math.ceil(buf.duration * 16000), 16000);
  const src = off.createBufferSource();
  src.buffer = buf;
  src.connect(off.destination);
  src.start();
  const bytes = wav16((await off.startRendering()).getChannelData(0), 16000);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export async function scorePronunciation(recordingUrl: string, reference: string, language: "fr-FR" | "fr-CA") {
  const audio = await recordingToWavBase64(recordingUrl);
  return api<PronunciationResult>("/voice/score", { body: { reference, language, audio } });
}

// ---------------------------------------------------------------------------
// English → French translation, in the browser (no key, downloads once).
// ---------------------------------------------------------------------------

const TRANSFORMERS_URL = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3";
type Translator = (text: string) => Promise<{ translation_text: string }[]>;
interface TransformersModule {
  pipeline: (task: string, model: string, opts?: { progress_callback?: (p: { status: string; loaded?: number; total?: number }) => void }) => Promise<Translator>;
}
let translator: Promise<Translator> | null = null;

export function loadTranslator(onProgress: (pct: number) => void): Promise<Translator> {
  if (!translator) {
    translator = (import(/* @vite-ignore */ TRANSFORMERS_URL) as Promise<TransformersModule>).then((m) =>
      m.pipeline("translation", "Xenova/opus-mt-en-fr", {
        progress_callback: (p) => {
          if (p.status === "progress" && p.total) onProgress(Math.round(((p.loaded ?? 0) * 100) / p.total));
        },
      }),
    );
    translator.catch(() => (translator = null));
  }
  return translator;
}

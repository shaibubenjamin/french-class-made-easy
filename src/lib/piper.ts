// Free French voices that run in the browser (Piper, open source, MIT/CC-BY models).
// Nothing is sent to a server: the voice model downloads once (60–75 MB) and is
// kept in the browser's cache, then speech is generated on this device.

const ORT_URL = "https://esm.sh/onnxruntime-web@1.18.0";
const ORT_WASM = "https://cdnjs.cloudflare.com/ajax/libs/onnxruntime-web/1.18.0/";
const PHONEMIZE_URL = "https://cdn.jsdelivr.net/npm/@diffusionstudio/vits-web@1.0.3/dist/piper-DeOu3H9E.js";
const PHONEMIZE_FILES = "https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize";
const VOICES_BASE = "https://huggingface.co/diffusionstudio/piper-voices/resolve/main/fr/fr_FR";
const LAME_URL = "https://esm.sh/@breezystack/lamejs@1.2.7";
const CACHE = "parlons-piper-v1";

export const PIPER_VOICES = [
  { id: "siwis", label: "Siwis – woman, France", path: "siwis/medium/fr_FR-siwis-medium", speaker: 0, mb: 63 },
  { id: "tom", label: "Tom – man, France", path: "tom/medium/fr_FR-tom-medium", speaker: 0, mb: 64 },
  { id: "jessica", label: "Jessica – woman, France", path: "upmc/medium/fr_FR-upmc-medium", speaker: 0, mb: 77 },
  { id: "pierre", label: "Pierre – man, France", path: "upmc/medium/fr_FR-upmc-medium", speaker: 1, mb: 77 },
] as const;
export type PiperVoiceId = (typeof PIPER_VOICES)[number]["id"];
export const isPiperVoice = (v: string): v is PiperVoiceId => PIPER_VOICES.some((p) => p.id === v);

export interface Pcm {
  samples: Float32Array;
  sampleRate: number;
}

interface VoiceConfig {
  audio: { sample_rate: number };
  espeak: { voice: string };
  inference: { noise_scale: number; length_scale: number; noise_w: number };
}

// Minimal shapes of the two libraries loaded from the CDN.
interface OrtTensor {
  data: Float32Array;
}
interface OrtModule {
  env: { wasm: { wasmPaths: string; numThreads: number } };
  Tensor: new (type: string, data: BigInt64Array | Float32Array, dims?: number[]) => OrtTensor;
  InferenceSession: { create: (model: ArrayBuffer) => Promise<{ run: (feeds: Record<string, OrtTensor>) => Promise<{ output: OrtTensor }> }> };
}
type Session = Awaited<ReturnType<OrtModule["InferenceSession"]["create"]>>;
interface PhonemizeModule {
  createPiperPhonemize: (opts: {
    print: (line: string) => void;
    printErr: (line: string) => void;
    locateFile: (file: string) => string;
  }) => Promise<{ callMain: (args: string[]) => void }>;
}

let ort: Promise<OrtModule> | null = null;
function loadOrt(): Promise<OrtModule> {
  if (!ort) {
    ort = (import(/* @vite-ignore */ ORT_URL) as Promise<OrtModule & { default?: OrtModule }>).then((m) => {
      const o = m.InferenceSession ? m : (m.default as OrtModule);
      o.env.wasm.wasmPaths = ORT_WASM;
      o.env.wasm.numThreads = globalThis.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
      return o;
    });
    ort.catch(() => (ort = null));
  }
  return ort;
}

let phonemizer: Promise<PhonemizeModule> | null = null;
function loadPhonemizer(): Promise<PhonemizeModule> {
  if (!phonemizer) {
    phonemizer = import(/* @vite-ignore */ PHONEMIZE_URL) as Promise<PhonemizeModule>;
    phonemizer.catch(() => (phonemizer = null));
  }
  return phonemizer;
}

/** Fetches a file once and keeps it in the browser cache, reporting download progress. */
async function cachedFile(url: string, onProgress?: (pct: number) => void): Promise<Response> {
  const cache = "caches" in globalThis ? await caches.open(CACHE).catch(() => null) : null;
  const hit = await cache?.match(url);
  if (hit) return hit;
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`Couldn't download the voice (${res.status}). Check your connection and try again.`);
  const total = Number(res.headers.get("content-length") ?? 0);
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    if (total && onProgress) onProgress(Math.min(100, Math.round((loaded * 100) / total)));
  }
  const blob = new Blob(chunks as BlobPart[]);
  await cache?.put(url, new Response(blob)).catch(() => undefined);
  return new Response(blob);
}

const models = new Map<string, Promise<{ session: Session; config: VoiceConfig }>>();
function loadModel(path: string, onProgress?: (pct: number) => void) {
  let p = models.get(path);
  if (!p) {
    p = (async () => {
      const [o, configRes, modelRes] = await Promise.all([
        loadOrt(),
        cachedFile(`${VOICES_BASE}/${path}.onnx.json`),
        cachedFile(`${VOICES_BASE}/${path}.onnx`, onProgress),
      ]);
      const config = (await configRes.json()) as VoiceConfig;
      const session = await o.InferenceSession.create(await modelRes.arrayBuffer());
      return { session, config };
    })();
    p.catch(() => models.delete(path));
    models.set(path, p);
  }
  return p;
}

async function phonemeIds(text: string, espeakVoice: string): Promise<number[]> {
  const m = await loadPhonemizer();
  return new Promise((resolve, reject) => {
    m.createPiperPhonemize({
      print: (line) => {
        try {
          resolve((JSON.parse(line) as { phoneme_ids: number[] }).phoneme_ids);
        } catch (err) {
          reject(err);
        }
      },
      printErr: (line) => reject(new Error(line)),
      locateFile: (f) => (f.endsWith(".wasm") ? `${PHONEMIZE_FILES}.wasm` : f.endsWith(".data") ? `${PHONEMIZE_FILES}.data` : f),
    })
      .then((mod) => mod.callMain(["-l", espeakVoice, "--input", JSON.stringify([{ text: text.trim() }]), "--espeak_data", "/espeak-ng-data"]))
      .catch(reject);
  });
}

const speech = new Map<string, Promise<Pcm>>();

/** Speech for one sentence. `rate` 0.5–1.3 speeds it up or slows it down without changing the pitch. */
export function piperSpeak(text: string, voice: PiperVoiceId, rate: number, onProgress?: (pct: number) => void): Promise<Pcm> {
  const key = `${voice}|${rate}|${text}`;
  let p = speech.get(key);
  if (!p) {
    p = (async () => {
      const v = PIPER_VOICES.find((x) => x.id === voice) ?? PIPER_VOICES[0];
      const [{ session, config }, o] = await Promise.all([loadModel(v.path, onProgress), loadOrt()]);
      const ids = await phonemeIds(text, config.espeak.voice);
      const i = config.inference;
      const feeds: Record<string, OrtTensor> = {
        input: new o.Tensor("int64", BigInt64Array.from(ids, BigInt), [1, ids.length]),
        input_lengths: new o.Tensor("int64", BigInt64Array.from([BigInt(ids.length)])),
        scales: new o.Tensor("float32", Float32Array.from([i.noise_scale, i.length_scale / rate, i.noise_w])),
      };
      if (v.id === "jessica" || v.id === "pierre") feeds.sid = new o.Tensor("int64", BigInt64Array.from([BigInt(v.speaker)]));
      const { output } = await session.run(feeds);
      return { samples: Float32Array.from(output.data), sampleRate: config.audio.sample_rate };
    })();
    p.catch(() => speech.delete(key));
    speech.set(key, p);
  }
  return p;
}

/** One continuous track: each sentence `reps` times, each followed by its pause (seconds). */
export function drillSamples(items: { pcm: Pcm; pause: number }[], reps: number): Pcm {
  const sampleRate = items[0]?.pcm.sampleRate ?? 22050;
  let length = 0;
  for (const { pcm, pause } of items) length += reps * (pcm.samples.length + Math.round(pause * sampleRate));
  const out = new Float32Array(length);
  let at = 0;
  for (const { pcm, pause } of items) {
    for (let k = 0; k < reps; k++) {
      out.set(pcm.samples, at);
      at += pcm.samples.length + Math.round(pause * sampleRate);
    }
  }
  return { samples: out, sampleRate };
}

interface LameModule {
  Mp3Encoder: new (channels: number, rate: number, kbps: number) => {
    encodeBuffer: (pcm: Int16Array) => Int8Array | Uint8Array;
    flush: () => Int8Array | Uint8Array;
  };
}

export function toInt16(samples: Float32Array): Int16Array {
  const out = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return out;
}

/** Encodes to MP3 in the browser. */
export async function encodeMp3({ samples, sampleRate }: Pcm, onProgress?: (pct: number) => void): Promise<Blob> {
  const lame = (await import(/* @vite-ignore */ LAME_URL)) as LameModule;
  const enc = new lame.Mp3Encoder(1, sampleRate, 96);
  const pcm = toInt16(samples);
  const parts: BlobPart[] = [];
  const step = 1152 * 200;
  for (let i = 0; i < pcm.length; i += step) {
    for (let j = i; j < Math.min(pcm.length, i + step); j += 1152) {
      const chunk = enc.encodeBuffer(pcm.subarray(j, j + 1152));
      if (chunk.length) parts.push(new Uint8Array(chunk.buffer, chunk.byteOffset, chunk.length).slice());
    }
    onProgress?.(Math.round((Math.min(pcm.length, i + step) * 100) / pcm.length));
    await new Promise((r) => setTimeout(r, 0)); // keep the page responsive
  }
  const end = enc.flush();
  if (end.length) parts.push(new Uint8Array(end.buffer, end.byteOffset, end.length).slice());
  return new Blob(parts, { type: "audio/mpeg" });
}

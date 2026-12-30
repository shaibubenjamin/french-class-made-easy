import { HttpError } from "./http.ts";

/** Microsoft Speech settings. Both are optional: without them the page uses the browser's voice. */
export function speechConfig(): { key: string; region: string } | null {
  const key = process.env.AZURE_SPEECH_KEY?.trim();
  const region = process.env.AZURE_SPEECH_REGION?.trim().toLowerCase();
  return key && region ? { key, region } : null;
}

export function requireSpeech() {
  const cfg = speechConfig();
  if (!cfg) throw new HttpError(503, "Microsoft voices aren't set up on this site yet.");
  return cfg;
}

/** Synthesises SSML to MP3 bytes (24 kHz mono, 96 kbit/s). */
export async function synthesize(ssml: string): Promise<ArrayBuffer> {
  const { key, region } = requireSpeech();
  const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": key,
      "Content-Type": "application/ssml+xml",
      "X-Microsoft-OutputFormat": "audio-24khz-96kbitrate-mono-mp3",
      "User-Agent": "parlons",
    },
    body: ssml,
  });
  if (!res.ok) {
    console.error("Azure TTS", res.status, await res.text().catch(() => ""));
    throw new HttpError(502, res.status === 401 || res.status === 403 ? "The Microsoft key or region is wrong." : "The voice service didn't answer. Try again.");
  }
  return res.arrayBuffer();
}

/** Sends 16 kHz mono WAV for pronunciation assessment against a reference text. */
export async function assessPronunciation(wav: Uint8Array, reference: string, language: string): Promise<unknown> {
  const { key, region } = requireSpeech();
  const params = Buffer.from(
    JSON.stringify({ ReferenceText: reference, GradingSystem: "HundredMark", Granularity: "Word", Dimension: "Comprehensive", EnableMiscue: true }),
    "utf8",
  ).toString("base64");
  const url = `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=${language}&format=detailed`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": key,
      "Content-Type": "audio/wav; codecs=audio/pcm; samplerate=16000",
      "Pronunciation-Assessment": params,
      Accept: "application/json",
    },
    body: new Uint8Array(wav),
  });
  if (!res.ok) {
    console.error("Azure STT", res.status, await res.text().catch(() => ""));
    throw new HttpError(502, res.status === 401 || res.status === 403 ? "The Microsoft key or region is wrong." : "The scoring service didn't answer. Try again.");
  }
  return res.json();
}

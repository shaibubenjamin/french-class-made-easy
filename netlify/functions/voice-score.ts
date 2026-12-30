import type { Config } from "@netlify/functions";
import { z } from "zod";
import { requireUser } from "../lib/auth.ts";
import { assessPronunciation } from "../lib/azure-speech.ts";
import { handle, HttpError, json, readBody } from "../lib/http.ts";
import { MAX_SENTENCE_CHARS, parsePronunciation } from "../../shared/voice.ts";

// About 60 seconds of 16 kHz 16-bit mono WAV, base64-encoded.
const MAX_AUDIO_B64 = 2_600_000;

const Body = z.object({
  reference: z.string().trim().min(1).max(MAX_SENTENCE_CHARS),
  language: z.enum(["fr-FR", "fr-CA"]),
  audio: z.string().min(100).max(MAX_AUDIO_B64),
});

// POST /api/voice/score — pronunciation score for a recording of one sentence.
// The recording is sent to Microsoft for scoring and is not stored.
export default handle(async (req) => {
  await requireUser(req);
  const body = await readBody(req, Body);
  const wav = Buffer.from(body.audio, "base64");
  if (wav.subarray(0, 4).toString("ascii") !== "RIFF") throw new HttpError(400, "Audio must be WAV");
  const raw = (await assessPronunciation(wav, body.reference, body.language)) as Parameters<typeof parsePronunciation>[0];
  const result = parsePronunciation(raw);
  if (!result) {
    const status = raw.RecognitionStatus;
    throw new HttpError(422, status === "NoMatch" || status === "InitialSilenceTimeout" ? "No speech was heard. Try again a little closer to the microphone." : "Couldn't score that recording. Try again.");
  }
  return json(result);
});

export const config: Config = { path: "/api/voice/score", method: "POST" };

import type { Config } from "@netlify/functions";
import { z } from "zod";
import { requireUser } from "../lib/auth.ts";
import { synthesize } from "../lib/azure-speech.ts";
import { handle, readBody } from "../lib/http.ts";
import { MAX_SENTENCE_CHARS, NEURAL_VOICE_IDS, MAX_RATE, MIN_RATE, sentenceSsml, silenceSsml } from "../../shared/voice.ts";

const Body = z.union([
  z.object({
    text: z.string().trim().min(1).max(MAX_SENTENCE_CHARS),
    voice: z.enum(NEURAL_VOICE_IDS),
    rate: z.number().min(MIN_RATE).max(MAX_RATE),
  }),
  z.object({ silence_ms: z.union([z.literal(250), z.literal(1000)]) }),
]);

// POST /api/voice/speak — one sentence (or a block of silence) as MP3.
export default handle(async (req) => {
  await requireUser(req);
  const body = await readBody(req, Body);
  const ssml = "silence_ms" in body ? silenceSsml(body.silence_ms) : sentenceSsml(body.text, body.voice, body.rate);
  const audio = await synthesize(ssml);
  return new Response(audio, {
    headers: { "content-type": "audio/mpeg", "cache-control": "private, max-age=86400" },
  });
});

export const config: Config = { path: "/api/voice/speak", method: "POST" };

import type { Config } from "@netlify/functions";
import { requireUser } from "../lib/auth.ts";
import { speechConfig } from "../lib/azure-speech.ts";
import { handle, json } from "../lib/http.ts";

// GET /api/voice/status — whether Microsoft voices and scoring are available.
export default handle(async (req) => {
  await requireUser(req);
  return json({ microsoft: speechConfig() !== null });
});

export const config: Config = { path: "/api/voice/status", method: "GET" };

import { useCallback, useEffect, useRef, useState } from "react";
import { Alert } from "../components/ui.tsx";
import { errorMessage, useApi } from "../lib/api.ts";
import { recognitionSupported, recordingSupported, useRecorder } from "../lib/speech.ts";
import {
  audioContext,
  buildDrillMp3,
  decodeMp3,
  deviceFrenchVoices,
  loadTranslator,
  neuralMp3,
  scorePronunciation,
  speakWithDevice,
} from "../lib/voice.ts";
import { gapSeconds, NEURAL_VOICES, splitSentences, voiceLocale, type NeuralVoiceId, type PronunciationResult } from "../../shared/voice.ts";
import { readAloudScore } from "../../shared/speech.ts";
import { drillSamples, encodeMp3, isPiperVoice, PIPER_VOICES, piperSpeak, type Pcm, type PiperVoiceId } from "../lib/piper.ts";

type Engine = "microsoft" | "piper" | "device";

function pcmBuffer({ samples, sampleRate }: Pcm): AudioBuffer {
  const buf = audioContext().createBuffer(1, samples.length, sampleRate);
  buf.copyToChannel(samples as Float32Array<ArrayBuffer>, 0);
  return buf;
}

/** Remembers a setting in this browser. */
function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(`parlons-listen-${key}`);
      return raw === null ? initial : (JSON.parse(raw) as T);
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(`parlons-listen-${key}`, JSON.stringify(value));
    } catch {
      // storage unavailable
    }
  }, [key, value]);
  return [value, setValue] as const;
}

/** "Microsoft Denise Online (Natural) - French (France)" → "Denise – France". */
function edgeLabel(v: SpeechSynthesisVoice): string {
  const m = /Microsoft\s+(.+?)\s+Online.*?French\s*\(([^)]+)\)/i.exec(v.name);
  return m ? `${m[1]} – ${m[2]}` : v.name;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const isNeural = (v: string): v is NeuralVoiceId => NEURAL_VOICES.some((n) => n.id === v);

export default function Listen() {
  const status = useApi<{ microsoft: boolean }>("/voice/status");
  const microsoft = status.data?.microsoft === true;

  const [text, setText] = useStored("text", "");
  const [engine, setEngine] = useStored<Engine>("engine", "microsoft");
  const [neuralVoice, setNeuralVoice] = useStored<NeuralVoiceId>("neural-voice", "fr-FR-DeniseNeural");
  const [deviceVoice, setDeviceVoice] = useStored("device-voice", "");
  const [piperVoice, setPiperVoice] = useStored<PiperVoiceId>("piper-voice", "jessica");
  const [rate, setRate] = useStored("rate", 0.9);
  const [reps, setReps] = useStored("reps", 2);
  const [gap, setGap] = useStored("gap", "shadow");
  const [loop, setLoop] = useStored("loop", false);

  const [sentences, setSentences] = useState<string[]>(() => splitSentences(text));
  const [deviceVoices, setDeviceVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [now, setNow] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [picked, setPicked] = useState(-1);

  const run = useRef(0);
  const source = useRef<AudioBufferSourceNode | null>(null);

  const useMicrosoft = engine === "microsoft" && microsoft;
  const usePiper = !useMicrosoft && engine !== "device";
  const canDownload = useMicrosoft || usePiper;
  const voiceId = isNeural(neuralVoice) ? neuralVoice : "fr-FR-DeniseNeural";
  const piperId: PiperVoiceId = isPiperVoice(piperVoice) ? piperVoice : "jessica";
  const piperMb = PIPER_VOICES.find((v) => v.id === piperId)?.mb ?? 65;
  const voiceProgress = (pct: number) => setMessage(`Downloading the voice (one time only, about ${piperMb} MB): ${pct}%`);

  // Edge adds its online voices a moment after the page loads, so keep listening.
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const refresh = () => setDeviceVoices(window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("fr")));
    deviceFrenchVoices().then(refresh);
    window.speechSynthesis.addEventListener("voiceschanged", refresh);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", refresh);
  }, []);

  // Only the natural (Edge "Online (Natural)") voices are listed when the browser has them.
  const naturalVoices = deviceVoices.filter((v) => /natural|online/i.test(v.name));
  const shownDeviceVoices = naturalVoices.length ? naturalVoices : deviceVoices;
  useEffect(() => {
    if (shownDeviceVoices.length && !shownDeviceVoices.some((v) => v.name === deviceVoice)) setDeviceVoice(shownDeviceVoices[0].name);
  }, [shownDeviceVoices, deviceVoice, setDeviceVoice]);

  const stop = useCallback(() => {
    run.current++;
    try {
      source.current?.stop();
    } catch {
      // already stopped
    }
    source.current = null;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setPlaying(false);
    setNow(-1);
  }, []);
  useEffect(() => () => stop(), [stop]);

  function applyText() {
    stop();
    const s = splitSentences(text);
    setSentences(s);
    setPicked(-1);
    setError("");
    setMessage(s.length ? `${s.length} sentence${s.length === 1 ? "" : "s"} ready.` : "Paste some French text first.");
  }

  /** Plays one sentence once; returns its length in seconds. */
  async function sayOnce(sentence: string, id: number): Promise<number> {
    if (!useMicrosoft && !usePiper) {
      const t0 = performance.now();
      await speakWithDevice(sentence, deviceVoice, rate);
      return (performance.now() - t0) / 1000;
    }
    const buf = useMicrosoft
      ? await decodeMp3(await neuralMp3(sentence, voiceId, rate))
      : pcmBuffer(await piperSpeak(sentence, piperId, rate, voiceProgress));
    if (id !== run.current) return 0;
    const ac = audioContext();
    if (ac.state === "suspended") await ac.resume();
    await new Promise<void>((resolve) => {
      const src = ac.createBufferSource();
      src.buffer = buf;
      src.connect(ac.destination);
      src.onended = () => resolve();
      source.current = src;
      src.start();
    });
    return buf.duration;
  }

  async function play(from: number, only = false) {
    const list = sentences.length ? sentences : splitSentences(text);
    if (!sentences.length) setSentences(list);
    if (!list.length) return setMessage("Paste some French text first.");
    stop();
    const id = run.current;
    // Unlock audio while we're still inside the tap (iPhone needs this).
    if (useMicrosoft || usePiper) audioContext().resume().catch(() => undefined);
    setPlaying(true);
    setError("");
    const times = Math.max(1, Math.min(10, Math.round(reps) || 1));
    try {
      do {
        for (let i = from; i < (only ? from + 1 : list.length); i++) {
          setNow(i);
          document.getElementById(`sentence-${i}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
          for (let k = 0; k < times; k++) {
            if (id !== run.current) return;
            setMessage(`Sentence ${i + 1} of ${list.length} · ${k + 1} of ${times}`);
            const len = await sayOnce(list[i], id);
            if (id !== run.current) return;
            await sleep(gapSeconds(gap, len) * 1000);
          }
        }
        if (!only) from = 0;
      } while (loop && id === run.current);
      if (id === run.current) {
        setMessage("Finished.");
        setPlaying(false);
        setNow(-1);
      }
    } catch (err) {
      if (id === run.current) {
        setError(errorMessage(err));
        setPlaying(false);
        setNow(-1);
      }
    }
  }

  async function download() {
    if (!canDownload) return setError("Your device's own voices can't be saved. Choose one of the free voices first.");
    const list = sentences.length ? sentences : splitSentences(text);
    if (!list.length) return setMessage("Paste some French text first.");
    stop();
    setBusy("download");
    setError("");
    try {
      const times = Math.max(1, Math.min(10, Math.round(reps) || 1));
      let blob: Blob;
      if (useMicrosoft) {
        const items: { mp3: Uint8Array; pause: number }[] = [];
        for (let i = 0; i < list.length; i++) {
          setMessage(`Preparing sentence ${i + 1} of ${list.length}…`);
          const mp3 = await neuralMp3(list[i], voiceId, rate);
          const seconds = (await decodeMp3(mp3)).duration;
          items.push({ mp3, pause: gapSeconds(gap, seconds) });
        }
        blob = await buildDrillMp3(items, times);
      } else {
        const items: { pcm: Pcm; pause: number }[] = [];
        for (let i = 0; i < list.length; i++) {
          setMessage(`Preparing sentence ${i + 1} of ${list.length}…`);
          const pcm = await piperSpeak(list[i], piperId, rate, voiceProgress);
          items.push({ pcm, pause: gapSeconds(gap, pcm.samples.length / pcm.sampleRate) });
        }
        blob = await encodeMp3(drillSamples(items, times), (pct) => setMessage(`Making the MP3: ${pct}%`));
      }
      const name = `${list[0].slice(0, 32).replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_|_$/g, "") || "francais"}_x${times}.mp3`;
      const url = URL.createObjectURL(blob);
      Object.assign(document.createElement("a"), { href: url, download: name }).click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setMessage(`Saved ${name}. Copy it to your phone and play it on repeat.`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy("");
    }
  }

  async function translate() {
    const src = splitSentences(text);
    if (!src.length) return setMessage("Paste English text first.");
    stop();
    setBusy("translate");
    setError("");
    try {
      setMessage("Loading the translator (the first time it downloads about 100 MB)…");
      const t = await loadTranslator((pct) => setMessage(`Downloading the translator: ${pct}%`));
      const out: string[] = [];
      for (let i = 0; i < src.length; i++) {
        setMessage(`Translating sentence ${i + 1} of ${src.length}…`);
        out.push((await t(src[i]))[0]?.translation_text ?? "");
      }
      const fr = out.join(" ");
      setText(fr);
      setSentences(splitSentences(fr));
      setPicked(-1);
      setMessage("Translated. Machine translation can miss idioms, so check anything that looks odd.");
    } catch (err) {
      setError(`Translation failed: ${errorMessage(err)}`);
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="container">
      <h1>Écouter et répéter</h1>
      <p className="muted">
        Paste French (or English to translate), listen sentence by sentence with a pause to repeat after the voice, download the drill as
        an MP3 for your phone, then record yourself and check your pronunciation.
      </p>

      <section className="card stack">
        <h2>1. Your text</h2>
        <label className="sr-only" htmlFor="listen-text">Text</label>
        <textarea
          id="listen-text"
          className="listen-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Collez votre texte français ici… or paste English and press Translate."
        />
        <div className="row">
          <button type="button" className="btn" onClick={applyText}>Use this text</button>
          <button type="button" className="btn btn-secondary" onClick={translate} disabled={busy !== ""}>
            {busy === "translate" ? "Translating…" : "Translate English → French"}
          </button>
          <span className="small muted">Saved in this browser.</span>
        </div>
      </section>

      <section className="card stack">
        <h2>2. Listen and repeat</h2>
        {usePiper && (
          <p className="small muted">
            Jessica runs on this device. The first time, she downloads once (about {piperMb} MB, best on Wi‑Fi); after that she starts
            straight away, even offline.
          </p>
        )}
        {status.data && naturalVoices.length === 0 && (
          <p className="small muted">For the most natural voices (Denise, Henri, Vivienne…), open this page in Microsoft Edge.</p>
        )}
        <div className="listen-controls">
          <label className="field">
            <span>Voice</span>
            <select
              value={useMicrosoft ? `ms:${voiceId}` : usePiper ? `pi:${piperId}` : `dev:${deviceVoice}`}
              onChange={(e) => {
                const cut = e.target.value.indexOf(":");
                const [kind, name] = [e.target.value.slice(0, cut + 1), e.target.value.slice(cut + 1)];
                stop();
                if (kind === "ms:") {
                  setEngine("microsoft");
                  if (isNeural(name)) setNeuralVoice(name);
                } else if (kind === "pi:") {
                  setEngine("piper");
                  if (isPiperVoice(name)) setPiperVoice(name);
                } else {
                  setEngine("device");
                  setDeviceVoice(name);
                }
              }}
            >
              {microsoft && (
                <optgroup label="Microsoft – natural, can download">
                  {NEURAL_VOICES.map((v) => (
                    <option key={v.id} value={`ms:${v.id}`}>{v.label}</option>
                  ))}
                </optgroup>
              )}
              {naturalVoices.length > 0 && (
                <optgroup label="Microsoft Edge – natural, play only">
                  {naturalVoices.map((v) => (
                    <option key={v.name} value={`dev:${v.name}`}>{edgeLabel(v)}</option>
                  ))}
                </optgroup>
              )}
              <optgroup label="Free voice – can download">
                {PIPER_VOICES.map((v) => (
                  <option key={v.id} value={`pi:${v.id}`}>{v.label}</option>
                ))}
              </optgroup>
              {naturalVoices.length === 0 && (
                <optgroup label="This device – play only">
                  {deviceVoices.length === 0 && <option value="dev:">Default French voice</option>}
                  {deviceVoices.map((v) => (
                    <option key={v.name} value={`dev:${v.name}`}>{v.name} ({v.lang})</option>
                  ))}
                </optgroup>
              )}
            </select>
          </label>
          <label className="field">
            <span>Speed: {Math.round(rate * 100)}%</span>
            <input type="range" min={0.5} max={1.3} step={0.05} value={rate} onChange={(e) => setRate(Number(e.target.value))} />
          </label>
          <label className="field">
            <span>Play each sentence</span>
            <select value={reps} onChange={(e) => setReps(Number(e.target.value))}>
              {[1, 2, 3, 4, 5, 8, 10].map((n) => (
                <option key={n} value={n}>{n} time{n === 1 ? "" : "s"}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Pause after each</span>
            <select value={gap} onChange={(e) => setGap(e.target.value)}>
              <option value="shadow">Time to repeat it aloud</option>
              <option value="0">No pause</option>
              <option value="1">1 second</option>
              <option value="2">2 seconds</option>
              <option value="4">4 seconds</option>
            </select>
          </label>
          <label className="checkbox small">
            <input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} /> Loop the whole text
          </label>
        </div>
        <div className="row">
          {playing ? (
            <button type="button" className="btn" onClick={() => { stop(); setMessage("Stopped."); }}>⏹ Stop</button>
          ) : (
            <button type="button" className="btn" onClick={() => play(0)}>▶ Play all</button>
          )}
          <button type="button" className="btn btn-secondary" onClick={download} disabled={busy !== "" || !canDownload} title={canDownload ? "" : "Choose one of the free voices to download"}>
            {busy === "download" ? "Preparing…" : "⬇ Download MP3"}
          </button>
        </div>
        {error && <Alert kind="error">{error}</Alert>}
        <p className="small muted" aria-live="polite">{message}</p>
        {sentences.length > 0 && (
          <ol className="listen-sentences">
            {sentences.map((s, i) => (
              <li key={`${i}-${s}`} id={`sentence-${i}`} className={i === now ? "now" : i === picked ? "picked" : ""}>
                <button type="button" className="icon-btn" aria-label={`Play sentence ${i + 1}`} title="Play this sentence" onClick={() => play(i, true)}>▶</button>
                <span>{s}</span>
                <button type="button" className="icon-btn" aria-label={`Practise sentence ${i + 1}`} title="Practise saying this" onClick={() => { setPicked(i); document.getElementById("practice")?.scrollIntoView({ behavior: "smooth" }); }}>🎯</button>
              </li>
            ))}
          </ol>
        )}
      </section>

      <Practice
        sentence={picked >= 0 ? sentences[picked] : ""}
        onListen={() => play(picked, true)}
        language={useMicrosoft ? voiceLocale(voiceId) : "fr-FR"}
        microsoft={microsoft}
      />
    </div>
  );
}

function Practice({ sentence, onListen, language, microsoft }: { sentence: string; onListen: () => void; language: "fr-FR" | "fr-CA"; microsoft: boolean }) {
  const rec = useRecorder(55);
  const [result, setResult] = useState<PronunciationResult | null>(null);
  const [scoring, setScoring] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setResult(null);
    setError("");
  }, [sentence]);

  async function score() {
    if (!rec.audioUrl) return;
    setScoring(true);
    setError("");
    try {
      setResult(await scorePronunciation(rec.audioUrl, sentence, language));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setScoring(false);
    }
  }

  const quick = !microsoft && rec.status === "done" && rec.transcript ? readAloudScore(sentence, rec.transcript) : null;

  return (
    <section className="card stack" id="practice">
      <h2>3. Check my pronunciation</h2>
      {!sentence ? (
        <p className="muted">Press 🎯 next to a sentence to practise it here.</p>
      ) : (
        <>
          <p className="prompt-fr">{sentence}</p>
          {!recordingSupported && <Alert kind="warn">This browser can't record audio.</Alert>}
          <div className="row">
            <button type="button" className="btn btn-secondary" onClick={onListen}>▶ Native</button>
            {rec.status === "recording" ? (
              <button type="button" className="btn btn-danger" onClick={rec.stop}>⏹ Stop ({rec.seconds}s)</button>
            ) : (
              <button type="button" className="btn" onClick={() => { setResult(null); rec.start(); }} disabled={!recordingSupported}>
                ● {rec.status === "done" ? "Record again" : "Record me"}
              </button>
            )}
            {rec.audioUrl && <audio controls src={rec.audioUrl} aria-label="Your recording" />}
            {microsoft && rec.audioUrl && rec.status === "done" && (
              <button type="button" className="btn btn-secondary" onClick={score} disabled={scoring}>
                {scoring ? "Scoring…" : "Score my pronunciation"}
              </button>
            )}
          </div>
          {rec.error && <Alert kind="warn">{rec.error}</Alert>}
          {error && <Alert kind="error">{error}</Alert>}

          {result && (
            <div className="stack">
              <div className="listen-scores">
                {([
                  ["Overall", result.overall],
                  ["Accuracy", result.accuracy],
                  ["Fluency", result.fluency],
                  ["Completeness", result.completeness],
                ] as const).map(([label, v]) => (
                  <div className="listen-score" key={label}>
                    <strong>{v ?? "—"}</strong>
                    <span className="small muted">{label}</span>
                  </div>
                ))}
              </div>
              <p className="listen-words">
                {result.words.map((w, i) => (
                  <span
                    key={i}
                    className={w.error === "Omission" ? "w-missed" : (w.accuracy ?? 0) >= 85 ? "w-good" : (w.accuracy ?? 0) >= 60 ? "w-close" : "w-work"}
                    title={`${w.error !== "None" ? `${w.error}, ` : ""}accuracy ${w.accuracy ?? "—"}`}
                  >
                    {w.word}
                  </span>
                ))}
              </p>
              <p className="small muted">
                Green: native-like · Amber: close · Red: practise this word (play the native voice, then say only that word) · Grey: word
                not heard. Microsoft heard: “{result.heard}” ({language}).
              </p>
            </div>
          )}

          {quick && (
            <div className="stack">
              <p>
                <strong>{quick.score}%</strong> of the words were recognised.
              </p>
              <p className="listen-words">
                {quick.words.map((w, i) => (
                  <span key={i} className={w.ok ? "w-good" : "w-work"}>{w.word}</span>
                ))}
              </p>
              <p className="small muted">
                This quick check uses your browser's speech recognition: green words were understood, red ones were not. Say a red word again on its own after the native voice.
              </p>
            </div>
          )}
          {!microsoft && rec.status === "done" && !rec.transcript && !recognitionSupported && (
            <p className="small muted">Listen to your recording next to the native voice and compare them.</p>
          )}
        </>
      )}
    </section>
  );
}

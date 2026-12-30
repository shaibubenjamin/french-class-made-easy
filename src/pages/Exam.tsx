import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert } from "../components/ui.tsx";
import { getSpeed, recognitionSupported, recordingSupported, useRecorder } from "../lib/speech.ts";
import { SpeedPicker } from "../components/audio.tsx";
import { audioContext, deviceFrenchVoices, speakWithDevice } from "../lib/voice.ts";
import { piperSpeak } from "../lib/piper.ts";
import { MOCK_1 } from "../../data/tcf/mock1.ts";
import {
  mcqScore,
  nclc,
  nclcLabel,
  quickIndexes,
  rubricScore,
  SECTION_MINUTES,
  wordCount,
  type Line,
  type ListeningItem,
  type McqItem,
  type ReadingItem,
  type Section,
  type SpeakingTask,
  type WritingTask,
} from "../../shared/tcf.ts";

type Mode = "full" | "quick";
interface Result {
  score: number;
  nclc: number;
  date: string;
  mode: Mode;
}
type Results = Partial<Record<Section, Result>>;

const STORE = "parlons-tcf-v1";
const SECTIONS: { id: Section; name: string; fr: string; what: string; outOf: number }[] = [
  { id: "listening", name: "Listening", fr: "Compréhension orale", what: "39 questions · 35 min · each recording plays once", outOf: 699 },
  { id: "reading", name: "Reading", fr: "Compréhension écrite", what: "39 questions · 60 min", outOf: 699 },
  { id: "writing", name: "Writing", fr: "Expression écrite", what: "3 tasks · 60 min · 60–180 words each", outOf: 20 },
  { id: "speaking", name: "Speaking", fr: "Expression orale", what: "3 tasks · 12 min · you record yourself", outOf: 20 },
];

function loadResults(): Results {
  try {
    return JSON.parse(localStorage.getItem(STORE) ?? "{}") as Results;
  } catch {
    return {};
  }
}

function saveResult(section: Section, result: Result) {
  try {
    localStorage.setItem(STORE, JSON.stringify({ ...loadResults(), [section]: result }));
  } catch {
    // storage unavailable
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const clock = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;

/** Counts down once per second; calls onEnd at zero. */
function useCountdown(seconds: number, running: boolean, onEnd: () => void) {
  const [left, setLeft] = useState(seconds);
  const end = useRef(onEnd);
  useEffect(() => {
    end.current = onEnd;
  });
  useEffect(() => setLeft(seconds), [seconds]);
  useEffect(() => {
    if (!running) return;
    const finish = Date.now() + left * 1000;
    const t = window.setInterval(() => {
      const s = Math.round((finish - Date.now()) / 1000);
      setLeft(s);
      if (s <= 0) {
        window.clearInterval(t);
        end.current();
      }
    }, 500);
    return () => window.clearInterval(t);
    // `left` is only the starting point when the timer (re)starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  return left;
}

// ---------------------------------------------------------------------------
// Voices for the recordings: Edge's natural voices first, then the device's
// French voices, then Jessica (runs in the browser).
// ---------------------------------------------------------------------------

type Speaker = { kind: "device"; name: string } | { kind: "piper" };
const MALE = /henri|r[ée]my|antoine|jean|thierry|fabrice|g[ée]rard|thomas|jacques|daniel|eddy|reed|rocko|grandpa|claude|paul|alain/i;

function useSpeakers() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const refresh = () => setVoices(window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("fr")));
    deviceFrenchVoices().then(refresh);
    window.speechSynthesis.addEventListener("voiceschanged", refresh);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", refresh);
  }, []);
  return useMemo(() => {
    const natural = voices.filter((v) => /natural|online/i.test(v.name));
    const pool = natural.length ? natural : voices;
    const men = pool.filter((v) => MALE.test(v.name));
    const women = pool.filter((v) => !MALE.test(v.name));
    const pick = (v?: SpeechSynthesisVoice): Speaker => (v ? { kind: "device", name: v.name } : { kind: "piper" });
    const f = pick(women.find((v) => /fr-FR/i.test(v.lang)) ?? women[0] ?? pool[0]);
    const m = pick(men.find((v) => /fr-FR/i.test(v.lang)) ?? men[0] ?? pool.find((v) => f.kind === "device" && v.name !== f.name) ?? pool[0]);
    return { f, m, natural: natural.length > 0 };
  }, [voices]);
}

function usePlayer() {
  const run = useRef(0);
  const source = useRef<AudioBufferSourceNode | null>(null);
  const stop = useCallback(() => {
    run.current++;
    try {
      source.current?.stop();
    } catch {
      // already stopped
    }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);
  useEffect(() => stop, [stop]);

  const play = useCallback(
    async (lines: Line[], speakers: { f: Speaker; m: Speaker }, rate = 1) => {
      stop();
      const id = run.current;
      if (speakers.f.kind === "piper" || speakers.m.kind === "piper") audioContext().resume().catch(() => undefined);
      for (const line of lines) {
        if (id !== run.current) return;
        const who = speakers[line.v];
        if (who.kind === "device") await speakWithDevice(line.t, who.name, rate);
        else {
          const pcm = await piperSpeak(line.t, "jessica", rate);
          if (id !== run.current) return;
          const ac = audioContext();
          const buf = ac.createBuffer(1, pcm.samples.length, pcm.sampleRate);
          buf.copyToChannel(pcm.samples as Float32Array<ArrayBuffer>, 0);
          await new Promise<void>((resolve) => {
            const src = ac.createBufferSource();
            src.buffer = buf;
            src.connect(ac.destination);
            src.onended = () => resolve();
            source.current = src;
            src.start();
          });
        }
        await sleep(450);
      }
    },
    [stop],
  );
  return useMemo(() => ({ play, stop }), [play, stop]);
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function Exam() {
  const [results, setResults] = useState<Results>(loadResults);
  const [mode, setMode] = useState<Mode>("full");
  const [replays, setReplays] = useState(false);
  const [active, setActive] = useState<Section | null>(null);
  const speakers = useSpeakers();

  const finish = (section: Section, score: number) => {
    const r: Result = { score, nclc: nclc(section, score), date: new Date().toISOString().slice(0, 10), mode };
    saveResult(section, r);
    setResults(loadResults());
  };
  const leave = () => {
    if (window.confirm("Leave this part of the exam? Your answers so far won't be marked.")) setActive(null);
  };

  if (active === "listening" || active === "reading") {
    const all: McqItem[] = active === "listening" ? MOCK_1.listening : MOCK_1.reading;
    const items = mode === "quick" ? quickIndexes(all.length).map((i) => all[i]) : all;
    const minutes = mode === "quick" ? Math.round(SECTION_MINUTES[active] / 3) : SECTION_MINUTES[active];
    return (
      <McqSection
        key={active + mode}
        kind={active}
        items={items}
        minutes={minutes}
        replays={replays}
        speakers={speakers}
        onDone={(score) => finish(active, score)}
        onLeave={leave}
        onClose={() => setActive(null)}
      />
    );
  }
  if (active === "writing") {
    return <WritingSection tasks={MOCK_1.writing} onDone={(s) => finish("writing", s)} onLeave={leave} onClose={() => setActive(null)} />;
  }
  if (active === "speaking") {
    return (
      <SpeakingSection tasks={MOCK_1.speaking} speakers={speakers} onDone={(s) => finish("speaking", s)} onLeave={leave} onClose={() => setActive(null)} />
    );
  }

  return (
    <div className="container">
      <h1>TCF Canada practice exam</h1>
      <p className="muted">
        A practice test in the format of the TCF Canada: the same four parts, timings and question types, with questions that start easy (A1)
        and get harder (C2). The questions are original, written for practice; they are not from the real exam.
      </p>

      <section className="card stack">
        <h2>Settings</h2>
        <div className="row">
          <label className="checkbox">
            <input type="radio" name="mode" checked={mode === "full"} onChange={() => setMode("full")} /> Full exam (real length)
          </label>
          <label className="checkbox">
            <input type="radio" name="mode" checked={mode === "quick"} onChange={() => setMode("quick")} /> Quick version (13 questions, a third
            of the time)
          </label>
        </div>
        <label className="checkbox small">
          <input type="checkbox" checked={replays} onChange={(e) => setReplays(e.target.checked)} /> Let me replay listening recordings
          (practice only: in the real exam you hear each one once)
        </label>
        <p className="small muted">
          {speakers.natural
            ? "Listening uses Microsoft Edge's natural voices."
            : "For the most natural listening voices, open this page in Microsoft Edge. Otherwise your device's French voice (or Jessica) is used."}
        </p>
      </section>

      <div className="exam-grid">
        {SECTIONS.map((s) => {
          const r = results[s.id];
          return (
            <section key={s.id} className="card stack">
              <h2>{s.fr}</h2>
              <p className="small muted">
                {s.name} · {s.id === "listening" || s.id === "reading" ? (mode === "quick" ? `13 questions · ${Math.round(SECTION_MINUTES[s.id] / 3)} min` : s.what) : s.what}
              </p>
              {r && (
                <p className="small">
                  Last result: <strong>{nclcLabel(r.nclc)}</strong> ({r.score}/{s.outOf}
                  {r.mode === "quick" ? ", quick version" : ""}) · {r.date}
                </p>
              )}
              <button type="button" className="btn" onClick={() => setActive(s.id)}>Start</button>
            </section>
          );
        })}
      </div>

      <section className="card stack">
        <h2>How results work</h2>
        <ul className="small">
          <li>
            Listening and reading are scored out of 699. Harder questions count for more (A1 3 points up to C2 33 points). This is an estimate:
            the real TCF uses its own scoring.
          </li>
          <li>Writing and speaking are scored out of 20. You mark yourself against the checklist after seeing a model answer.</li>
          <li>
            Scores are converted to NCLC levels using IRCC's table for the TCF Canada. A common target for Express Entry is NCLC 7 or higher in
            all four skills.
          </li>
          <li>Results are saved in this browser only.</li>
        </ul>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Listening and reading
// ---------------------------------------------------------------------------

function McqSection({
  kind,
  items,
  minutes,
  replays,
  speakers,
  onDone,
  onLeave,
  onClose,
}: {
  kind: "listening" | "reading";
  items: McqItem[];
  minutes: number;
  replays: boolean;
  speakers: { f: Speaker; m: Speaker };
  onDone: (score: number) => void;
  onLeave: () => void;
  onClose: () => void;
}) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => items.map(() => null));
  const [at, setAt] = useState(0);
  const [done, setDone] = useState(false);
  const [played, setPlayed] = useState<boolean[]>(() => items.map(() => false));
  const [playing, setPlaying] = useState(false);
  const player = usePlayer();

  const submit = useCallback(() => {
    player.stop();
    setDone(true);
  }, [player]);
  const left = useCountdown(minutes * 60, !done, submit);
  const score = useMemo(() => mcqScore(items, answers), [items, answers]);
  useEffect(() => {
    if (done) onDone(score);
    // Record once, when the section ends.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  if (done) {
    const right = items.filter((it, i) => answers[i] === it.answer).length;
    return (
      <div className="container">
        <h1>{kind === "listening" ? "Compréhension orale" : "Compréhension écrite"}: results</h1>
        <section className="card stack">
          <div className="listen-scores">
            <div className="listen-score"><strong>{nclcLabel(nclc(kind, score))}</strong><span className="small muted">Estimated level</span></div>
            <div className="listen-score"><strong>{score}</strong><span className="small muted">out of 699</span></div>
            <div className="listen-score"><strong>{right}/{items.length}</strong><span className="small muted">correct</span></div>
          </div>
          <button type="button" className="btn" onClick={onClose}>Back to the exam menu</button>
        </section>
        <section className="card stack">
          <h2>Review</h2>
          <ol className="exam-review">
            {items.map((it, i) => {
              const ok = answers[i] === it.answer;
              return (
                <li key={i} className={ok ? "ok" : "wrong"}>
                  <p className="small muted">Question {i + 1} · {it.level} · {ok ? "correct" : answers[i] === null ? "no answer" : "wrong"}</p>
                  {"script" in it && (
                    <p className="small">
                      {(it as ListeningItem).script.map((l, k) => (
                        <span key={k} className="exam-line">{(it as ListeningItem).script.length > 1 ? `${l.v === "f" ? "Femme" : "Homme"} : ` : ""}{l.t}</span>
                      ))}
                    </p>
                  )}
                  {"text" in it && <p className="small exam-text">{(it as ReadingItem).text}</p>}
                  <p><strong>{it.question}</strong></p>
                  <p className="small">
                    Right answer: <strong>{"ABCD"[it.answer]}. {it.options[it.answer]}</strong>
                    {!ok && answers[i] !== null && <> · You chose {"ABCD"[answers[i] as number]}. {it.options[answers[i] as number]}</>}
                  </p>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    );
  }

  const item = items[at];
  const listening = kind === "listening";
  const canPlay = !playing && (replays || !played[at]);
  const playNow = async () => {
    setPlaying(true);
    setPlayed((p) => p.map((x, i) => (i === at ? true : x)));
    try {
      await player.play((item as ListeningItem).script, speakers);
    } finally {
      setPlaying(false);
    }
  };
  const next = () => {
    player.stop();
    setPlaying(false);
    if (at + 1 < items.length) setAt(at + 1);
    else if (window.confirm("Finish this part and see your results?")) submit();
  };

  return (
    <div className="container">
      <div className="exam-bar">
        <strong>{listening ? "Compréhension orale" : "Compréhension écrite"}</strong>
        <span>Question {at + 1} / {items.length}</span>
        <span className={left < 120 ? "exam-clock low" : "exam-clock"}>⏱ {clock(left)}</span>
        <button type="button" className="btn btn-secondary" onClick={onLeave}>Leave</button>
      </div>

      <section className="card stack">
        {listening ? (
          <>
            <p className="muted">{(item as ListeningItem).intro}</p>
            <div className="row">
              <button type="button" className="btn" onClick={playNow} disabled={!canPlay}>
                {playing ? "🔊 Listening…" : played[at] ? (replays ? "▶ Play again" : "Played") : "▶ Play the recording"}
              </button>
              {!replays && !played[at] && <span className="small muted">You'll hear it once, as in the real exam.</span>}
            </div>
          </>
        ) : (
          <p className="exam-text">{(item as ReadingItem).text}</p>
        )}
        <p><strong>{item.question}</strong></p>
        <div className="exam-options" role="radiogroup" aria-label="Answers">
          {item.options.map((o, k) => (
            <label key={k} className={answers[at] === k ? "exam-option picked" : "exam-option"}>
              <input
                type="radio"
                name={`q${at}`}
                checked={answers[at] === k}
                onChange={() => setAnswers((a) => a.map((x, i) => (i === at ? k : x)))}
              />
              <span><strong>{"ABCD"[k]}</strong> {o}</span>
            </label>
          ))}
        </div>
        <div className="row">
          {!listening && <button type="button" className="btn btn-secondary" onClick={() => setAt(Math.max(0, at - 1))} disabled={at === 0}>← Previous</button>}
          <button type="button" className="btn" onClick={next}>{at + 1 < items.length ? "Next question →" : "Finish"}</button>
          {!listening && <button type="button" className="btn btn-secondary" onClick={() => window.confirm("Finish this part and see your results?") && submit()}>Finish now</button>}
        </div>
        {listening && <p className="small muted">As in the real exam, you can't go back to an earlier question.</p>}
      </section>

      {!listening && (
        <section className="card">
          <div className="exam-nav" aria-label="Go to question">
            {items.map((_, i) => (
              <button
                type="button"
                key={i}
                className={`exam-dot${i === at ? " now" : ""}${answers[i] !== null ? " answered" : ""}`}
                onClick={() => setAt(i)}
                aria-label={`Question ${i + 1}${answers[i] !== null ? ", answered" : ""}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Self-marking with a checklist
// ---------------------------------------------------------------------------

const isMarked = (m: number[]) => m.length > 0 && m.every((x) => x >= 0);
const MARKS = ["0 – not done", "1 – very weak", "2 – weak", "3 – fair", "4 – good", "5 – excellent"];

function Checklist({ items, marks, onChange }: { items: string[]; marks: number[]; onChange: (m: number[]) => void }) {
  return (
    <div className="stack">
      {items.map((c, i) => (
        <label key={i} className="exam-criterion">
          <span>{c}</span>
          <select value={marks[i] >= 0 ? marks[i] : ""} onChange={(e) => onChange(items.map((_, k) => (k === i ? Number(e.target.value) : marks[k] ?? -1)))}>
            <option value="" disabled>Mark yourself…</option>
            {MARKS.map((m, k) => (
              <option key={k} value={k}>{m}</option>
            ))}
          </select>
        </label>
      ))}
    </div>
  );
}

function SelfScore({ section, marks, onClose }: { section: "writing" | "speaking"; marks: number[][]; onClose: () => void }) {
  const complete = marks.every(isMarked);
  const score = rubricScore(marks);
  return (
    <section className="card stack">
      <h2>Your result</h2>
      {complete ? (
        <div className="listen-scores">
          <div className="listen-score"><strong>{nclcLabel(nclc(section, score))}</strong><span className="small muted">Estimated level</span></div>
          <div className="listen-score"><strong>{score}</strong><span className="small muted">out of 20</span></div>
        </div>
      ) : (
        <p className="muted">Mark every task above to see your estimated level.</p>
      )}
      <p className="small muted">Be strict with yourself: real examiners are. Marking 4 or 5 on everything corresponds to NCLC 9–10.</p>
      <button type="button" className="btn" onClick={onClose}>Back to the exam menu</button>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Writing
// ---------------------------------------------------------------------------

function WritingSection({ tasks, onDone, onLeave, onClose }: { tasks: WritingTask[]; onDone: (s: number) => void; onLeave: () => void; onClose: () => void }) {
  const [texts, setTexts] = useState<string[]>(() => tasks.map(() => ""));
  const [tab, setTab] = useState(0);
  const [done, setDone] = useState(false);
  const [marks, setMarks] = useState<number[][]>(() => tasks.map(() => []));
  const left = useCountdown(SECTION_MINUTES.writing * 60, !done, () => setDone(true));

  useEffect(() => {
    if (done && marks.every(isMarked)) onDone(rubricScore(marks));
    // Save when every task has been marked.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, marks]);

  if (done) {
    return (
      <div className="container">
        <h1>Expression écrite: compare and mark</h1>
        {tasks.map((t, i) => {
          const n = wordCount(texts[i]);
          return (
            <section key={i} className="card stack">
              <h2>{t.title}</h2>
              <p className="small muted">{t.prompt}</p>
              <h3>Your text ({n} words)</h3>
              {n < t.min && <Alert kind="warn">Under {t.min} words: in the real exam a task this short can be marked "A1 non atteint".</Alert>}
              <p className="exam-text">{texts[i] || "—"}</p>
              <h3>Model answer</h3>
              <p className="exam-text">{t.model}</p>
              <h3>Mark yourself</h3>
              <Checklist items={t.checklist} marks={marks[i]} onChange={(m) => setMarks((all) => all.map((x, k) => (k === i ? m : x)))} />
            </section>
          );
        })}
        <SelfScore section="writing" marks={marks} onClose={onClose} />
      </div>
    );
  }

  const t = tasks[tab];
  const n = wordCount(texts[tab]);
  return (
    <div className="container">
      <div className="exam-bar">
        <strong>Expression écrite</strong>
        <span>{tasks.map((_, i) => `T${i + 1}: ${wordCount(texts[i])}`).join(" · ")} words</span>
        <span className={left < 300 ? "exam-clock low" : "exam-clock"}>⏱ {clock(left)}</span>
        <button type="button" className="btn btn-secondary" onClick={onLeave}>Leave</button>
      </div>
      <div className="row" role="tablist">
        {tasks.map((_, i) => (
          <button key={i} type="button" role="tab" aria-selected={i === tab} className={i === tab ? "btn" : "btn btn-secondary"} onClick={() => setTab(i)}>
            Tâche {i + 1}
          </button>
        ))}
      </div>
      <section className="card stack">
        <h2>{t.title}</h2>
        <p>{t.prompt}</p>
        {t.documents?.map((d) => (
          <div key={d.title} className="exam-doc">
            <strong>{d.title}</strong>
            <p>{d.text}</p>
          </div>
        ))}
        <p className="small muted">Between {t.min} and {t.max} words.</p>
        <label className="sr-only" htmlFor={`w${tab}`}>Your answer</label>
        <textarea
          id={`w${tab}`}
          className="listen-text exam-write"
          lang="fr"
          spellCheck={false}
          value={texts[tab]}
          onChange={(e) => setTexts((all) => all.map((x, i) => (i === tab ? e.target.value : x)))}
        />
        <p className={n < t.min || n > t.max ? "small exam-count bad" : "small exam-count"}>
          {n} words {n < t.min ? `(at least ${t.min})` : n > t.max ? `(at most ${t.max})` : "✓"}
        </p>
        <p className="small muted">Spell-check is off, as in the real exam.</p>
        <div className="row">
          {tab < tasks.length - 1 && <button type="button" className="btn btn-secondary" onClick={() => setTab(tab + 1)}>Next task →</button>}
          <button type="button" className="btn" onClick={() => window.confirm("Hand in all three tasks?") && setDone(true)}>Hand in</button>
        </div>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Speaking
// ---------------------------------------------------------------------------

function SpeakingSection({
  tasks,
  speakers,
  onDone,
  onLeave,
  onClose,
}: {
  tasks: SpeakingTask[];
  speakers: { f: Speaker; m: Speaker };
  onDone: (s: number) => void;
  onLeave: () => void;
  onClose: () => void;
}) {
  const [at, setAt] = useState(0);
  const [marks, setMarks] = useState<number[][]>(() => tasks.map(() => []));
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished && marks.every(isMarked)) onDone(rubricScore(marks));
    // Save when every task has been marked.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished, marks]);

  return (
    <div className="container">
      <div className="exam-bar">
        <strong>Expression orale</strong>
        <span>Tâche {Math.min(at + 1, tasks.length)} / {tasks.length}</span>
        <button type="button" className="btn btn-secondary" onClick={onLeave}>Leave</button>
      </div>
      {!recordingSupported && <Alert kind="warn">This browser can't record audio. Try Edge or Chrome.</Alert>}
      <SpeakingTaskView
        key={at}
        task={tasks[at]}
        speakers={speakers}
        marks={marks[at]}
        onMarks={(m) => setMarks((all) => all.map((x, k) => (k === at ? m : x)))}
        last={at === tasks.length - 1}
        onNext={() => (at < tasks.length - 1 ? setAt(at + 1) : setFinished(true))}
      />
      {finished && <SelfScore section="speaking" marks={marks} onClose={onClose} />}
    </div>
  );
}

function SpeakingTaskView({
  task,
  speakers,
  marks,
  onMarks,
  last,
  onNext,
}: {
  task: SpeakingTask;
  speakers: { f: Speaker; m: Speaker };
  marks: number[];
  onMarks: (m: number[]) => void;
  last: boolean;
  onNext: () => void;
}) {
  const rec = useRecorder(task.seconds);
  const [stage, setStage] = useState<"ready" | "prep" | "speak" | "review">("ready");
  const player = usePlayer();
  const [modelPlaying, setModelPlaying] = useState(false);

  const startSpeaking = useCallback(() => {
    setStage("speak");
    rec.start();
  }, [rec]);
  const prepLeft = useCountdown(task.prepSeconds, stage === "prep", startSpeaking);
  useEffect(() => {
    if (stage === "speak" && rec.status === "done") setStage("review");
  }, [stage, rec.status]);

  return (
    <section className="card stack">
      <h2>{task.title}</h2>
      <p>{task.prompt}</p>
      <p className="small muted">
        {task.prepSeconds ? `${task.prepSeconds / 60} min to prepare, then ` : "No preparation: "}
        {clock(task.seconds)} to speak. Recording stops by itself when the time is up.
      </p>

      {stage === "ready" && (
        <div className="row">
          {task.prepSeconds ? (
            <button type="button" className="btn" onClick={() => setStage("prep")}>Start preparing</button>
          ) : (
            <button type="button" className="btn" onClick={startSpeaking} disabled={!recordingSupported}>● Start speaking</button>
          )}
        </div>
      )}

      {stage === "prep" && (
        <div className="stack">
          <p className="exam-clock">Preparation: ⏱ {clock(prepLeft)}</p>
          <p className="small muted">Plan your questions on paper. Recording starts automatically when the time is up.</p>
          <button type="button" className="btn btn-secondary" onClick={startSpeaking}>I'm ready: start now</button>
        </div>
      )}

      {stage === "speak" && (
        <div className="stack">
          <p className="exam-clock low">● Recording: ⏱ {clock(task.seconds - rec.seconds)} left</p>
          {rec.interim && <p className="small muted">{rec.interim}</p>}
          <button type="button" className="btn btn-danger" onClick={rec.stop}>⏹ I've finished</button>
        </div>
      )}
      {rec.error && <Alert kind="warn">{rec.error}</Alert>}

      {stage === "review" && (
        <div className="stack">
          <h3>Your answer</h3>
          {rec.audioUrl && <audio controls src={rec.audioUrl} aria-label="Your recording" />}
          {recognitionSupported && <p className="small exam-text">{rec.transcript ? `What the browser understood: “${rec.transcript}”` : "The browser didn't catch any words."}</p>}
          <h3>{task.prepSeconds ? "Useful questions" : "Ideas"}</h3>
          <ul className="small">
            {task.ideas.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <h3>Model answer</h3>
          <p className="exam-text">{task.model}</p>
          <div className="row">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={modelPlaying}
              onClick={async () => {
                setModelPlaying(true);
                try {
                  await player.play([{ v: "m", t: task.model.replace(/…/g, ".") }], speakers, getSpeed());
                } finally {
                  setModelPlaying(false);
                }
              }}
            >
              {modelPlaying ? "🔊 Playing…" : "▶ Hear the model answer"}
            </button>
            {modelPlaying && <button type="button" className="btn btn-secondary" onClick={() => { player.stop(); setModelPlaying(false); }}>⏹ Stop</button>}
            <SpeedPicker />
          </div>
          <h3>Mark yourself</h3>
          <Checklist items={task.checklist} marks={marks} onChange={onMarks} />
          <div className="row">
            <button type="button" className="btn btn-secondary" onClick={() => { setStage("ready"); }}>Try this task again</button>
            <button type="button" className="btn" onClick={() => { player.stop(); onNext(); }} disabled={!isMarked(marks)}>
              {last ? "See my result" : "Next task →"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

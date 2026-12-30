import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Alert } from "../components/ui.tsx";
import { api, errorMessage, useApi } from "../lib/api.ts";
import {
  addMonths,
  bands as makeBands,
  dayMix,
  DEFAULT_HOURS,
  PLAN_STORE,
  type PlanSettings,
  type Skill,
  formatHours,
  hoursPerDay,
  lessonHours,
  MAX_MONTHS,
  MIN_MONTHS,
  pace,
  PASS_MARK,
  STAGES,
  suggestMonths,
  WEEKS_PER_MONTH,
  type Band,
  type Stage,
} from "../../shared/plan.ts";

interface Topic {
  seq: number;
  theme: string;
  grammar: string;
  words: string[];
  vocabulary: number;
  lesson_id: string | null;
}
type Syllabus = { levels: Record<Band["to"], Topic[]> };
interface QuizQuestion {
  id: string;
  type: "mcq" | "fill_blank" | "reorder";
  prompt: string;
  options: string[];
}
interface QuizResult {
  score: number;
  total: number;
  results: { id: string; correct: boolean; accentWarning: boolean; answer: string; explanation: string }[];
}
interface Passed {
  score: number;
  total: number;
  date: string;
}

type Settings = PlanSettings;
const STORE = PLAN_STORE;

const SKILLS: Record<Skill, { label: string; icon: string; how: string; to?: string }> = {
  speaking: { label: "Speaking", icon: "🎙️", how: "Say each new word and sentence aloud, shadow a text in Listen & repeat, do the lesson's speaking task.", to: "/listen" },
  listening: { label: "Listening", icon: "🎧", how: "The lesson's text and dictation, then French videos or podcasts at your level." },
  words: { label: "Words & grammar", icon: "🧩", how: "The topic's new words and grammar rule, then its quiz." },
  reading: { label: "Reading", icon: "📖", how: "The lesson's text, then short articles or stories at your level." },
  writing: { label: "Writing", icon: "📝", how: "The lesson's writing task; from B1, a short text every day." },
};

function DayMix({ level, perDay }: { level: Band["to"]; perDay: number }) {
  const mix = dayMix(level, perDay);
  const total = mix.reduce((n, m) => n + m.minutes, 0);
  return (
    <div className="plan-mix stack">
      <p style={{ margin: 0 }}>
        <strong>A balanced study day at this level</strong> <span className="small muted">(about {formatHours(perDay)})</span>
      </p>
      <div className="plan-mix-bar" aria-hidden="true">
        {mix.map((m) => (
          <span key={m.skill} className={`mix-${m.skill}`} style={{ width: `${(m.minutes / total) * 100}%` }} title={SKILLS[m.skill].label} />
        ))}
      </div>
      <ul className="plan-mix-list">
        {mix.map((m) => {
          const s = SKILLS[m.skill];
          return (
            <li key={m.skill}>
              <span className={`plan-mix-dot mix-${m.skill}`} aria-hidden="true" />
              <strong>{s.icon} {s.label}: {m.minutes} min</strong>
              <span className="small muted">{s.how}{s.to && <> <Link to={s.to}>Open</Link></>}</span>
            </li>
          );
        })}
      </ul>
      <p className="small muted" style={{ margin: 0 }}>
        Most beginners spend nearly all their time on grammar and leave speaking for later. Here speaking is a quarter of every day from the
        first lesson.
      </p>
    </div>
  );
}
const today = () => new Date().toISOString().slice(0, 10);
const DEFAULTS: Settings = { start: "A0", target: "B2", months: 12, days: 6, startDate: today(), split: null, hours: DEFAULT_HOURS };
const STAGE_NAMES: Record<Stage, string> = {
  A0: "Complete beginner",
  A1: "A1 (beginner)",
  A2: "A2 (elementary)",
  B1: "B1 (intermediate)",
  B2: "B2 (upper intermediate)",
  C1: "C1 (advanced)",
  C2: "C2 (mastery)",
};

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...(JSON.parse(raw) as T) } : fallback;
  } catch {
    return fallback;
  }
}
function store(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable
  }
}
const fmtDate = (d: Date) => d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
const monthsLabel = (m: number) => `${m} month${m === 1 ? "" : "s"}`;

export default function Plan() {
  const [s, setS] = useState<Settings>(() => load(STORE, DEFAULTS));
  const [passed, setPassed] = useState<Record<string, Passed>>(() => load(`${STORE}-passed`, {}));
  const [showHours, setShowHours] = useState(false);
  useEffect(() => store(STORE, s), [s]);
  useEffect(() => store(`${STORE}-passed`, passed), [passed]);

  const list = useMemo(() => makeBands(s.start, s.target, s.hours), [s.start, s.target, s.hours]);
  const split = s.split && s.split.length === list.length ? s.split : suggestMonths(list, s.months);
  const totalMonths = split.reduce((n, m) => n + m, 0);
  const totalHours = list.reduce((n, b) => n + b.hours, 0);
  const avg = hoursPerDay(totalHours, totalMonths, s.days);
  const overall = pace(avg);
  const begin = new Date(`${s.startDate}T12:00:00`);
  const finish = addMonths(begin, totalMonths);

  const set = (patch: Partial<Settings>) => setS((old) => ({ ...old, ...patch }));
  const targets = STAGES.filter((t) => STAGES.indexOf(t) > STAGES.indexOf(s.start) && STAGES.indexOf(t) >= 2);

  // Dates for each level.
  let cursor = begin;
  const rows = list.map((b, i) => {
    const from = cursor;
    const to = addMonths(begin, split.slice(0, i + 1).reduce((n, m) => n + m, 0));
    cursor = to;
    const perDay = hoursPerDay(b.hours, split[i], s.days);
    return { band: b, months: split[i], from, to, perDay, pace: pace(perDay) };
  });

  const [tab, setTab] = useState<Band["to"] | null>(null);
  const level = tab && list.some((b) => b.to === tab) ? tab : list[0]?.to;

  return (
    <div className="container">
      <h1>My study plan</h1>
      <p className="muted">
        “Can I go from zero to B2 in six months?” Choose your timeline and see exactly how many hours a day each level needs, what to study,
        and a quiz to prove you've understood each topic.
      </p>

      <section className="card stack">
        <h2>1. Your goal</h2>
        <div className="plan-goal">
          <label className="field">
            <span>I'm starting at</span>
            <select
              value={s.start}
              onChange={(e) => {
                const start = e.target.value as Stage;
                const target = STAGES.indexOf(s.target) > STAGES.indexOf(start) ? s.target : STAGES[Math.min(6, Math.max(4, STAGES.indexOf(start) + 1))];
                set({ start, target, split: null });
              }}
            >
              {STAGES.slice(0, 6).map((x) => (
                <option key={x} value={x}>{STAGE_NAMES[x]}</option>
              ))}
            </select>
          </label>
          <div className="field">
            <span>I want to reach</span>
            <div className="seg" role="radiogroup" aria-label="Target level">
              {targets.map((t) => (
                <button key={t} type="button" role="radio" aria-checked={s.target === t} className={s.target === t ? "on" : ""} onClick={() => set({ target: t, split: null })}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <span>Days a week I'll study</span>
            <div className="seg" role="radiogroup" aria-label="Study days per week">
              {[5, 6, 7].map((d) => (
                <button key={d} type="button" role="radio" aria-checked={s.days === d} className={s.days === d ? "on" : ""} onClick={() => set({ days: d })}>
                  {d}
                </button>
              ))}
            </div>
          </div>
          <label className="field">
            <span>Starting on</span>
            <input type="date" value={s.startDate} onChange={(e) => e.target.value && set({ startDate: e.target.value })} />
          </label>
        </div>
        <label className="field plan-months">
          <span>
            I have <strong>{monthsLabel(totalMonths)}</strong>
            {s.split && <> (your own split · <button type="button" className="link-btn" onClick={() => set({ split: null, months: Math.min(MAX_MONTHS, Math.max(MIN_MONTHS, Math.round(totalMonths))) })}>reset</button>)</>}
          </span>
          <input
            type="range"
            min={MIN_MONTHS}
            max={MAX_MONTHS}
            step={1}
            value={Math.min(MAX_MONTHS, Math.max(MIN_MONTHS, Math.round(totalMonths)))}
            onChange={(e) => set({ months: Number(e.target.value), split: null })}
            aria-label="Number of months"
          />
          <span className="plan-scale small muted"><span>{MIN_MONTHS} months</span><span>{MAX_MONTHS} months</span></span>
        </label>
      </section>

      <section className={`card stack plan-answer tone-${overall.tone}`}>
        <p className="plan-big">
          <strong>{formatHours(avg)}</strong> a day
        </p>
        <p>
          <span className={`plan-badge tone-${overall.tone}`}>{overall.label}</span> {overall.note}
        </p>
        <p className="muted">
          {STAGE_NAMES[s.start]} → {s.target}: about <strong>{totalHours} hours</strong> of study over {monthsLabel(totalMonths)}, {s.days} days a
          week. Finish around <strong>{fmtDate(finish)}</strong>.
        </p>
        <div className="plan-compare" aria-label="Same goal over other timelines">
          {[6, 9, 12, 18, 24].map((m) => {
            const h = hoursPerDay(totalHours, m, s.days);
            return (
              <button key={m} type="button" className={Math.round(totalMonths) === m && !s.split ? "on" : ""} onClick={() => set({ months: m, split: null })}>
                <strong>{m} months</strong>
                <span>{formatHours(h)}/day</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="card stack">
        <h2>2. Month by month</h2>
        <p className="small muted">Higher levels take more hours, so they get more months. Use − and + to change the split.</p>
        <div className="table-wrap">
          <table className="plan-table">
            <thead>
              <tr>
                <th>Level</th>
                <th>Hours</th>
                <th>Months</th>
                <th>Dates</th>
                <th>Per day</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.band.to}>
                  <td><strong>{r.band.from} → {r.band.to}</strong></td>
                  <td>
                    {showHours ? (
                      <input
                        type="number"
                        min={20}
                        max={1000}
                        step={10}
                        value={r.band.hours}
                        aria-label={`Hours for ${r.band.to}`}
                        onChange={(e) => set({ hours: { ...s.hours, [r.band.to]: Math.max(20, Math.min(1000, Number(e.target.value) || 20)) } })}
                      />
                    ) : (
                      `${r.band.hours} h`
                    )}
                  </td>
                  <td>
                    <span className="stepper">
                      <button type="button" aria-label={`Fewer months for ${r.band.to}`} disabled={r.months <= 0.5} onClick={() => set({ split: split.map((m, k) => (k === i ? Math.max(0.5, m - 0.5) : m)) })}>−</button>
                      <span>{r.months}</span>
                      <button type="button" aria-label={`More months for ${r.band.to}`} onClick={() => set({ split: split.map((m, k) => (k === i ? m + 0.5 : m)) })}>+</button>
                    </span>
                  </td>
                  <td className="small">{fmtDate(r.from)} – {fmtDate(r.to)}</td>
                  <td>
                    <strong>{formatHours(r.perDay)}</strong>
                    <span className={`plan-badge small tone-${r.pace.tone}`}>{r.pace.label}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="row small">
          <label className="checkbox">
            <input type="checkbox" checked={showHours} onChange={(e) => setShowHours(e.target.checked)} /> Change the hours each level needs
          </label>
          {showHours && <button type="button" className="link-btn" onClick={() => set({ hours: DEFAULT_HOURS })}>Use the standard hours</button>}
        </div>
        <p className="small muted">
          The hours are estimates of total study time (lessons plus practice) to pass each level, in line with commonly published figures for
          French. Fast learners and people who already speak a Romance language often need less; change them if your experience differs.
        </p>
      </section>

      {level && (
        <section className="card stack">
          <h2>3. What to study, and how long each topic takes</h2>
          <div className="row" role="tablist">
            {list.map((b) => (
              <button key={b.to} type="button" role="tab" aria-selected={b.to === level} className={b.to === level ? "btn" : "btn btn-secondary"} onClick={() => setTab(b.to)}>
                {b.from} → {b.to}
                <span className="plan-tab-count">{Object.keys(passed).filter((k) => k.startsWith(`${b.to}-`)).length}/12</span>
              </button>
            ))}
          </div>
          <LevelSyllabus
            band={list.find((b) => b.to === level)!}
            months={rows.find((r) => r.band.to === level)!.months}
            days={s.days}
            passed={passed}
            onPassed={(key, p) => setPassed((old) => (old[key] && old[key].score >= p.score ? old : { ...old, [key]: p }))}
          />
        </section>
      )}
    </div>
  );
}

function LevelSyllabus({
  band,
  months,
  days,
  passed,
  onPassed,
}: {
  band: Band;
  months: number;
  days: number;
  passed: Record<string, Passed>;
  onPassed: (key: string, p: Passed) => void;
}) {
  const syllabus = useApi<Syllabus>("/plan/syllabus");
  const [open, setOpen] = useState<number | null>(null);
  const topics = syllabus.data?.levels[band.to] ?? [];
  const { perLesson, practice } = lessonHours(band.hours);
  const weeks = months * WEEKS_PER_MONTH;
  const done = topics.filter((t) => passed[`${band.to}-${t.seq}`]).length;
  const perWeek = 12 / weeks;

  return (
    <div className="stack">
      <div className="plan-level-head">
        <div>
          <strong>{band.hours} hours</strong> over {monthsLabel(months)}: {formatHours(hoursPerDay(band.hours, months, days))} a day.
          <br />
          <span className="small muted">
            12 topics × {formatHours(perLesson)} = {formatHours(perLesson * 12)} of lessons, plus {formatHours(practice)} of practice. That's
            about {perWeek >= 1 ? `${Math.round(perWeek * 10) / 10} topics a week` : `one topic every ${Math.round((1 / perWeek) * 10) / 10} weeks`}.
          </span>
        </div>
        <div className="plan-progress" aria-label={`${done} of 12 topics passed`}>
          <div style={{ width: `${(done / 12) * 100}%` }} />
          <span className="small">{done} of 12 topics passed</span>
        </div>
      </div>

      <DayMix level={band.to} perDay={hoursPerDay(band.hours, months, days)} />

      {syllabus.error && <Alert kind="error">{errorMessage(syllabus.error)}</Alert>}
      {!syllabus.data && !syllabus.error && <p className="muted">Loading the topics…</p>}

      <ol className="plan-topics">
        {topics.map((t) => {
          const key = `${band.to}-${t.seq}`;
          const p = passed[key];
          return (
            <li key={key} className={p ? "done" : ""}>
              <div className="plan-topic">
                <span className="plan-num">{p ? "✓" : t.seq}</span>
                <div className="plan-topic-body">
                  <strong>{t.theme}</strong>
                  <span className="small">Grammar: {t.grammar}</span>
                  <span className="small muted">
                    {t.vocabulary} words: {t.words.join(", ")}… · reading · exercises · speaking · writing
                  </span>
                </div>
                <span className="plan-hours">{formatHours(perLesson)}</span>
              </div>
              <div className="row small">
                {t.lesson_id && <Link className="btn btn-secondary" to={`/lesson/${t.lesson_id}`}>Study the lesson</Link>}
                <button type="button" className="btn" onClick={() => setOpen(open === t.seq ? null : t.seq)}>
                  {open === t.seq ? "Close the quiz" : p ? `Quiz passed ${p.score}/${p.total} · retake` : "Take the quiz"}
                </button>
              </div>
              {open === t.seq && <TopicQuiz level={band.to} seq={t.seq} onPassed={(res) => onPassed(key, res)} />}
            </li>
          );
        })}
        {topics.length > 0 && (
          <li className="plan-practice">
            <div className="plan-topic">
              <span className="plan-num">+</span>
              <div className="plan-topic-body">
                <strong>Practice across the four skills</strong>
                <span className="small muted">
                  Listening and repeating with native voices, reading articles, writing and speaking practice, reviewing your mistakes, and the{" "}
                  <Link to="/exam">TCF Canada practice exam</Link> near the end of each level.
                </span>
              </div>
              <span className="plan-hours">{formatHours(practice)}</span>
            </div>
            <div className="row small">
              <Link className="btn btn-secondary" to="/listen">Listen &amp; repeat</Link>
              <Link className="btn btn-secondary" to="/review">Review</Link>
            </div>
          </li>
        )}
      </ol>
    </div>
  );
}

function TopicQuiz({ level, seq, onPassed }: { level: string; seq: number; onPassed: (p: Passed) => void }) {
  const [attempt, setAttempt] = useState(0);
  const quiz = useApi<{ questions: QuizQuestion[] }>(`/plan/quiz/${level}/${seq}?a=${attempt}`);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const questions = quiz.data?.questions ?? [];
  const need = Math.ceil(questions.length * PASS_MARK);

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const r = await api<QuizResult>(`/plan/quiz/${level}/${seq}`, { body: { answers } });
      setResult(r);
      if (r.score >= Math.ceil(r.total * PASS_MARK)) onPassed({ score: r.score, total: r.total, date: new Date().toISOString().slice(0, 10) });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (quiz.error) return <Alert kind="error">{errorMessage(quiz.error)}</Alert>;
  if (!quiz.data) return <p className="muted">Loading the quiz…</p>;
  const verdict = result && result.results;
  const passedNow = result ? result.score >= Math.ceil(result.total * PASS_MARK) : false;

  return (
    <div className="plan-quiz stack">
      <p className="small muted">{questions.length} questions · pass mark {need}/{questions.length} (80%), the same as the course's level test.</p>
      {questions.map((q, i) => {
        const r = verdict?.find((x) => x.id === q.id);
        return (
          <div key={q.id} className={`plan-q${r ? (r.correct ? " ok" : " wrong") : ""}`}>
            <p><strong>{i + 1}.</strong> {q.prompt}</p>
            {q.type === "mcq" && (
              <div className="exam-options">
                {q.options.map((o) => (
                  <label key={o} className={answers[q.id] === o ? "exam-option picked" : "exam-option"}>
                    <input type="radio" name={q.id} disabled={!!result} checked={answers[q.id] === o} onChange={() => setAnswers({ ...answers, [q.id]: o })} />
                    <span>{o}</span>
                  </label>
                ))}
              </div>
            )}
            {q.type === "fill_blank" && (
              <input
                type="text"
                lang="fr"
                className="plan-input"
                disabled={!!result}
                value={answers[q.id] ?? ""}
                onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                placeholder="Type the missing word"
                aria-label={`Answer to question ${i + 1}`}
              />
            )}
            {q.type === "reorder" && <Reorder words={q.options} disabled={!!result} value={answers[q.id] ?? ""} onChange={(v) => setAnswers({ ...answers, [q.id]: v })} />}
            {r && (
              <p className="small">
                {r.correct ? "✓ Correct." : <>✗ Answer: <strong>{r.answer}</strong>.</>}
                {r.accentWarning && " Watch the accents."} {r.explanation}
              </p>
            )}
          </div>
        );
      })}
      {error && <Alert kind="error">{error}</Alert>}
      {!result ? (
        <button type="button" className="btn" onClick={submit} disabled={busy}>{busy ? "Marking…" : "Check my answers"}</button>
      ) : (
        <div className="stack">
          <Alert kind={passedNow ? "success" : "warn"}>
            {result.score}/{result.total}.{" "}
            {passedNow ? "Passed: you've got this topic. Move on to the next one." : `You need ${Math.ceil(result.total * PASS_MARK)} to pass. Study the lesson again, then retake the quiz.`}
          </Alert>
          <button type="button" className="btn btn-secondary" onClick={() => { setAnswers({}); setResult(null); setAttempt(attempt + 1); }}>Retake the quiz</button>
        </div>
      )}
    </div>
  );
}

function Reorder({ words, value, onChange, disabled }: { words: string[]; value: string; onChange: (v: string) => void; disabled: boolean }) {
  const chosen = value ? value.split(" ") : [];
  // Which of the given words are still unused (words can repeat).
  const left = [...words];
  for (const w of chosen) {
    const i = left.indexOf(w);
    if (i >= 0) left.splice(i, 1);
  }
  return (
    <div className="stack">
      <p className="plan-built">{chosen.length ? chosen.join(" ") : <span className="muted small">Tap the words in order.</span>}</p>
      <div className="row">
        {left.map((w, i) => (
          <button key={`${w}-${i}`} type="button" className="chip" disabled={disabled} onClick={() => onChange([...chosen, w].join(" "))}>{w}</button>
        ))}
        {chosen.length > 0 && !disabled && <button type="button" className="link-btn small" onClick={() => onChange(chosen.slice(0, -1).join(" "))}>Undo</button>}
      </div>
    </div>
  );
}

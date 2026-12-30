import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Alert, BarChart, ProgressBar, Spinner } from "../components/ui.tsx";
import { PracticeCalendar } from "../components/Calendar.tsx";
import { api, errorMessage, useApi } from "../lib/api.ts";
import { useSession } from "../lib/session.tsx";
import { track } from "../lib/analytics.ts";
import type { Dashboard as DashboardData } from "../lib/types.ts";
import { LEVEL_INFO, LEVELS } from "../../shared/levels.ts";
import { dayMix, formatHours, PLAN_STORE, rowFor, schedule, type PlanSettings } from "../../shared/plan.ts";
import { achievements, newlyEarned, weekCompare } from "../../shared/achievements.ts";
import { PASS_MARK } from "../../shared/progression.ts";

const SKILL_LABEL: Record<string, string> = {
  vocabulary: "Vocabulary",
  grammar: "Grammar",
  reading: "Reading",
  listening: "Listening",
  speaking: "Speaking",
  writing: "Writing",
};

function StreakBanner({ streak }: { streak: DashboardData["streak"] }) {
  const { current, risk, practised_today } = streak;
  if (practised_today) {
    return <div className="streak-banner safe">✅ You've practised today, so your streak is safe. À demain !</div>;
  }
  if (risk === "last-chance") {
    return (
      <div className="streak-banner danger" role="alert">
        ⚠️ You've missed {streak.missed_days} days in a row. <strong>Practise today to keep your {current}-day streak.</strong> Tomorrow it goes back to 0.
      </div>
    );
  }
  if (risk === "practise-today" && current > 0) {
    return (
      <div className="streak-banner warn">
        ⏰ <strong>Practise today to keep your {current}-day streak.</strong>{" "}
        {streak.missed_days > 0 ? `You missed ${streak.missed_days} day. Miss 3 in a row and it starts again from 0.` : "One lesson is enough."}
      </div>
    );
  }
  if (risk === "lost") {
    return <div className="streak-banner warn">Your streak ended after 3 days without practice. Do one lesson today to start a new one.</div>;
  }
  return null;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable
  }
}

/** The learner's study plan for their current level, if they have made one. */
function usePlan(level: string) {
  const s = readJson<PlanSettings | null>(PLAN_STORE, null);
  if (!s) return null;
  try {
    const rows = schedule(s);
    const row = rows.find((r) => r.band.to === level) ?? rowFor(rows, new Date());
    if (!row) return null;
    return { row, days: s.days, finish: rows[rows.length - 1].to, target: s.target };
  } catch {
    return null;
  }
}

interface Step {
  id: string;
  title: string;
  detail: string;
  to: string;
  action: string;
  done: boolean;
  manual?: boolean;
}

function TodayPath({ data }: { data: DashboardData }) {
  const t = data.today;
  const plan = usePlan(data.level);
  const key = `parlons-today-${data.today_date}`;
  const [ticked, setTicked] = useState<Record<string, boolean>>(() => readJson(key, {}));
  const tick = (id: string, v: boolean) => {
    const next = { ...ticked, [id]: v };
    setTicked(next);
    writeJson(key, next);
  };

  const mix = plan ? dayMix(plan.row.band.to, plan.row.perDay) : null;
  const speakMin = mix?.find((m) => m.skill === "speaking")?.minutes ?? 10;

  const steps: Step[] = [];
  if (!plan) {
    steps.push({
      id: "plan",
      title: "Set your study plan",
      detail: "Two minutes. Choose how many months you have and it tells you how long to study each day.",
      to: "/plan",
      action: "Make my plan",
      done: false,
    });
  }
  if (t) {
    steps.push({
      id: "lesson",
      title: t.completed ? `Lesson ${t.position} done` : `Lesson ${t.position}: ${t.theme}`,
      detail: t.completed
        ? `You scored ${t.score ?? 0}%. Tomorrow's lesson will be waiting.`
        : `New words, the grammar (${t.grammar_topic}), listening and speaking. About 20 to 30 minutes.`,
      to: "/lesson/today",
      action: t.started ? "Continue lesson" : "Start lesson",
      done: t.completed,
    });
  }
  steps.push({
    id: "speak",
    title: `Speak for ${speakMin} minutes`,
    detail: "Pick a short text in Listen & repeat, hear each sentence and say it back. Speaking every day is what gets you talking.",
    to: "/listen",
    action: "Open Listen & repeat",
    done: Boolean(ticked.speak),
    manual: true,
  });
  steps.push({
    id: "review",
    title: "Go over your mistakes",
    detail: "Five minutes on the answers you got wrong, so they don't come back.",
    to: "/review",
    action: "Review",
    done: Boolean(ticked.review),
    manual: true,
  });

  const current = steps.findIndex((s) => !s.done);
  const allDone = current === -1;

  return (
    <section className="card hero-card" aria-labelledby="path-h">
      <div className="row spread">
        <h2 id="path-h" style={{ margin: 0 }}>{allDone ? "Done for today" : "Today"}</h2>
        {plan ? (
          <span className="small muted">
            Plan: {formatHours(plan.row.perDay)} a day, {plan.days} days a week, {plan.target} by{" "}
            {plan.finish.toLocaleDateString(undefined, { month: "short", year: "numeric" })} · <Link to="/plan">change</Link>
          </span>
        ) : (
          <span className="small muted">{steps.filter((s) => s.done).length} of {steps.length} done</span>
        )}
      </div>
      {data.lessons_completed === 0 && data.practice_days.length === 0 && (
        <p className="welcome-note">
          Welcome. This page is your daily routine: work down the list, one step at a time. Each lesson has you speaking from the first word,
          so you won't only be studying grammar. Come back tomorrow and the list starts again.
        </p>
      )}
      {allDone && (
        <p style={{ marginBottom: 0 }}>
          That's everything for today. Bien joué ! If you still have time, try a part of the <Link to="/exam">TCF practice exam</Link> or a quiz in
          your <Link to="/plan">study plan</Link>.
        </p>
      )}
      <ol className="path">
        {steps.map((s, i) => (
          <li key={s.id} className={s.done ? "done" : i === current ? "current" : ""}>
            <span className="path-num" aria-hidden="true">{s.done ? "✓" : i + 1}</span>
            <div className="path-body">
              <strong>{s.title}</strong>
              {(i === current || !s.done) && <p className="small muted" style={{ margin: "2px 0 8px" }}>{s.detail}</p>}
              <div className="row" style={{ gap: 10 }}>
                {!s.done && (
                  <Link className={`btn ${i === current ? "" : "btn-secondary"}`} to={s.to}>
                    {s.action}
                  </Link>
                )}
                {s.manual && (
                  <label className="checkbox small" style={{ margin: 0 }}>
                    <input type="checkbox" checked={s.done} onChange={(e) => tick(s.id, e.target.checked)} /> Done
                  </label>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

const SEEN_KEY = "parlons-badges-seen";

function Report({ data }: { data: DashboardData }) {
  const passedQuizzes = Object.keys(readJson<Record<string, unknown>>(`${PLAN_STORE}-passed`, {})).length;
  const examDone = Object.keys(readJson<Record<string, unknown>>("parlons-tcf-v1", {})).length;
  const speaking = data.skills.find((s) => s.skill === "speaking")?.attempts ?? 0;
  const levelsPassed = LEVELS.indexOf(data.level) + (data.level_status.passed ? 1 : 0);
  const list = achievements({
    longestStreak: data.streak.longest,
    lessonsCompleted: data.lessons_completed,
    daysPractised: data.practice_days.length,
    levelsPassed,
    speakingAnswers: speaking,
    topicQuizzesPassed: passedQuizzes,
    examSectionsDone: examDone,
  });
  const [seen] = useState<string[]>(() => readJson(SEEN_KEY, []));
  const fresh = newlyEarned(list, seen);
  const earnedIds = list.filter((a) => a.earned).map((a) => a.id).join(",");
  useEffect(() => {
    if (earnedIds) writeJson(SEEN_KEY, earnedIds.split(","));
  }, [earnedIds]);

  const earned = list.filter((a) => a.earned);
  const upNext = list.filter((a) => !a.earned).sort((a, b) => b.progress - a.progress).slice(0, 3);
  const week = weekCompare(data.practice_days, data.today_date);
  const trend =
    week.thisWeek > week.lastWeek ? `up from ${week.lastWeek} last week` : week.thisWeek < week.lastWeek ? `${week.lastWeek} last week` : "same as last week";

  return (
    <section className="card" aria-labelledby="report-h">
      <h2 id="report-h">Your progress</h2>
      {fresh.length > 0 && (
        <div className="new-badges" role="status">
          {fresh.map((a) => (
            <p key={a.id} style={{ margin: 0 }}>
              <span aria-hidden="true">{a.icon}</span> <strong>New: {a.title}.</strong> {a.detail}
            </p>
          ))}
        </div>
      )}
      <div className="report-stats">
        <div>
          <div className="stat">{week.thisWeek}<span className="small muted"> / 7</span></div>
          <p className="small muted">days practised this week ({trend})</p>
        </div>
        <div>
          <div className="stat">{data.lessons_completed}</div>
          <p className="small muted">lessons finished</p>
        </div>
        <div>
          <div className="stat">{data.streak.longest}</div>
          <p className="small muted">longest streak (days)</p>
        </div>
        <div>
          <div className="stat">{speaking}</div>
          <p className="small muted">speaking answers</p>
        </div>
      </div>

      <h3 className="small" style={{ margin: "16px 0 8px" }}>Achievements · {earned.length} of {list.length}</h3>
      {earned.length === 0 ? (
        <p className="small muted" style={{ marginTop: 0 }}>Finish your first lesson to earn your first one.</p>
      ) : (
        <ul className="badges">
          {earned.map((a) => (
            <li key={a.id} className={fresh.some((f) => f.id === a.id) ? "fresh" : ""} title={a.detail}>
              <span aria-hidden="true">{a.icon}</span> {a.title}
            </li>
          ))}
        </ul>
      )}
      {upNext.length > 0 && (
        <>
          <h3 className="small" style={{ margin: "14px 0 8px" }}>Closest next</h3>
          <ul className="up-next">
            {upNext.map((a) => (
              <li key={a.id}>
                <span aria-hidden="true">{a.icon}</span>
                <div>
                  <span className="small"><strong>{a.title}</strong> · {a.next}</span>
                  <ProgressBar value={Math.round(a.progress * 100)} max={100} label={`${a.title}: ${Math.round(a.progress * 100)}%`} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="small muted" style={{ marginBottom: 0 }}>
        A summary of your week also arrives by email on Sundays. You can turn it off in <Link to="/settings">settings</Link>.
      </p>
    </section>
  );
}

export default function Dashboard() {
  const { me, refresh } = useSession();
  const { data, error, reload } = useApi<DashboardData>("/dashboard");
  const [advancing, setAdvancing] = useState(false);
  const [advanceError, setAdvanceError] = useState("");

  if (error) return <div className="container"><Alert kind="error">{error}</Alert></div>;
  if (!data) return <Spinner />;

  const ls = data.level_status;

  async function advance() {
    setAdvancing(true);
    setAdvanceError("");
    try {
      const r = await api<{ level: string }>("/level/advance", { body: {} });
      track("level_overridden", { from: data!.level, to: r.level, source: "progress" });
      await refresh();
      reload();
    } catch (e) {
      setAdvanceError(errorMessage(e));
    } finally {
      setAdvancing(false);
    }
  }

  return (
    <div className="container stack">
      <div>
        <h1 style={{ marginBottom: 4 }}>
          Bonjour{me?.profile.name ? ` ${me.profile.name}` : ""} !
        </h1>
        <p className="welcome-streak" style={{ margin: "0 0 12px" }}>
          {data.streak.current > 0 ? (
            <>
              You have a <strong className="fire">🔥 {data.streak.current}-day streak</strong>
              {data.streak.longest > data.streak.current ? ` · best ${data.streak.longest}` : ""}
            </>
          ) : (
            <>Do one lesson today to start a streak.</>
          )}
        </p>
        <StreakBanner streak={data.streak} />
      </div>

      <TodayPath data={data} />

      <Report data={data} />

      {/* Level progress and the 80% gate */}
      <section className="card" aria-labelledby="level-h">
        <div className="row spread">
          <h2 id="level-h" style={{ margin: 0 }}>
            Level {data.level} <span className="muted" style={{ fontWeight: 400, fontSize: "1rem" }}>· {LEVEL_INFO[data.level].name}</span>
          </h2>
          <span className={`badge ${ls.average !== null && ls.average >= PASS_MARK ? "badge-good" : "badge-accent"}`}>
            Average {ls.average === null ? "—" : `${ls.average}%`} · goal {PASS_MARK}%
          </span>
        </div>
        <div style={{ margin: "12px 0 6px" }}>
          <ProgressBar value={ls.completed} max={Math.max(ls.total, 1)} label={`${ls.completed} of ${ls.total} lessons completed`} />
        </div>
        <p className="small muted" style={{ marginTop: 0 }}>
          {ls.completed} of {ls.total} lessons completed.{" "}
          {ls.next_level && `Finish all of them with an average of ${PASS_MARK}% or more to move up to ${ls.next_level}.`}
        </p>

        {ls.passed && ls.next_level && (
          <div className="level-up">
            <p style={{ margin: 0 }}>
              <strong>🎉 Félicitations ! You passed {data.level}.</strong> You can move up to {ls.next_level} ({LEVEL_INFO[ls.next_level].name}).
            </p>
            <button className="btn" onClick={advance} disabled={advancing}>
              {advancing ? "Moving up…" : `Move up to ${ls.next_level} →`}
            </button>
          </div>
        )}
        {ls.passed && !ls.next_level && <Alert kind="success">🏆 You've completed the highest level. Magnifique !</Alert>}
        {ls.allDone && !ls.passed && (
          <Alert kind="warn">
            You've finished every lesson, but your average is {ls.average}%. Improve these lessons to reach {PASS_MARK}%:{" "}
            {ls.toImprove.slice(0, 4).map((l, i) => (
              <span key={l.seq}>
                {i > 0 && ", "}
                Lesson {l.seq} ({l.score}%)
              </span>
            ))}
            . <Link to="/lessons">Open your lessons</Link>
          </Alert>
        )}
        {!ls.allDone && ls.toImprove.length > 0 && (
          <p className="small" style={{ margin: 0 }}>
            Below {PASS_MARK}% so far: {ls.toImprove.slice(0, 3).map((l) => `Lesson ${l.seq} (${l.score}%)`).join(", ")} —{" "}
            <Link to="/lessons">retry them</Link> any time.
          </p>
        )}
        <Alert kind="error">{advanceError}</Alert>
      </section>

      <section className="card" aria-labelledby="cal-h">
        <h2 id="cal-h">Practice calendar</h2>
        <PracticeCalendar days={data.practice_days} today={data.today_date} />
        <p className="small muted" style={{ marginBottom: 0 }}>
          Streak rule: practise every day. Missing 1–2 days keeps your streak; missing 3 days in a row resets it to 0.
        </p>
      </section>

      <section className="card" aria-labelledby="skills-h">
        <h2 id="skills-h">Your skills</h2>
        {data.skills.every((s) => s.attempts === 0) ? (
          <p className="muted">Finish a lesson and your skill breakdown will appear here.</p>
        ) : (
          <BarChart
            title="Accuracy by skill (percent correct)"
            max={100}
            format={(v) => `${v}%`}
            rows={data.skills.map((s) => ({ label: SKILL_LABEL[s.skill] ?? s.skill, value: s.accuracy, detail: `${s.attempts} answers` }))}
          />
        )}
      </section>
    </div>
  );
}

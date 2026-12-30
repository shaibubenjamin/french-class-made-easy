// Achievements: milestones a learner can see on the Today page.
// Pure function of numbers the app already has, so it is easy to test.

export interface ActivityStats {
  longestStreak: number;
  lessonsCompleted: number;
  daysPractised: number;
  /** Levels finished at 80% or more (A1 passed = 1, A2 passed = 2, ...). */
  levelsPassed: number;
  speakingAnswers: number;
  topicQuizzesPassed: number;
  examSectionsDone: number;
}

export interface Achievement {
  id: string;
  icon: string;
  title: string;
  detail: string;
  earned: boolean;
  /** How far along, 0 to 1, for ones not yet earned. */
  progress: number;
  /** What is still needed, in plain words. */
  next: string;
}

interface Rule {
  id: string;
  icon: string;
  title: string;
  detail: string;
  stat: keyof ActivityStats;
  goal: number;
  unit: [string, string];
}

const RULES: Rule[] = [
  { id: "first-lesson", icon: "🌱", title: "First lesson", detail: "You finished your first lesson.", stat: "lessonsCompleted", goal: 1, unit: ["lesson", "lessons"] },
  { id: "first-words", icon: "🗣️", title: "First words out loud", detail: "You answered a speaking task.", stat: "speakingAnswers", goal: 1, unit: ["speaking answer", "speaking answers"] },
  { id: "streak-3", icon: "🔥", title: "Three days running", detail: "A 3-day streak.", stat: "longestStreak", goal: 3, unit: ["day in a row", "days in a row"] },
  { id: "streak-7", icon: "📆", title: "A full week", detail: "A 7-day streak.", stat: "longestStreak", goal: 7, unit: ["day in a row", "days in a row"] },
  { id: "lessons-6", icon: "📘", title: "Half a level", detail: "Six lessons done.", stat: "lessonsCompleted", goal: 6, unit: ["lesson", "lessons"] },
  { id: "quiz-1", icon: "✅", title: "First topic quiz", detail: "You passed a topic quiz in your study plan.", stat: "topicQuizzesPassed", goal: 1, unit: ["quiz", "quizzes"] },
  { id: "speaker-20", icon: "🎤", title: "Regular speaker", detail: "20 speaking answers.", stat: "speakingAnswers", goal: 20, unit: ["speaking answer", "speaking answers"] },
  { id: "level-1", icon: "🏅", title: "First level passed", detail: "You passed a whole level at 80% or more.", stat: "levelsPassed", goal: 1, unit: ["level", "levels"] },
  { id: "streak-30", icon: "🌟", title: "A month of French", detail: "A 30-day streak.", stat: "longestStreak", goal: 30, unit: ["day in a row", "days in a row"] },
  { id: "days-50", icon: "🗓️", title: "50 study days", detail: "You've practised on 50 different days.", stat: "daysPractised", goal: 50, unit: ["day", "days"] },
  { id: "exam-4", icon: "🎯", title: "Mock exam done", detail: "You finished all four parts of the TCF practice exam.", stat: "examSectionsDone", goal: 4, unit: ["part", "parts"] },
  { id: "lessons-36", icon: "📚", title: "36 lessons", detail: "Three levels' worth of lessons.", stat: "lessonsCompleted", goal: 36, unit: ["lesson", "lessons"] },
  { id: "level-4", icon: "🏆", title: "B2 reached", detail: "You passed A1 to B1 and reached B2.", stat: "levelsPassed", goal: 3, unit: ["level", "levels"] },
];

export function achievements(s: ActivityStats): Achievement[] {
  return RULES.map((r) => {
    const have = Math.max(0, s[r.stat] || 0);
    const left = Math.max(0, r.goal - have);
    return {
      id: r.id,
      icon: r.icon,
      title: r.title,
      detail: r.detail,
      earned: left === 0,
      progress: Math.min(1, have / r.goal),
      next: left === 0 ? "" : `${left} more ${left === 1 ? r.unit[0] : r.unit[1]}`,
    };
  });
}

/** Ids earned now that were not in `seen`. */
export function newlyEarned(list: Achievement[], seen: string[]): Achievement[] {
  const s = new Set(seen);
  return list.filter((a) => a.earned && !s.has(a.id));
}

/** Days practised in the 7 days ending `today` and the 7 before (YYYY-MM-DD strings). */
export function weekCompare(days: string[], today: string): { thisWeek: number; lastWeek: number } {
  const t = Date.parse(`${today}T00:00:00Z`);
  let thisWeek = 0;
  let lastWeek = 0;
  for (const d of days) {
    const ago = Math.round((t - Date.parse(`${d}T00:00:00Z`)) / 86_400_000);
    if (ago >= 0 && ago < 7) thisWeek++;
    else if (ago >= 7 && ago < 14) lastWeek++;
  }
  return { thisWeek, lastWeek };
}

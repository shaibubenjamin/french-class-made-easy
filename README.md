# Parlons — French from A1 to C2

A private French course. Learners take an adaptive placement quiz (or pick a level), then work through a **built-in course of 72 lessons** (12 per CEFR level). Each lesson has vocabulary, one grammar point, a reading text with questions, five exercises and a writing task. There's no AI and no AI key to manage: closed exercises are marked automatically, and translations and writing are checked against model answers.

**Stack:** React + Vite SPA · Netlify Functions · Supabase (Auth + Postgres with Row-Level Security) · Resend for optional reminder emails · PostHog for optional analytics.

Live site: https://french-class-made-easy.netlify.app

## Project layout

```
data/curriculum/         The course: a1.ts … c2.ts (12 lessons each) + build.ts helpers
data/question-bank.ts    126 placement questions
src/                     React app (pages/, components/, lib/)
shared/                  Code shared by the browser and functions (levels, lesson schema + validation)
netlify/functions/       One file per endpoint / job (each declares its own /api/* path)
netlify/lib/             Server helpers: auth, lessons, grading, placement, streaks, email scheduler
supabase/migrations/     0001 schema · 0002 RLS + metrics · 0003 quiz questions · 0004–0005 course (generated)
tests/                   Vitest: logic, placement, and validation of every lesson
```

## How the course works

- **Next lesson:** the learner's first unfinished lesson at their level. Once the whole level is done, the least recently completed lesson comes back for review.
- **All lessons:** any lesson can be opened at any time from this page.
- **Marking:**
  - Multiple choice, fill-in-the-blank and word order are marked automatically. Accents and apostrophes are handled sensibly.
  - Translations that don't match the model answer exactly show it to the learner, who marks their own answer right or wrong.
  - Writing shows a model text and a checklist.
- **Review:** mistakes feed the **Review** page. Streak rules are under "Progress rules" below.

### Listening & speaking (free, no AI)
- **Listening:** every word, example and text can be played with the browser's built-in French voice (normal or slow). Each lesson also has two dictations and YouTube search links for its grammar point and theme.
- **Speaking:**
  - **Read aloud:** the browser's speech recognition transcribes what you say. Your score is the share of the sentence's words it recognised, with missed words highlighted.
  - **"Parlez-nous de…":** an open question. The transcript is checked for the lesson's target expressions, and you listen back and self-check against a short checklist.
  - Recordings stay on your device; only the transcript and score are saved.
  - Automatic transcription works in Chrome, Edge and Android. Safari support varies; recording and self-check work everywhere.

### Listen & repeat
A separate page (**Listen & repeat** in the menu) for pronunciation practice with any text:
- Paste French, or paste English and translate it in the browser (a free model that downloads once, about 100 MB).
- Each sentence plays a chosen number of times with a pause long enough to repeat it aloud. You can loop the whole text.
- **Microsoft Edge voices:** opened in Edge, the page lists Edge's natural French voices (Denise, Henri, Vivienne and others; play only).
- **Jessica** (France) is an open-source Piper voice that runs in the browser: no account or key. It downloads once (about 77 MB) and is kept in the browser's cache, so it works offline afterwards. See `src/lib/piper.ts`.
- **Microsoft neural voices** (Denise and Henri from France; Sylvie, Antoine and Jean from Canada) appear as well when the Azure settings below are on.
- In other browsers, the device's own French voices are listed instead of Edge's (play only).
- **Download MP3:** the whole drill, with repeats and pauses, as one file to play on repeat on a phone. Works with Jessica and the Azure voices.
- **Check my pronunciation:** record one sentence. With the Microsoft settings on, it gets overall, accuracy, fluency and completeness scores and a colour for each word. Without them, the browser's speech recognition gives a quick word check.

**Microsoft voices:** create a free Azure *Speech service* resource (pricing tier F0), then set `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION` on Netlify. The key stays on the server: the page calls `/api/voice/speak` and `/api/voice/score`, which only signed-in users can use. Recordings sent for scoring are not stored.

### Today, Practice and achievements

- The menu has four places: **Today**, **Plan**, **Lessons** and **Practice**, plus a gear for settings.
- **Today** is a numbered list for the day: set a plan (first visit only), the next lesson, speaking time in Listen & repeat (minutes from the plan), and review. Speaking and review are ticked off by the learner and reset each day.
- **Your progress** on Today shows days practised this week against last week, lessons, longest streak, speaking answers and 13 achievements (`shared/achievements.ts`). New ones are flagged once. The Sunday email opens with a short line about the week.
- **Practice** groups Sounds of French, Listen & repeat, Review and the TCF exam, each with when to use it.
- **Sounds of French** (`/sounds`) covers u/ou, nasal vowels, é/è, the r, silent endings, liaison and rhythm, with listen and say-it buttons.
- Lessons go Words, Grammar, Listen, **Speak**, Practice, Write, so speaking comes before the written exercises. Every word and example has a 🎙️ button, and nouns show m./f. from their article.
- One voice speed (0.5×, 0.75×, 1×, 1.5×, 2×) applies across lessons, Listen & repeat and the exam model answers. Exam listening stays at 1×, as in the real test.
- The study plan shows a balanced day per level, with speaking at a quarter of every day from A1.

### Study plan
A page (**Study plan** in the menu) that answers “how many hours a day do I need?”. Choose a starting level, a target (B2, C1 or C2), a timeline of 5–24 months and study days per week. The months are split across the levels in proportion to the hours each needs (A1 100, A2 100, B1 200, B2 250, C1 300, C2 300; adjustable), and each level shows its hours per day, dates and pace. Each level lists its 12 topics (the course lessons) with hours per topic (60% of the level's hours; the rest is practice) and an 8-question quiz per topic, marked on the server (`/api/plan/quiz/:level/:seq`, pass mark 80%). Settings and passed quizzes are kept in the browser. Logic in `shared/plan.ts`.

### TCF Canada practice exam
A separate page (**TCF Canada exam** in the menu) with a practice exam in the TCF Canada format: listening (39 questions, 35 min, each recording heard once), reading (39 questions, 60 min), writing (3 tasks, 60 min, 60–120 / 120–150 / 120–180 words) and speaking (3 tasks, 12 min, recorded in the browser). A quick version uses every third question and a third of the time.
- The questions are original (`data/tcf/mock1.ts`), ordered from A1 to C2 like the real test. Listening recordings are read by Edge's natural voices when available, otherwise the device's French voice or Jessica.
- Listening and reading are scored out of 699, weighting harder questions more (an estimate, not the official formula). Writing and speaking are self-marked out of 20 with a checklist after seeing a model answer.
- Scores are converted to NCLC with IRCC's TCF Canada table (`shared/tcf.ts`). Results are kept in the browser only.

### Progress rules
- **Lesson score:** the share of practice and reading questions answered correctly. You can redo a lesson to raise it.
- **Moving up:** you can move up a level only after completing all 12 lessons with an **average of 80% or more**. You can't jump ahead to a higher level manually; the placement quiz can still place you higher.
- **Streak:** practise daily. Missing 1–2 days in a row keeps the streak (with a warning to practise today). Missing 3 days in a row resets it to 0.
- **Calendar:** the dashboard calendar marks every day you practised.

### Editing or adding lessons
1. Edit `data/curriculum/<level>.ts`. Each lesson uses the `mcq`, `blank`, `reorder` and `translate` helpers.
2. Run `npm test`. The tests check every lesson: counts, that each answer is one of its options, that each exercise accepts its own answer, and that word-order puzzles are actually shuffled.
3. Run `npm run seed:lessons` to regenerate `0005_seed_curriculum.sql`. Run that file on Supabase; it updates lessons in place and keeps learner progress.

Small fixes can also be made directly in the app under **Admin → Course editor**.

## Accounts

Sign-in uses email + password, and there is no public sign-up. Accounts are created by the admin, and `ALLOWED_EMAILS` on Netlify (comma-separated) limits who can use the API.

## Setup from scratch

1. **Supabase:** run the files in `supabase/migrations/` in order.
2. **Netlify:**
   - Connect the repository.
   - Set the variables from `.env.example`. Server secrets must not have a `VITE_` prefix.
   - `SUPABASE_SERVICE_ROLE_KEY` is the project's **secret** key, from Project Settings → API Keys.
3. **Local development:**
   ```bash
   cp .env.example .env   # fill in values
   npm install
   npx netlify-cli dev    # app + API on http://localhost:8888
   npm test && npm run lint
   ```

**Optional reminder emails:** add `RESEND_API_KEY` (and verify a sending domain in Resend). The hourly job sends them at each learner's local time, with at most 3 per day and one-click unsubscribe.

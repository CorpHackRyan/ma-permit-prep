# Spec: MA Permit Prep — V1

Status: approved 2026-12-18. Scope widened 2026-12-18 (see "Experience requirements"): build all 21 tasks.

## Objective

A study app for one teen getting ready for the **Massachusetts RMV learner's permit knowledge test**. It should teach everything in the official *Massachusetts Driver's Manual* that the test covers, let her practice by topic, and give her full mock exams until she passes them reliably.

**User:** one student, studying **mostly on an iPhone** (Safari / Home Screen app), sometimes on a laptop. A parent may check how she's doing. **She has to enjoy using it**: it should feel like a well-made 2027 app she wants to open, not homework.

**Success looks like:** she scores at least 90% on several mock exams in a row before test day, and she can explain the reasoning behind each answer, not just remember which letter it was.

### User stories
1. **Learn:** I can read short, plain-language lessons, one per manual topic (e.g. right-of-way, signs, Junior Operator License rules, OUI/alcohol laws), each with the manual section it comes from.
2. **Practice:** I can quiz myself on one topic and see right away whether I'm right, with an explanation and the manual reference.
3. **Signs:** I can flip through road-sign flashcards (shape, color, meaning) and get quizzed on them.
4. **Mock exam:** I can take a practice test in the real test's format (25 multiple-choice questions, 18 correct to pass, **25-minute time limit**, per Driver's Manual Ch. 1 p. 16), with no hints until I finish, then review what I missed.
5. **Weak spots:** questions I miss come back more often until I get them right several times.
6. **Progress:** I can see how well I know each topic, my mock exam history, an "are you ready?" indicator, and a countdown to my test date with a daily study goal.

## Experience requirements (added 2026-12-18)

- **iPhone first:** designed at 390×844 first. Installs as a Home Screen web app (manifest, apple-touch-icon, standalone, `viewport-fit=cover`, safe-area insets). Thumb-reachable controls, tap targets of at least 44px, no hover-only UI, respects Dynamic Type sizing, `100dvh` layouts.
- **Works offline** after the first visit (hand-written service worker), so she can study anywhere. This item moved up from Deferred.
- **Modern platform:** dark mode that follows the system setting, View Transitions between screens (if unsupported, the screen just changes instantly), `prefers-reduced-motion` respected, CSS nesting and container queries.
- **Images:** all original inline SVG: about 60 road signs, plus diagrams for situations that are easier to understand as a picture (intersections and right-of-way, pavement markings, parking distances, following distance). No stock images and no third-party art.
- **Sound:** short UI sounds (correct, wrong, streak, level-up, exam pass) made with the Web Audio API, so there are no audio files to license. Off by default until the first tap (iOS rule), with a mute toggle that's remembered.
- **Motivation:** XP and levels, a daily streak, a daily goal ring, about 15 badges, celebration effects on milestones and passed mocks, and an "exam-ready" meter. All of it is based on real learning (correct answers, mastered questions), so XP can't be farmed by tapping fast.

## Content: the main risk

The questions have to be **correct and up to date for Massachusetts**. Wrong facts (fine amounts, suspension lengths, JOL curfew hours, passenger rules, BAC limits) would teach her the wrong thing.

- Every question and lesson **must cite** the Driver's Manual chapter or section it comes from.
- The content is written from the **current official manual** (mass.gov), not from memory. Any fact I can't check against the manual gets marked `unverified` and is hidden from the app until a person checks it.
- Content lives in typed data files (`src/content/`), separate from the code, so it's easy to review and fix.
- V1 target: about **250 or more questions** across all topics, plus **about 60 road signs**. Signs are drawn as inline SVG (standard MUTCD shapes and colors), so there are no image licensing problems.

## Tech Stack

- **Vite + React 19 + TypeScript** (strict)
- **React Router** with lazy-loaded routes
- **Vitest + React Testing Library** for tests; **oxlint** for linting (the Vite template default, used instead of ESLint)
- **CSS Modules** with design tokens in CSS variables. No UI library. Mobile-first.
- **localStorage** for progress. No backend, no accounts.
- Hosted as a static SPA (e.g. Netlify, Vercel or Cloudflare Pages) with the SPA rewrite rule. Where to host is decided later.

## Commands

```
Install:  npm install
Dev:      npm run dev
Build:    npm run build        # tsc -b && vite build
Preview:  npm run preview
Test:     npm test             # vitest run
Watch:    npm run test:watch
Lint:     npm run lint         # oxlint (ships with the current Vite template)
Content:  npm run check:content  # validates question bank: schema, citations, unique ids, exactly one correct answer
```

## Project Structure

```
src/
  app/            → router, layout, providers
  features/
    learn/        → lesson list + lesson pages
    practice/     → topic quizzes
    signs/        → sign flashcards + sign quiz
    exam/         → mock exam + results review
    progress/     → dashboard, readiness indicator
  content/
    topics.ts     → topic list (id, title, manual chapter)
    questions/    → one file per topic, typed Question[]
    signs.tsx     → sign definitions + SVG renderers
    lessons/      → lesson text (MDX or TS) per topic
  lib/
    storage.ts    → versioned localStorage wrapper
    scheduler.ts  → weak-spot repetition logic
    exam.ts       → exam assembly + scoring
  components/     → shared UI (Button, Card, ProgressBar, ChoiceList)
scripts/
  check-content.ts
tests/            → integration tests. Unit tests sit next to the file they test (*.test.ts)
```

## Code Style

```ts
// src/content/types.ts
export type TopicId = 'licensing' | 'signs' | 'right-of-way' | 'alcohol' /* … 13 in all */;

export interface Question {
  id: string;                      // stable, e.g. "lic-007"; prefix matches the topic
  topic: TopicId;
  prompt: string;
  correct: string;                 // shuffled in with the wrong answers at runtime
  wrong: [string, string, string];
  explanation: string;             // why, in plain language
  source: { chapter: 1 | 2 | 3 | 4 | 5; page: number; section: string };
  verified: boolean;               // false = hidden from the app
  signId?: string;                 // road sign shown with the question
  diagramId?: string;              // scene diagram shown with the question
}
```

- Function components with named exports. PascalCase for components, camelCase for functions.
- Keep logic pure in `lib/` and test it there. Components stay thin.
- No `any`. No `@ts-ignore` without a comment explaining why.
- Accessibility: answer choices are real radio buttons or buttons, work with the keyboard, meet WCAG AA contrast, and don't use color alone to show right or wrong.

## Testing Strategy

- **Unit (Vitest):** exam assembly (25 questions, spread across topics, no duplicates), scoring and pass threshold, scheduler, storage migrations.
- **Component (RTL):** answering a question, showing feedback, finishing an exam, the review screen.
- **Content check script:** runs in `npm test`. It fails the build on a missing citation, a duplicate id, a wrong-answer count other than 3, an all/none-of-the-above choice, or duplicate choices.
- Coverage goal: at least 90% for `src/lib/`. No coverage number for UI.

## Boundaries

- **Always:** cite a manual source for every question or fact; run tests and the content check before calling something done; keep content separate from code.
- **Ask first:** adding a dependency beyond the stack above; adding a backend, accounts or analytics; changing exam format or pass rules; publishing or hosting anywhere.
- **Never:** make up MA-specific facts (fines, ages, hours, suspension lengths); copy third-party practice-test question banks; collect any personal data about your daughter.

## Success Criteria

- [ ] All 6 user stories work on a phone-width screen (375px) and on desktop.
- [ ] A mock exam has exactly 25 questions, pass is 18 or more correct, a 25-minute timer runs (time out ends the exam), and the topic mix leans toward the areas the manual says the test stresses.
- [ ] Every question in the app is `verified: true` and has a manual citation (the content check enforces this).
- [ ] Progress survives a page reload and browser restart (localStorage).
- [ ] `npm run build`, `npm test` and `npm run lint` all pass.
- [ ] No serious axe accessibility violations on the main screens.

## Out of Scope (Deferred to V2)

- Multiple student profiles or a parent dashboard: only one student for now.
- Sync across devices or accounts: needs a backend.
- Spanish or other languages: the RMV offers the test in other languages, but English is enough for now.
- Audio read-aloud.
- AI tutor ("explain this differently"): needs an API key and a backend.
- Practice for the road test (driving skills checklist): a different test.

## Decisions (answered 2026-12-18)

1. **Manual source:** the official MA Driver's Manual from mass.gov. mass.gov blocks automated downloads, so a person downloads the PDF in a browser and saves it to `docs/source/` (not committed).
2. **Test format (confirmed, manual rev. 08/2026, Ch. 1 p. 16):** 25 multiple-choice questions, 18 correct to pass, 25 minutes. The manual says the test stresses alcohol misuse, suspensions, JOL violations, rules of the road and road signs, so those topics get more weight in content and in mock exams.
   Source file: `docs/source/Drivers_Manual_0426_0826rev.pdf` (140 pages, revised 2026-08-21).
3. **Driver's ed:** not started yet. Topics follow the manual's chapter order.
4. **Target test date:** early to mid February 2027. **In scope for V1:** a countdown to a test date she can set, and a daily study pace on the progress screen.
5. **Hosting:** local only for now. To use it on her phone, run `npm run dev -- --host` (or `npm run preview -- --host`) and open it over home Wi-Fi. Where to deploy is decided later.
6. **Git:** repo set up on `main`. The unrelated artist files stay untracked.

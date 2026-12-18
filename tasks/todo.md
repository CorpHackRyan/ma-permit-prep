# Tasks: MA Permit Prep — V1

Source: `tasks/plan.md`, `SPEC.md`. Every task also has to pass: `npm run build`, `npm test` and `npm run lint` all green.

## Phase 1: Foundation

- [x] **T1: Scaffold the app** (M)
  - Acceptance: Vite 8 + React 19 + TS 7 strict, React Router 8 with lazy routes (home/learn/practice/signs/exam), layout with mobile bottom nav, CSS tokens, oxlint, Vitest + RTL with one smoke test
  - Verify: `npm run dev` shows the layout at 375px; build, test and lint all pass
  - Files: `package.json`, `vite.config.ts`, `src/main.tsx`, `src/app/*`, `src/styles/tokens.css`
  - Deps: none

- [x] **T2: Content types, check script and topic list** (S)
  - Acceptance: `Question`/`Topic` types; `scripts/check-content.ts` fails on a missing source, duplicate id, bad answerIndex or duplicate choices; `topics.ts` follows the manual's chapters; the check runs inside `npm test`
  - Verify: a test feeds deliberately bad fixtures to the check and sees it fail
  - Files: `src/content/types.ts`, `src/content/topics.ts`, `scripts/check-content.ts`, a test
  - Deps: T1, **manual PDF in `docs/source/`**

- [x] **T3: First content batch (licensing / JOL chapter)** (M)
  - Acceptance: about 25 questions, each citing a chapter and section, `verified: true` only after it's been checked against the PDF text
  - Verify: `npm run check:content` passes; human spot-checks 5
  - Files: `src/content/questions/licensing-jol.ts`
  - Deps: T2

- [x] **T4: Versioned storage and progress store** (S)
  - Acceptance: `storage.ts` loads and saves with a version number and copes with missing or corrupt data; a `ProgressProvider` exposes `recordAnswer`, `recordExam`, `settings`
  - Verify: unit tests for corrupt JSON, unknown version, round-trip
  - Files: `src/lib/storage.ts`, `src/lib/storage.test.ts`, `src/app/ProgressProvider.tsx`
  - Deps: T1

### Checkpoint A: build, test and lint all pass; you've reviewed T3

## Phase 2: Core study loop

- [x] **T5: Practice by topic** (M)
  - Acceptance: topic list → one question at a time → shows right or wrong with the explanation and citation → next; answers saved through the store; works with the keyboard
  - Verify: RTL test answers a question and checks the feedback and the saved answer; manual check at 375px
  - Files: `src/features/practice/*`, `src/components/ChoiceList.tsx`
  - Deps: T3, T4

- [x] **T6: Exam logic (test-first)** (S)
  - Acceptance: `buildExam(bank, rng)` returns 25 unique verified questions, topics in proportion; `scoreExam` gives a pass at 18 or more
  - Verify: unit tests with a seeded RNG
  - Files: `src/lib/exam.ts`, `src/lib/exam.test.ts`
  - Deps: T2

- [x] **T7: Mock exam UI and results review** (M)
  - Acceptance: 25 questions with no feedback, can go back and forth, submit → score, pass/fail, list of missed questions with explanations; result saved
  - Verify: RTL test runs a full exam; manual run-through
  - Files: `src/features/exam/*`
  - Deps: T5, T6

- [x] **T8: Weak-spot scheduler and Review mode** (M)
  - Acceptance: Leitner boxes worked out from the answer log; "Review missed" serves the lowest boxes first; a question leaves review after 3 correct answers in a row
  - Verify: scheduler unit tests; RTL test of Review mode
  - Files: `src/lib/scheduler.ts`, its test, `src/features/practice/Review.tsx`
  - Deps: T5

### Checkpoint B (target about Jan 1): she can use it on her phone over Wi-Fi; progress survives a reload

## Phase 3: Remaining features

- [x] **T9: Sign SVG library** (M): first ~30 signs (regulatory, warning, guide), each with a name, meaning, shape, color and citation. Verify: a gallery page renders all of them; snapshot test
- [x] **T10: Sign flashcards and quiz** (M) _(done: flashcards + "what does this sign mean?" quiz; the reverse "which sign means X?" format is not built yet)_: flip cards, plus a quiz that asks "what does this sign mean?" and "which sign means X?". Verify: RTL test. Deps: T9, T4
- [x] **T11: Lessons** (M): one short lesson per topic with citations; links to that topic's practice. Verify: route renders; content check covers lessons. Deps: T2
- [x] **T12: Progress screen** (M): mastery per topic, exam history, readiness (at least 90% on 3 mocks in a row, plus mastery), test-date countdown, daily pace, JSON export/import. Verify: unit tests for readiness and pace; RTL test. Deps: T7, T8

### Checkpoint C: all 6 user stories work at 375px and on desktop

## Phase 4: Content, then polish

- [x] **T13–T19: Content batches**, one per remaining manual chapter, most tested first; each one gets the human spot-check
- [x] **T20: Accessibility and mobile pass** (contrast, keyboard, touch targets, focus management, reviewed by hand at 393px in light and dark mode) _(axe-core not run: it would be a new dependency, so ask first)_
- [x] **T21: README** with dev, preview and LAN `--host` instructions

### Checkpoint D: V1 done: 250 or more verified questions, about 60 signs, every SPEC success criterion met

## Phase 5: Experience (added 2026-12-18, from the widened spec)

- [x] **T22: iPhone install + offline**: manifest, icons, apple meta tags, safe areas, hand-written service worker. Verify: build output has the manifest and SW; Lighthouse-style manual check on iPhone
- [x] **T23: Sound**: Web Audio sound effects (correct, wrong, streak, level-up, pass), a mute toggle that's remembered, unlocks on first tap. Verify: unit test that a muted store plays nothing
- [x] **T24: Motivation**: XP and levels, streak, daily goal ring, badges, celebration effects, all calculated from the answer log. Verify: unit tests for XP, streak and badges
- [x] **T25: Diagrams**: SVG scene diagrams attached to questions and lessons (right-of-way, pavement markings, parking, following distance). Verify: gallery renders; content check confirms every referenced diagram exists
- [x] **T26: Modern polish**: dark mode, View Transitions, reduced-motion support, Dynamic Type check
- [x] **T27: Get Ready screen (added 2026-12-18 by request)**: interactive version of the RMV "Standard Class D or M Driver's License Documents Checklist" (LIC115_0723), choices saved, link to the original PDF served from `public/docs/`. Includes permit-day facts from the manual (age 16, $30 fee, vision test, parent signature if under 18). Verify: RTL test checks off an item and it survives a reload

## Phase 6: Learning extras (added 2026-12-18 by request)

- [x] **T28: Cleaner exam results**: mascot, topic breakdown, retry missed in place, filterable answer cards, wider desktop layout
- [x] **T29: Dash mascot + road progress bar** (original SVG art)
- [x] **T30: Save for later (☆) + Saved practice; read aloud (Web Speech)**
- [x] **T31: Numbers drill + Numbers to know self-test page**
- [x] **T32: Lightning Round** (60s, best score, misses explained) + Speed Demon / Number Cruncher badges
- [x] **T33: Reverse sign quiz** ("Which sign means…?", picture choices)


# Tasks: MA Permit Prep — V1

Source: `tasks/plan.md`, `SPEC.md`. Every task also has to pass: `npm run build`, `npm test` and `npm run lint` all green.

## Phase 1: Foundation

- [ ] **T1: Scaffold the app** (M)
  - Acceptance: Vite + React 19 + TS strict, React Router with lazy routes for learn/practice/signs/exam/progress (placeholder pages), app layout with mobile bottom nav, CSS tokens, ESLint, Vitest + RTL with one smoke test
  - Verify: `npm run dev` shows the layout at 375px; build, test and lint all pass
  - Files: `package.json`, `vite.config.ts`, `src/main.tsx`, `src/app/*`, `src/styles/tokens.css`
  - Deps: none

- [ ] **T2: Content types, check script and topic list** (S)
  - Acceptance: `Question`/`Topic` types; `scripts/check-content.ts` fails on a missing source, duplicate id, bad answerIndex or duplicate choices; `topics.ts` follows the manual's chapters; the check runs inside `npm test`
  - Verify: a test feeds deliberately bad fixtures to the check and sees it fail
  - Files: `src/content/types.ts`, `src/content/topics.ts`, `scripts/check-content.ts`, a test
  - Deps: T1, **manual PDF in `docs/source/`**

- [ ] **T3: First content batch (licensing / JOL chapter)** (M)
  - Acceptance: about 25 questions, each citing a chapter and section, `verified: true` only after it's been checked against the PDF text
  - Verify: `npm run check:content` passes; human spot-checks 5
  - Files: `src/content/questions/licensing-jol.ts`
  - Deps: T2

- [ ] **T4: Versioned storage and progress store** (S)
  - Acceptance: `storage.ts` loads and saves with a version number and copes with missing or corrupt data; a `ProgressProvider` exposes `recordAnswer`, `recordExam`, `settings`
  - Verify: unit tests for corrupt JSON, unknown version, round-trip
  - Files: `src/lib/storage.ts`, `src/lib/storage.test.ts`, `src/app/ProgressProvider.tsx`
  - Deps: T1

### Checkpoint A: build, test and lint all pass; you've reviewed T3

## Phase 2: Core study loop

- [ ] **T5: Practice by topic** (M)
  - Acceptance: topic list → one question at a time → shows right or wrong with the explanation and citation → next; answers saved through the store; works with the keyboard
  - Verify: RTL test answers a question and checks the feedback and the saved answer; manual check at 375px
  - Files: `src/features/practice/*`, `src/components/ChoiceList.tsx`
  - Deps: T3, T4

- [ ] **T6: Exam logic (test-first)** (S)
  - Acceptance: `buildExam(bank, rng)` returns 25 unique verified questions, topics in proportion; `scoreExam` gives a pass at 18 or more
  - Verify: unit tests with a seeded RNG
  - Files: `src/lib/exam.ts`, `src/lib/exam.test.ts`
  - Deps: T2

- [ ] **T7: Mock exam UI and results review** (M)
  - Acceptance: 25 questions with no feedback, can go back and forth, submit → score, pass/fail, list of missed questions with explanations; result saved
  - Verify: RTL test runs a full exam; manual run-through
  - Files: `src/features/exam/*`
  - Deps: T5, T6

- [ ] **T8: Weak-spot scheduler and Review mode** (M)
  - Acceptance: Leitner boxes worked out from the answer log; "Review missed" serves the lowest boxes first; a question leaves review after 3 correct answers in a row
  - Verify: scheduler unit tests; RTL test of Review mode
  - Files: `src/lib/scheduler.ts`, its test, `src/features/practice/Review.tsx`
  - Deps: T5

### Checkpoint B (target about Jan 1): she can use it on her phone over Wi-Fi; progress survives a reload

## Phase 3: Remaining features

- [ ] **T9: Sign SVG library** (M): first ~30 signs (regulatory, warning, guide), each with a name, meaning, shape, color and citation. Verify: a gallery page renders all of them; snapshot test
- [ ] **T10: Sign flashcards and quiz** (M): flip cards, plus a quiz that asks "what does this sign mean?" and "which sign means X?". Verify: RTL test. Deps: T9, T4
- [ ] **T11: Lessons** (M): one short lesson per topic with citations; links to that topic's practice. Verify: route renders; content check covers lessons. Deps: T2
- [ ] **T12: Progress screen** (M): mastery per topic, exam history, readiness (at least 90% on 3 mocks in a row, plus mastery), test-date countdown, daily pace, JSON export/import. Verify: unit tests for readiness and pace; RTL test. Deps: T7, T8

### Checkpoint C: all 6 user stories work at 375px and on desktop

## Phase 4: Content, then polish

- [ ] **T13–T19: Content batches**, one per remaining manual chapter, most tested first; each one gets the human spot-check
- [ ] **T20: Accessibility and mobile pass** (axe, contrast, keyboard, touch targets)
- [ ] **T21: README** with dev, preview and LAN `--host` instructions

### Checkpoint D: V1 done: 250 or more verified questions, about 60 signs, every SPEC success criterion met

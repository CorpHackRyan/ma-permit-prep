# Implementation Plan: MA Permit Prep — V1

Source spec: `SPEC.md`

## Overview

A local-only Vite + React + TypeScript study app for the MA learner's permit test. It has lessons, practice by topic, road-sign flashcards, 25-question mock exams, weak-spot review, and a progress screen with a countdown to a February 2027 test date. All facts come from the official MA Driver's Manual, and each question cites its source.

**Timeline:** today is 2026-12-18 and the test is in early to mid February, about 7 weeks away. The goal is a usable app with the first content batch **by about Jan 1**, which leaves 5–6 weeks of real studying. Content keeps being added in batches after the app works.

## Architecture Decisions

- **Content is data, not code.** Questions are typed TS files per topic under `src/content/`. A `check:content` script runs in `npm test` and enforces schema, citations, unique ids and `verified`. Typed TS beats JSON here because the compiler catches mistakes in the content.
- **Pure logic in `src/lib/`, written test-first:** exam assembly and scoring, the weak-spot scheduler, versioned storage, the readiness score. The UI stays thin.
- **One storage format, with a version number:** `{ version, answers: AnswerEvent[], exams: ExamResult[], settings }` in localStorage. Every other number (mastery, readiness, streak) is calculated from the answer log, so changing a formula later never needs a data migration.
- **Weak-spot scheduler:** a simple Leitner box system (boxes 1–5, a miss drops the question to box 1). It's easy to test and plenty for 7 weeks. No spaced-repetition library.
- **Signs are inline SVG components** (shape + color + text), so there are no image files or licensing questions.
- **Routes are lazy-loaded per feature.** No state library. React context only holds the progress store.
- **Content first, then the app around it:** one real topic, fully verified, goes in during Phase 1. That way every feature gets built against real data, not placeholder text.

## Dependency Graph

```
scaffold ─┬─ content types + check script ── first topic content ─┐
          └─ storage lib ─────────────────────────────────────────┤
                                                                  ├─ practice slice ─┬─ weak-spot review
                                              exam lib ───────────┴─ exam slice ─────┤
                                                                                     ├─ progress + countdown
                            sign SVGs ── signs slice ────────────────────────────────┤
                            lessons slice ───────────────────────────────────────────┘
content batches (by manual chapter) run alongside everything else once the check script exists
```

## Task List

Full detail for each task is in `tasks/todo.md`.

### Phase 1: Foundation
- [x] T1 Scaffold the app (Vite/React/TS, oxlint, Vitest, router, layout, design tokens)
- [ ] T2 Content types, the `check:content` script, and the topic list taken from the manual's chapters (needs the PDF)
- [ ] T3 First real content batch: the licensing/JOL chapter, about 25 verified questions
- [ ] T4 Versioned storage and the progress store

### Checkpoint A
- [ ] build, test and lint all pass; content check fails on bad data
- [ ] you skim T3's questions and spot-check 5 against the manual

### Phase 2: Core study loop
- [ ] T5 Practice by topic (pick a topic, answer, instant feedback, saved)
- [ ] T6 Exam logic: assembly (25 questions, topics in proportion) and scoring (pass at 18 or more), written test-first
- [ ] T7 Mock exam UI and results review
- [ ] T8 Weak-spot scheduler and a "Review missed" mode

### Checkpoint B (target about Jan 1)
- [ ] she can practice and take a mock exam on her phone over home Wi-Fi
- [ ] progress survives a reload

### Phase 3: Remaining features
- [ ] T9 Sign SVG library (first ~30 signs)
- [ ] T10 Sign flashcards and sign quiz
- [ ] T11 Lessons (one per topic, with citations)
- [ ] T12 Progress screen: mastery per topic, exam history, readiness, countdown, daily pace

### Checkpoint C
- [ ] all 6 user stories work at 375px and on desktop

### Phase 4: Content, then polish
- [ ] T13+ Content batches, one per remaining manual chapter (about 25–40 questions each), each one reviewed
- [ ] T20 Accessibility check (axe) and a mobile polish pass
- [ ] T21 README with how to run it, including LAN access for her phone

### Checkpoint D: V1 done
- [ ] 250 or more verified questions and about 60 signs; every SPEC success criterion is met

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Wrong or outdated MA facts | **High**: teaches the wrong answer | Every question cites the manual and starts as `verified: false` until checked against the PDF text; the check script hides unverified questions; you spot-check each batch |
| mass.gov blocks automated downloads | High: content work can't start | You download the PDF in a browser and save it to `docs/source/`; until then I build the parts that don't need it (T1, T4, T6) |
| Not enough time for content before test day | Med | Ship the app with the first batch around Jan 1; add batches by chapter weight, the chapters most tested first |
| Questions too easy compared to the real test | Med | Write distractors from common misconceptions; mock exams draw evenly across topics; readiness asks for at least 90% on 3 mocks in a row |
| localStorage gets cleared (browser setting or switching devices) | Low | Add an export/import JSON backup button to the progress screen (small, part of T12) |

## Open Questions

- None blocking. The only thing blocking content is the manual PDF in `docs/source/`.

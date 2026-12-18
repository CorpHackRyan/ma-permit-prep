# MA Permit Prep

A study app for the Massachusetts learner's permit test, built for iPhone. All questions, signs and facts come from the **Massachusetts Driver's Manual (rev. 08/2026)**, and each one shows its chapter and page.

- **Practice** by topic, 10 questions at a time, with instant feedback and an explanation.
- **Review missed**: questions you get wrong come back until you get them right 3 times in a row.
- **Mock exam**: 25 questions, 18 correct to pass, 25-minute timer (the real format, Ch. 1 p. 16). It survives the app closing. Results show a topic breakdown, an answer review you can filter, and a button to retry just the missed questions.
- **Road signs**: gallery, flip flashcards, and a sign quiz in two formats ("what does this mean?" and "which sign means…?" with picture choices), using about 66 hand-drawn signs.
- **Study notes** for 13 topics, with 32 scene diagrams (right-of-way, lane markings, parking on hills…).
- **Lightning Round**: 60 seconds, as many as you can, with your best score saved and your misses explained afterward.
- **Numbers to know**: every number answer on one self-test page (tap to reveal), plus a Numbers drill.
- **Save for later** (☆) on any question, and **read aloud** (🔈) using the phone's built-in voice.
- **Get ready**: an interactive RMV documents checklist (form LIC115) plus the original PDF, and what to expect on permit day.
- **Dash**, the original cartoon-car mascot, reacts to how you're doing.
- **Motivation**: XP and levels, a daily goal ring, streaks, 19 badges, sounds, confetti, and an exam-readiness meter with a countdown to the test date.
- **iPhone-first**: add it to the Home Screen and it runs full screen and **works offline**. Supports dark mode, Dynamic Type and Reduce Motion.

There's no account, server or tracking. Progress is saved only on the device (localStorage). Use **Progress → Save backup** to keep a copy or move to a new phone.

## Run it

Requires Node 22+.

```sh
npm install
npm run dev          # http://localhost:5173
```

### Try it on an iPhone (same Wi-Fi)

```sh
npm run build
npm run preview -- --host     # prints a Network URL, e.g. http://192.168.1.20:4173
```

Open that URL in Safari on the phone. To install it: **Share → Add to Home Screen**.

> Offline mode (the service worker) only runs over HTTPS or on `localhost`, so on a LAN IP the app works but won't cache for offline use. Once it's deployed to an HTTPS host, offline mode turns on automatically.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check and build to `dist/` (also writes `dist/sw.js`) |
| `npm run preview` | Serve the production build |
| `npm test` | Run all tests (Vitest + Testing Library) |
| `npm run lint` | oxlint |
| `npm run check:content` | Validate the question bank: ids, citations, choices, art references |

## Project layout

```
src/
  app/          shell, routes, progress store (ProgressProvider)
  content/      questions (by topic), topics, signs, diagrams, RMV documents checklist
  lib/          plain logic + unit tests: storage, exam, scheduler, progress, gamify, sound…
  features/     screens: home, learn, practice, quiz, exam, signs, progress, ready
  components/   shared UI: ProgressRing, Confetti, Celebrations, Citation
  styles/       design tokens (light + dark), globals, shared UI classes
build/          Vite plugin that generates the offline service worker
public/         icons, web manifest, RMV checklist PDF
```

## Content rules

- Every question has a `source` (chapter, page and section in the manual) and an explanation.
- `verified: false` hides a question until a person checks it against the manual. Two sign questions are hidden for now (`sgn-046` "road narrows" and `sgn-048` "wrong way") because the current manual doesn't picture those signs.
- Practice questions are written from the manual. They are **not** the RMV's actual test questions and are not copied from other question banks.
- All art (signs, diagrams, icon) is original SVG. Sounds are generated in code with the Web Audio API, so there are no audio files.

## Deploying

Same setup as Waterfall:

- **GitHub Actions** (`.github/workflows/ci.yml`) runs lint, the content check, the build and the tests on every push and pull request.
- **Vercel** (GitHub integration) builds and deploys every push to `main`. Pull requests get preview URLs.

`vercel.json` holds the hosting rules:
1. Every unknown path is routed to `index.html`, so links like `/practice/signs` work.
2. `index.html` and `sw.js` are never cached, so updates reach the phone.
3. `/assets/*` is cached forever (the file names are content-hashed).

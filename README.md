# Kommpass

**Your German. Your way to Germany.** Kommpass ("Komm!" + compass) is a German learning web app for Indians moving to Germany and Switzerland for work: from the first „Guten Tag“ to confident German at work, plus a hub for the move itself.

Live: https://pankqx.github.io/gerwoman/

## What's inside

- **Course A1 → B2**: 42 lessons (A1 14, A2 12, B1 10, B2 bridge 6), each with phrases, grammar cards, a culture tip and 10–12 exercises (choose, build the sentence, type, listen, speak). Optional Hindi hints.
- **Placement and plan**: a short placement check and a personal plan by field, destination, goal level and minutes per day.
- **Review**: spaced repetition for every phrase and word you add.
- **Words**: 8 decks (daily life, office, IT, nursing, engineering, hospitality, paperwork, Swiss German words), with a der · die · das trainer.
- **Work studio**: 10 role-plays (Anmeldung, calling in sick, flat viewing, nursing handover, IT interview…), 7 email/letter templates, 16 interview questions with model answers.
- **Exams**: Goethe / telc / ÖSD overview with official links, and four practice sets in the style of the exams (Lesen, Hören, Schreiben, Sprechen). Not official papers.
- **Germany hub**: 21 guides (visa routes, recognition, Anmeldung, insurance, renting, contracts, payslip, Switzerland permits and living) with official sources and a checked date, and a 34-step move checklist.
- **Tools**: number trainer, case tables, pronunciation guide for Indian learners, 26 verb tables.

Speech uses the browser's own German voice and speech recognition, and the app says honestly when a device has neither. Progress stays on the device (localStorage) with JSON export/import.

## Develop

```bash
npm ci
npm run dev          # http://localhost:5173
npm test             # unit + content tests (vitest)
npm run build        # typecheck + production build
CHROME_PATH=/path/to/chromium npm run test:e2e   # phone + desktop browser smoke test
```

Every push to `main` is tested, built and published to GitHub Pages by `.github/workflows/pages.yml`.

## Content and facts

All lessons, exercises, dialogues and guides are original writing for Kommpass. Hub guides link the official pages they rely on and carry the date they were checked. They are general information, not legal or immigration advice. See `NOTICE.md` for third-party licences and `SECURITY.md` for the security model.

## Licence

No licence chosen yet. All rights reserved by K S Pankaj until one is added.

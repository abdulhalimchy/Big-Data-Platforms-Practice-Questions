# Big Data Platforms – Exam Practice

A frontend-only Next.js app for practising the Big Data Platforms exam, lecture by lecture (Lectures 1–10).

- **556 questions**: multiple choice, check-all-that-apply, true/false, calculations, short answers and essays
- **Instant feedback** on quizzes: right or wrong, you see the correct answer, an explanation and a reference to the lecture section (the same section numbers as the PDF study guide)
- **Short answers and essays**: write your answer, reveal the model answer, then rate yourself (Got it / Partly / Missed it). For essays you can tick the key points you covered
- **★ Most important**: 143 hand-picked key questions (about 14 per lecture), with their own practice page and a filter on every lecture
- **Written practice** page: short-answer and essay questions lecture by lecture, with a practise mode and a "read all model answers" mode
- **Cheat sheet** page: key facts and formulas for every lecture plus the answers to the ★ questions - printable / save as PDF
- **Flag questions** for review and practise them later on the Review page
- **Practice modes**: per lecture, per topic, only unanswered, only wrong/partly, only marked, in lecture order or shuffled, 10/20/40/all questions, plus a mixed quiz across lectures
- **Progress is saved automatically** in your browser (localStorage). No database, no login, no server
- **Reset** a single lecture, or all progress, whenever you want

## Run it

Requires **Node.js 20.9 or newer**.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

## Build a static site (optional)

```bash
npm run build
```

This creates a fully static site in the `out/` folder. You can open it with any static file server, for example:

```bash
npx serve out
```

or upload the `out/` folder to any static host (Netlify, GitHub Pages, Vercel, Cloudflare Pages...).

> Progress is stored per browser **and per address**: progress on `localhost:3000` and on a deployed site are separate.

## Where the questions are

All questions are in the **`data/`** folder, one JSON file per lecture:

```
data/
  index.ts            # loads the lecture files
  lecture-01.json
  ...
  lecture-10.json
  cheatsheet.json     # key facts and formulas per lecture
```

Each file looks like this:

```jsonc
{
  "lecture": 4,
  "title": "Fault Tolerant Storage: ...",
  "summary": "...",
  "questions": [
    {
      "id": "L04-005",                      // must be unique - progress is saved by id
      "type": "mcq",                        // mcq | multi | truefalse | numeric | short | essay
      "topic": "4.2 RAID levels (the core table - learn it!)",
      "question": "How many disk failures can RAID 6 tolerate?",
      "options": ["1", "2", "3", "Any number"],
      "answer": 1,                          // index of the correct option
      "explanation": "RAID 6 has two different distributed parity blocks...",
      "important": true                     // optional: shows the ★ and puts it on the cheat sheet
    }
  ]
}
```

Answer formats by type:

| type | `answer` | extra fields |
| --- | --- | --- |
| `mcq` | index of the correct option | `options` |
| `multi` | array of correct option indexes | `options` |
| `truefalse` | `true` or `false` | |
| `numeric` | a number | `tolerance` (relative, e.g. `0.02` = ±2%), `unit` |
| `short` | model answer text | |
| `essay` | array of key points | `ref` (sections the essay covers) |

Answer options are shown in a shuffled (but stable) order, so you can write the correct option anywhere in the list.

You can add your own questions: give each one a new unique `id`, then restart `npm run dev`.

## Project structure

```
app/                  # routes: / (lectures), /lecture/[id], /important, /written, /cheatsheet, /mixed, /review
components/           # QuestionCard, PracticeSession, Practice (setup), Dashboard, ...
lib/progress.ts       # localStorage progress store
lib/grading.ts        # answer checking
data/                 # question bank
```

Built with Next.js 16 (App Router, static export), React 19, TypeScript and Tailwind CSS 4.

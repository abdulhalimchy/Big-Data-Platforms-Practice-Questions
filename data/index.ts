// All question data lives in this folder as one JSON file per lecture.
// To add or edit questions, change the JSON files (keep each "id" unique).
import type { CheatSheetEntry, Lecture } from "@/lib/types";
import cheatsheetRaw from "./cheatsheet.json";
import l01 from "./lecture-01.json";
import l02 from "./lecture-02.json";
import l03 from "./lecture-03.json";
import l04 from "./lecture-04.json";
import l05 from "./lecture-05.json";
import l06 from "./lecture-06.json";
import l07 from "./lecture-07.json";
import l08 from "./lecture-08.json";
import l09 from "./lecture-09.json";
import l10 from "./lecture-10.json";

const raw = [l01, l02, l03, l04, l05, l06, l07, l08, l09, l10] as unknown as Lecture[];

// Attach the lecture number to every question so mixed quizzes can show it.
export const lectures: Lecture[] = raw.map((l) => ({
  ...l,
  questions: l.questions.map((q) => ({ ...q, lecture: l.lecture })),
}));

export function getLecture(n: number): Lecture | undefined {
  return lectures.find((l) => l.lecture === n);
}

export const allQuestions = lectures.flatMap((l) => l.questions);

/** Key facts and formulas per lecture (data/cheatsheet.json) */
export const cheatsheet = cheatsheetRaw as Record<string, CheatSheetEntry>;

export const importantQuestions = allQuestions.filter((q) => q.important);

export const writtenQuestions = allQuestions.filter((q) => q.type === "short" || q.type === "essay");

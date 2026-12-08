import type { Question } from "./types";
import { formatNumber } from "./grading";

/** The correct answer of any question as plain text lines (used by the cheat sheet). */
export function answerLines(q: Question): string[] {
  switch (q.type) {
    case "mcq":
      return [q.options[q.answer]];
    case "multi":
      return q.answer.map((i) => q.options[i]);
    case "truefalse":
      return [q.answer ? "True" : "False"];
    case "numeric":
      return [`${formatNumber(q.answer)}${q.unit ? ` ${q.unit}` : ""}`];
    case "short":
      return [q.answer];
    case "essay":
      return q.answer;
  }
}

export type QuestionType = "mcq" | "multi" | "truefalse" | "numeric" | "short" | "essay";

interface Base {
  id: string;
  type: QuestionType;
  /** Section of the lecture / PDF guide, e.g. "4.2 RAID levels" */
  topic: string;
  /** Optional more precise reference (used by essays that span several sections) */
  ref?: string;
  /** One of the most important questions for the exam */
  important?: boolean;
  question: string;
  explanation?: string;
  lecture: number;
}

export interface McqQuestion extends Base {
  type: "mcq";
  options: string[];
  answer: number;
}
export interface MultiQuestion extends Base {
  type: "multi";
  options: string[];
  answer: number[];
}
export interface TrueFalseQuestion extends Base {
  type: "truefalse";
  answer: boolean;
}
export interface NumericQuestion extends Base {
  type: "numeric";
  answer: number;
  /** relative tolerance, e.g. 0.02 = 2% */
  tolerance: number;
  unit?: string;
}
export interface ShortQuestion extends Base {
  type: "short";
  answer: string;
}
export interface EssayQuestion extends Base {
  type: "essay";
  answer: string[];
}

export type Question =
  | McqQuestion
  | MultiQuestion
  | TrueFalseQuestion
  | NumericQuestion
  | ShortQuestion
  | EssayQuestion;

export interface CheatSheetEntry {
  facts: string[];
  formulas: string[];
}

export interface Lecture {
  lecture: number;
  title: string;
  summary: string;
  questions: Question[];
}

/** correct/wrong for auto-graded questions, got/partly/missed for self-rated ones */
export type Result = "correct" | "wrong" | "got" | "partly" | "missed";

export interface AnswerRecord {
  result: Result;
  /** what the user answered: option index, indices, boolean, number or text */
  response?: number | number[] | boolean | string | null;
  /** essay: indices of key points the user ticked */
  covered?: number[];
  at: number;
}

export const TYPE_LABELS: Record<QuestionType, string> = {
  mcq: "Multiple choice",
  multi: "Check all that apply",
  truefalse: "True / False",
  numeric: "Calculation",
  short: "Short answer",
  essay: "Essay",
};

export const TYPE_ORDER: QuestionType[] = ["mcq", "multi", "truefalse", "numeric", "short", "essay"];

export const isObjective = (t: QuestionType) => t !== "short" && t !== "essay";

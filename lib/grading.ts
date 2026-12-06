import type { MultiQuestion, NumericQuestion } from "./types";

/** Parse a typed number. Accepts "5,26", "1 000", "0.8%", "1e5", "20x". */
export function parseNumber(input: string): number | null {
  let s = input.trim().replace(/\s+/g, "").replace(/[%x×]$/i, "");
  if (!s) return null;
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s) && !/^-?0,/.test(s)) {
    s = s.replace(/,/g, ""); // 100,000 -> 100000
  } else {
    s = s.replace(",", "."); // decimal comma: 5,26 -> 5.26
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function numericRange(q: NumericQuestion): [number, number] {
  const delta = Math.abs(q.answer) * q.tolerance + 1e-9;
  return [q.answer - delta, q.answer + delta];
}

export function gradeNumeric(q: NumericQuestion, value: number): boolean {
  const [lo, hi] = numericRange(q);
  return value >= lo && value <= hi;
}

export function gradeMulti(q: MultiQuestion, picked: number[]): boolean {
  const a = [...q.answer].sort();
  const b = [...picked].sort();
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

export function formatNumber(n: number): string {
  if (Number.isInteger(n)) return n.toLocaleString("en-US");
  return String(Number(n.toPrecision(6)));
}

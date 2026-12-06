"use client";

import { useSyncExternalStore } from "react";
import type { AnswerRecord, Question, Result } from "./types";

/**
 * All progress is kept in the browser's localStorage under one key.
 * Nothing is sent anywhere - there is no backend.
 */
const KEY = "bdp-exam-practice:v1";

export interface ProgressState {
  answers: Record<string, AnswerRecord>;
  bookmarks: Record<string, true>;
}

const EMPTY: ProgressState = { answers: {}, bookmarks: {} };

let cache: ProgressState | null = null;
const listeners = new Set<() => void>();

function read(): ProgressState {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ProgressState>;
      cache = { answers: parsed.answers ?? {}, bookmarks: parsed.bookmarks ?? {} };
      return cache;
    }
  } catch {
    // storage blocked or corrupt - start fresh
  }
  cache = EMPTY;
  return cache;
}

function write(next: ProgressState) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage full or blocked - keep in memory for this visit
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null; // another tab changed progress
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Progress for the current browser. Renders empty on the server and during hydration. */
export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function recordAnswer(id: string, record: AnswerRecord) {
  const s = read();
  write({ ...s, answers: { ...s.answers, [id]: record } });
}

export function toggleBookmark(id: string) {
  const s = read();
  const bookmarks = { ...s.bookmarks };
  if (bookmarks[id]) delete bookmarks[id];
  else bookmarks[id] = true;
  write({ ...s, bookmarks });
}

/** Clear answers (and optionally bookmarks) for the given question ids. */
export function resetQuestions(ids: string[], alsoBookmarks = false) {
  const s = read();
  const answers = { ...s.answers };
  const bookmarks = { ...s.bookmarks };
  for (const id of ids) {
    delete answers[id];
    if (alsoBookmarks) delete bookmarks[id];
  }
  write({ answers, bookmarks });
}

export function resetAll() {
  write({ answers: {}, bookmarks: {} });
}

// ---------- statistics ----------

export const POINTS: Record<Result, number> = { correct: 1, got: 1, partly: 0.5, wrong: 0, missed: 0 };

export const isGood = (r?: Result) => r === "correct" || r === "got";
export const isBad = (r?: Result) => r === "wrong" || r === "missed";

export interface Stats {
  total: number;
  answered: number;
  good: number;
  partly: number;
  bad: number;
  points: number;
  /** points / answered, 0..100 */
  score: number;
  /** answered / total, 0..100 */
  done: number;
  bookmarked: number;
}

export function computeStats(questions: Pick<Question, "id">[], p: ProgressState): Stats {
  let answered = 0, good = 0, partly = 0, bad = 0, points = 0, bookmarked = 0;
  for (const q of questions) {
    const a = p.answers[q.id];
    if (p.bookmarks[q.id]) bookmarked++;
    if (!a) continue;
    answered++;
    points += POINTS[a.result];
    if (isGood(a.result)) good++;
    else if (a.result === "partly") partly++;
    else bad++;
  }
  const total = questions.length;
  return {
    total,
    answered,
    good,
    partly,
    bad,
    points,
    score: answered ? Math.round((points / answered) * 100) : 0,
    done: total ? Math.round((answered / total) * 100) : 0,
    bookmarked,
  };
}

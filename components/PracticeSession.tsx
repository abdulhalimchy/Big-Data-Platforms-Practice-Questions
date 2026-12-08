"use client";

import { useEffect, useState } from "react";
import type { AnswerRecord, Question } from "@/lib/types";
import { computeStats, isBad, recordAnswer, toggleBookmark, useProgress } from "@/lib/progress";
import { QuestionCard } from "./QuestionCard";
import { FlagIcon, ProgressBar, RESULT_STYLE, StarIcon } from "./ui";

interface Props {
  title: string;
  questions: Question[];
  /** true = ignore earlier answers and answer again (new answers overwrite saved ones) */
  fresh: boolean;
  showLecture?: boolean;
  onExit: () => void;
  onRestart: (questions: Question[], fresh: boolean) => void;
}

export function PracticeSession({ title, questions, fresh, showLecture, onExit, onRestart }: Props) {
  const progress = useProgress();
  const [index, setIndex] = useState(0);
  const [local, setLocal] = useState<Record<string, AnswerRecord>>({});
  const [finished, setFinished] = useState(false);

  const recordOf = (q: Question) => local[q.id] ?? (fresh ? undefined : progress.answers[q.id]);
  const q = questions[index];
  const sessionRecords = Object.fromEntries(questions.map((x) => [x.id, recordOf(x)]).filter(([, r]) => r)) as Record<string, AnswerRecord>;
  const stats = computeStats(questions, { answers: sessionRecords, bookmarks: progress.bookmarks });

  const answer = (rec: AnswerRecord) => {
    setLocal((l) => ({ ...l, [q.id]: rec }));
    recordAnswer(q.id, rec);
  };

  const go = (i: number) => {
    setIndex(Math.max(0, Math.min(questions.length - 1, i)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    if (finished) return;
    const fn = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowRight") setIndex((i) => Math.min(questions.length - 1, i + 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [finished, questions.length]);

  if (questions.length === 0) {
    return (
      <div className="card p-8 text-center">
        <p className="mb-4 text-slate-600 dark:text-slate-300">No questions match this selection.</p>
        <button type="button" className="btn-primary" onClick={onExit}>
          Back
        </button>
      </div>
    );
  }

  if (finished) {
    const wrong = questions.filter((x) => {
      const r = recordOf(x);
      return r && (isBad(r.result) || r.result === "partly");
    });
    const unanswered = questions.filter((x) => !recordOf(x));
    return (
      <div className="card p-6 sm:p-8">
        <h2 className="mb-1 text-2xl font-bold">Session summary</h2>
        <p className="mb-5 text-slate-600 dark:text-slate-300">{title}</p>
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Answered" value={`${stats.answered}/${stats.total}`} />
          <Stat label="Score" value={`${stats.score}%`} />
          <Stat label="Correct / got it" value={String(stats.good)} tone="good" />
          <Stat label="Wrong / missed" value={String(stats.bad)} tone="bad" />
        </div>
        <ProgressBar total={stats.total} good={stats.good} partly={stats.partly} bad={stats.bad} />
        <div className="mt-6 flex flex-wrap gap-3">
          {wrong.length > 0 && (
            <button type="button" className="btn-primary" onClick={() => onRestart(wrong, true)}>
              Retry {wrong.length} wrong / partly
            </button>
          )}
          {unanswered.length > 0 && (
            <button type="button" className="btn-secondary" onClick={() => onRestart(unanswered, false)}>
              Answer {unanswered.length} skipped
            </button>
          )}
          <button type="button" className="btn-secondary" onClick={() => onRestart(questions, true)}>
            Practise this set again
          </button>
          <button type="button" className="btn-ghost" onClick={onExit}>
            Back to overview
          </button>
        </div>
        {wrong.length > 0 && (
          <div className="mt-8">
            <h3 className="mb-3 font-semibold">Questions to review</h3>
            <ul className="space-y-2 text-sm">
              {wrong.map((x) => (
                <li key={x.id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                  <span className="text-xs text-slate-500">
                    Lecture {x.lecture} › {x.topic}
                  </span>
                  <p>{x.question}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  const record = recordOf(q);

  return (
    <div className="space-y-5">
      <div className="card p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <div className="font-semibold">{title}</div>
          <div className="text-slate-600 dark:text-slate-300">
            Question {index + 1} of {questions.length} · answered {stats.answered} · score {stats.score}%
          </div>
        </div>
        <ProgressBar total={stats.total} good={stats.good} partly={stats.partly} bad={stats.bad} />
        <details className="mt-3" open={questions.length <= 60}>
          <summary className="cursor-pointer text-xs font-medium text-slate-500 select-none">Question map</summary>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {questions.map((x, i) => {
              const r = recordOf(x);
              const marked = progress.bookmarks[x.id];
              return (
                <button
                  key={x.id}
                  type="button"
                  onClick={() => go(i)}
                  title={`Question ${i + 1}${r ? ` - ${r.result}` : ""}${x.important ? " (most important)" : ""}${marked ? " (marked for review)" : ""}`}
                  className={`relative h-8 w-8 rounded-md border text-xs font-semibold transition ${r ? RESULT_STYLE[r.result] : "border-slate-300 bg-white text-slate-600 hover:border-teal-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300"} ${i === index ? "ring-2 ring-teal-600 ring-offset-1 dark:ring-offset-slate-950" : ""}`}
                >
                  {i + 1}
                  {marked && <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-rose-500 ring-1 ring-white dark:ring-slate-900" />}
                  {x.important && <span className="absolute -bottom-1.5 -left-1 text-[10px] leading-none text-amber-500">★</span>}
                </button>
              );
            })}
          </div>
        </details>
      </div>

      <QuestionCard
        key={`${q.id}-${fresh ? "fresh" : "saved"}`}
        question={q}
        record={record}
        onAnswer={answer}
        bookmarked={!!progress.bookmarks[q.id]}
        onToggleBookmark={() => toggleBookmark(q.id)}
        showLecture={showLecture}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className="btn-secondary" disabled={index === 0} onClick={() => go(index - 1)}>
          ← Previous
        </button>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-ghost" onClick={() => setFinished(true)}>
            End session
          </button>
          {index < questions.length - 1 ? (
            <button type="button" className={record ? "btn-primary" : "btn-secondary"} onClick={() => go(index + 1)}>
              {record ? "Next →" : "Skip →"}
            </button>
          ) : (
            <button type="button" className="btn-primary" onClick={() => setFinished(true)}>
              Finish
            </button>
          )}
        </div>
      </div>
      <p className="hidden text-center text-xs text-slate-400 sm:block">
        ← → to move between questions · <FlagInline /> marks a question for review · <StarInline /> = most important
      </p>
    </div>
  );
}

function FlagInline() {
  return (
    <span className="inline-block translate-y-0.5 text-rose-500">
      <FlagIcon filled className="h-3.5 w-3.5" />
    </span>
  );
}

function StarInline() {
  return (
    <span className="inline-block translate-y-0.5 text-amber-500">
      <StarIcon filled className="h-3.5 w-3.5" />
    </span>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "good" | "bad" }) {
  const color = tone === "good" ? "text-emerald-600 dark:text-emerald-400" : tone === "bad" ? "text-rose-600 dark:text-rose-400" : "";
  return (
    <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  );
}

"use client";

import { useState } from "react";
import type { Question } from "@/lib/types";
import { TYPE_LABELS } from "@/lib/types";
import { computeStats, useProgress } from "@/lib/progress";
import { Practice } from "./Practice";
import { Rich } from "./Rich";
import { BookIcon, ImportantBadge, ProgressBar, RESULT_LABEL, RESULT_STYLE } from "./ui";

interface LectureInfo {
  lecture: number;
  title: string;
}

type Mode = "practise" | "read";

export function WrittenView({ questions, lectures }: { questions: Question[]; lectures: LectureInfo[] }) {
  const progress = useProgress();
  const [lecture, setLecture] = useState<number>(lectures[0]?.lecture ?? 1);
  const [mode, setMode] = useState<Mode>("practise");
  const [onlyImportant, setOnlyImportant] = useState(false);

  const pool = questions.filter((q) => q.lecture === lecture);
  const info = lectures.find((l) => l.lecture === lecture);
  const st = computeStats(pool, progress);
  const shown = onlyImportant ? pool.filter((q) => q.important) : pool;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-1 text-2xl font-bold sm:text-3xl">Written practice</h1>
        <p className="text-slate-600 dark:text-slate-300">
          Short-answer and essay questions, lecture by lecture. Write your answer, reveal the model answer, then rate yourself - or read through all model
          answers in Read mode.
        </p>
      </div>

      <div className="card p-4 sm:p-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Lecture</p>
        <div className="flex flex-wrap gap-2">
          {lectures.map((l) => {
            const n = questions.filter((q) => q.lecture === l.lecture).length;
            return (
              <button
                key={l.lecture}
                type="button"
                title={l.title}
                aria-pressed={lecture === l.lecture}
                onClick={() => setLecture(l.lecture)}
                className={`toggle ${lecture === l.lecture ? "toggle-on" : ""}`}
              >
                L{l.lecture} <span className="opacity-60">({n})</span>
              </button>
            );
          })}
        </div>
        {info && (
          <div className="mt-4">
            <p className="font-semibold">
              Lecture {info.lecture}: {info.title}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
              <div className="w-48">
                <ProgressBar total={st.total} good={st.good} partly={st.partly} bad={st.bad} />
              </div>
              <span>
                {st.answered}/{st.total} rated{st.answered ? ` · score ${st.score}%` : ""} · {pool.filter((q) => q.type === "short").length} short ·{" "}
                {pool.filter((q) => q.type === "essay").length} essay · {pool.filter((q) => q.important).length} ★
              </span>
            </div>
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" aria-pressed={mode === "practise"} onClick={() => setMode("practise")} className={`toggle ${mode === "practise" ? "toggle-on" : ""}`}>
            Practise
          </button>
          <button type="button" aria-pressed={mode === "read"} onClick={() => setMode("read")} className={`toggle ${mode === "read" ? "toggle-on" : ""}`}>
            Read all model answers
          </button>
        </div>
      </div>

      {mode === "practise" ? (
        <Practice key={lecture} pool={pool} title={`Written practice · Lecture ${lecture}`} showTopics />
      ) : (
        <section className="space-y-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-teal-600" checked={onlyImportant} onChange={(e) => setOnlyImportant(e.target.checked)} />
            Show only ★ most important
          </label>
          {shown.map((q, i) => {
            const a = progress.answers[q.id];
            return (
              <details key={q.id} className="card group p-4 sm:p-5">
                <summary className="flex cursor-pointer list-none items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {i + 1}
                  </span>
                  <span className="flex-1">
                    <span className="mb-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      {q.important && <ImportantBadge compact />}
                      <span>{TYPE_LABELS[q.type]}</span>
                      <span>· {q.ref ?? q.topic}</span>
                      {a && <span className={`chip border ${RESULT_STYLE[a.result]}`}>{RESULT_LABEL[a.result]}</span>}
                    </span>
                    <span className="font-medium">
                      <Rich text={q.question} />
                    </span>
                  </span>
                  <span className="text-xs text-teal-700 group-open:hidden dark:text-teal-400">Show answer</span>
                  <span className="hidden text-xs text-slate-500 group-open:inline">Hide</span>
                </summary>
                <div className="mt-3 rounded-xl border-l-4 border-teal-600 bg-teal-50 p-4 leading-relaxed dark:bg-teal-950/40">
                  {q.type === "essay" ? (
                    <ul className="ml-5 list-disc space-y-1.5">
                      {(q.answer as string[]).map((pt, j) => (
                        <li key={j}>
                          <Rich text={pt} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>
                      <Rich text={q.answer as string} />
                    </p>
                  )}
                </div>
                <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                  <BookIcon /> Lecture {q.lecture} › {q.ref ?? q.topic}
                </p>
              </details>
            );
          })}
        </section>
      )}
    </div>
  );
}

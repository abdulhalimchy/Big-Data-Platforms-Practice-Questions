"use client";

import Link from "next/link";
import type { Lecture } from "@/lib/types";
import { computeStats, resetQuestions, useProgress } from "@/lib/progress";
import { Practice } from "./Practice";
import { ConfirmButton, ProgressBar } from "./ui";

type Nav = { lecture: number; title: string } | null;

export function LectureView({ lecture, prev, next }: { lecture: Lecture; prev: Nav; next: Nav }) {
  const progress = useProgress();
  const st = computeStats(lecture.questions, progress);
  const ids = lecture.questions.map((q) => q.id);

  return (
    <div className="space-y-6">
      <Link href="/" className="text-sm text-slate-500 hover:text-teal-700">
        ← All lectures
      </Link>
      <section className="card p-5 sm:p-7">
        <p className="mb-1 text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">Lecture {lecture.lecture}</p>
        <h1 className="mb-2 text-2xl font-bold leading-tight sm:text-3xl">{lecture.title}</h1>
        <p className="mb-5 text-slate-600 dark:text-slate-300">{lecture.summary}</p>
        <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm">
          <span>
            <b>{st.answered}</b> of {st.total} answered · <span className="text-emerald-600 dark:text-emerald-400">{st.good} correct</span> ·{" "}
            <span className="text-amber-600">{st.partly} partly</span> · <span className="text-rose-600 dark:text-rose-400">{st.bad} wrong</span> · {st.bookmarked} flagged · {lecture.questions.filter((q) => q.important).length} ★
          </span>
          <span className="font-semibold">{st.answered ? `Score ${st.score}%` : "Not started"}</span>
        </div>
        <ProgressBar total={st.total} good={st.good} partly={st.partly} bad={st.bad} />
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href={`/cheatsheet/#lecture-${lecture.lecture}`} className="btn-secondary">
            Cheat sheet for this lecture
          </Link>
          <ConfirmButton label="Reset this lecture's answers" confirmLabel="Yes, reset answers" onConfirm={() => resetQuestions(ids)} />
          <ConfirmButton label="Reset answers and marks" confirmLabel="Yes, reset everything here" onConfirm={() => resetQuestions(ids, true)} />
        </div>
      </section>

      <Practice pool={lecture.questions} title={`Lecture ${lecture.lecture}: ${lecture.title}`} showTopics />

      <nav className="flex flex-wrap justify-between gap-3 pt-2 text-sm">
        {prev ? (
          <Link href={`/lecture/${prev.lecture}/`} className="btn-secondary">
            ← Lecture {prev.lecture}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/lecture/${next.lecture}/`} className="btn-secondary">
            Lecture {next.lecture} →
          </Link>
        )}
      </nav>
    </div>
  );
}

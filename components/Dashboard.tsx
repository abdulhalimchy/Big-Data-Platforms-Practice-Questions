"use client";

import Link from "next/link";
import { computeStats, resetAll, useProgress } from "@/lib/progress";
import { TYPE_LABELS, TYPE_ORDER } from "@/lib/types";
import { ConfirmButton, ProgressBar } from "./ui";

interface Item {
  lecture: number;
  title: string;
  summary: string;
  ids: string[];
  types: Record<string, number>;
}

export function Dashboard({ items }: { items: Item[] }) {
  const progress = useProgress();
  const allIds = items.flatMap((i) => i.ids.map((id) => ({ id })));
  const total = computeStats(allIds, progress);
  const typeTotals = TYPE_ORDER.map((t) => ({ t, n: items.reduce((s, i) => s + (i.types[t] ?? 0), 0) }));

  return (
    <div className="space-y-8">
      <section className="card overflow-hidden">
        <div className="bg-gradient-to-br from-teal-800 to-slate-900 p-6 text-white sm:p-8">
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-teal-200">Exam practice</p>
          <h1 className="mb-2 text-2xl font-bold sm:text-3xl">Big Data Platforms - Lectures 1-10</h1>
          <p className="max-w-2xl text-sm text-slate-200 sm:text-base">
            {total.total} questions: multiple choice, check-all-that-apply, true/false, calculations, short answers and essays. Every answer shows the correct solution, an
            explanation and a reference to the lecture section.
          </p>
        </div>
        <div className="grid gap-4 p-5 sm:grid-cols-4 sm:p-6">
          <Big label="Answered" value={`${total.answered} / ${total.total}`} />
          <Big label="Overall score" value={total.answered ? `${total.score}%` : "-"} />
          <Big label="Correct / got it" value={String(total.good)} tone="good" />
          <Big label="To review" value={String(total.bad + total.partly)} tone="bad" />
          <div className="sm:col-span-4">
            <ProgressBar total={total.total} good={total.good} partly={total.partly} bad={total.bad} />
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
              <Legend color="bg-emerald-500" label="correct / got it" />
              <Legend color="bg-amber-400" label="partly" />
              <Legend color="bg-rose-500" label="wrong / missed" />
              <Legend color="bg-slate-200 dark:bg-slate-700" label="not answered" />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-4">
            <Link href="/mixed/" className="btn-primary">
              Start a mixed quiz
            </Link>
            <Link href="/review/" className="btn-secondary">
              Review flagged ({total.bookmarked}) & wrong ({total.bad + total.partly})
            </Link>
            <span className="ml-auto">
              <ConfirmButton label="Reset all progress" confirmLabel="Yes, delete all progress" onConfirm={resetAll} />
            </span>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Link href="/important/" className="card group p-5 transition hover:border-amber-500 hover:shadow-md">
          <p className="mb-1 text-2xl text-amber-500">★</p>
          <h3 className="font-semibold group-hover:text-amber-700">Most important questions</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">About 14 key questions per lecture. Start here if time is short.</p>
        </Link>
        <Link href="/written/" className="card group p-5 transition hover:border-teal-500 hover:shadow-md">
          <p className="mb-1 text-2xl text-teal-600">✎</p>
          <h3 className="font-semibold group-hover:text-teal-800 dark:group-hover:text-teal-300">Written practice</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Short-answer and essay questions per lecture, with a read-through mode.</p>
        </Link>
        <Link href="/cheatsheet/" className="card group p-5 transition hover:border-blue-500 hover:shadow-md">
          <p className="mb-1 text-2xl text-blue-600">▤</p>
          <h3 className="font-semibold group-hover:text-blue-800 dark:group-hover:text-blue-300">Cheat sheet</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Key facts, formulas and answers to the ★ questions. Printable.</p>
        </Link>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">Practise lecture by lecture</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((it) => {
            const st = computeStats(
              it.ids.map((id) => ({ id })),
              progress,
            );
            return (
              <Link key={it.lecture} href={`/lecture/${it.lecture}/`} className="card group flex flex-col p-5 transition hover:border-teal-500 hover:shadow-md">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">Lecture {it.lecture}</span>
                  <span className="text-xs text-slate-500">{it.ids.length} questions</span>
                </div>
                <h3 className="mb-2 font-semibold leading-snug group-hover:text-teal-800 dark:group-hover:text-teal-300">{it.title}</h3>
                <p className="mb-4 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{it.summary}</p>
                <div className="mt-auto">
                  <ProgressBar total={st.total} good={st.good} partly={st.partly} bad={st.bad} />
                  <div className="mt-2 flex justify-between text-xs text-slate-500">
                    <span>
                      {st.answered}/{st.total} answered ({st.done}%)
                    </span>
                    <span>{st.answered ? `score ${st.score}%` : "not started"}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="card p-5 text-sm text-slate-600 sm:p-6 dark:text-slate-300">
        <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">How it works</h2>
        <ul className="ml-5 list-disc space-y-1.5">
          <li>
            Question types: {typeTotals.map(({ t, n }) => `${TYPE_LABELS[t]} (${n})`).join(", ")}.
          </li>
          <li>Quizzes are checked automatically. Whether you are right or wrong, you see the correct answer, an explanation and the lecture section to read.</li>
          <li>For short answers and essays, write your answer, reveal the model answer, then rate yourself: Got it, Partly or Missed it.</li>
          <li>★ marks the most important questions. Practise them on the Most important page or filter for them on any lecture.</li>
          <li>Use the flag (Mark for review) on any question to collect it on the Review page.</li>
          <li>Progress is saved automatically in this browser. Reset one lecture on its page, or everything with &quot;Reset all progress&quot;.</li>
        </ul>
      </section>
    </div>
  );
}

function Big({ label, value, tone }: { label: string; value: string; tone?: "good" | "bad" }) {
  const color = tone === "good" ? "text-emerald-600 dark:text-emerald-400" : tone === "bad" ? "text-rose-600 dark:text-rose-400" : "";
  return (
    <div>
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      {label}
    </span>
  );
}

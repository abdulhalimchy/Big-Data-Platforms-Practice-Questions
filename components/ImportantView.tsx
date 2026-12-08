"use client";

import Link from "next/link";
import type { Question } from "@/lib/types";
import { TYPE_LABELS, TYPE_ORDER } from "@/lib/types";
import { computeStats, useProgress } from "@/lib/progress";
import { Practice } from "./Practice";
import { ProgressBar } from "./ui";

interface LectureInfo {
  lecture: number;
  title: string;
}

export function ImportantView({ questions, lectures }: { questions: Question[]; lectures: LectureInfo[] }) {
  const progress = useProgress();
  const total = computeStats(questions, progress);
  const typeCounts = TYPE_ORDER.map((t) => ({ t, n: questions.filter((q) => q.type === t).length })).filter((x) => x.n);

  return (
    <div className="space-y-6">
      <section className="card overflow-hidden">
        <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-6 text-white sm:p-7">
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-amber-100">Short on time? Start here</p>
          <h1 className="mb-2 text-2xl font-bold sm:text-3xl">★ Most important questions</h1>
          <p className="max-w-2xl text-sm text-amber-50 sm:text-base">
            {questions.length} hand-picked questions (about 14 per lecture) covering the core ideas, every exam-style calculation from the slides and the main essay
            topics. The same questions, with answers, are on the{" "}
            <Link href="/cheatsheet/" className="font-semibold underline">
              cheat sheet
            </Link>
            .
          </p>
        </div>
        <div className="space-y-3 p-5 sm:p-6">
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <span>
              <b>{total.answered}</b> of {total.total} answered · score {total.answered ? `${total.score}%` : "-"}
            </span>
            <span className="text-slate-500">{typeCounts.map(({ t, n }) => `${TYPE_LABELS[t]} ${n}`).join(" · ")}</span>
          </div>
          <ProgressBar total={total.total} good={total.good} partly={total.partly} bad={total.bad} />
          <div className="grid gap-2 pt-2 sm:grid-cols-2 lg:grid-cols-5">
            {lectures.map((l) => {
              const qs = questions.filter((q) => q.lecture === l.lecture);
              const st = computeStats(qs, progress);
              return (
                <div key={l.lecture} className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60" title={l.title}>
                  <div className="mb-1.5 flex justify-between font-semibold">
                    <span>Lecture {l.lecture}</span>
                    <span className="text-slate-500">
                      {st.answered}/{st.total}
                    </span>
                  </div>
                  <ProgressBar total={st.total} good={st.good} partly={st.partly} bad={st.bad} />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Practice pool={questions} title="★ Most important" lectureChoice={lectures} />
    </div>
  );
}

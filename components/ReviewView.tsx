"use client";

import { useState } from "react";
import type { Question } from "@/lib/types";
import { TYPE_LABELS } from "@/lib/types";
import { isBad, toggleBookmark, useProgress } from "@/lib/progress";
import { Practice } from "./Practice";
import { FlagIcon, ImportantBadge, RESULT_LABEL, RESULT_STYLE } from "./ui";

type Tab = "bookmarked" | "wrong";

export function ReviewView({ questions }: { questions: Question[] }) {
  const progress = useProgress();
  const [tab, setTab] = useState<Tab>("wrong");
  const [practising, setPractising] = useState(false);

  const bookmarked = questions.filter((q) => progress.bookmarks[q.id]);
  const wrong = questions.filter((q) => {
    const a = progress.answers[q.id];
    return a && (isBad(a.result) || a.result === "partly");
  });
  const list = tab === "bookmarked" ? bookmarked : wrong;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-1 text-2xl font-bold sm:text-3xl">Review</h1>
        <p className="text-slate-600 dark:text-slate-300">Questions you flagged for review, and questions you got wrong, missed or only partly right - across all lectures.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={tab === "wrong"} className={`toggle ${tab === "wrong" ? "toggle-on" : ""}`} onClick={() => { setTab("wrong"); setPractising(false); }}>
          Wrong / missed / partly ({wrong.length})
        </button>
        <button type="button" aria-pressed={tab === "bookmarked"} className={`toggle ${tab === "bookmarked" ? "toggle-on" : ""}`} onClick={() => { setTab("bookmarked"); setPractising(false); }}>
          Marked for review ({bookmarked.length})
        </button>
      </div>

      {list.length === 0 ? (
        <div className="card p-8 text-center text-slate-600 dark:text-slate-300">
          {tab === "wrong" ? "Nothing to review yet - wrong or partly correct answers will appear here." : "No marked questions yet. Use the flag (Mark for review) on any question to add it here."}
        </div>
      ) : practising ? (
        <Practice
          key={tab}
          pool={list}
          title={tab === "wrong" ? "Review: wrong / missed / partly" : "Review: marked questions"}
          defaultSet={tab === "wrong" ? "wrong" : "bookmarked"}
          defaultOrder="shuffle"
        />
      ) : (
        <>
          <button type="button" className="btn-primary" onClick={() => setPractising(true)}>
            Practise these {list.length} questions
          </button>
          <ul className="space-y-3">
            {list.map((q) => {
              const a = progress.answers[q.id];
              return (
                <li key={q.id} className="card flex items-start gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      {q.important && <ImportantBadge compact />}
                      <span className="font-semibold text-teal-700 dark:text-teal-400">Lecture {q.lecture}</span>
                      <span>{q.topic}</span>
                      <span>· {TYPE_LABELS[q.type]}</span>
                      {a && <span className={`chip border ${RESULT_STYLE[a.result]}`}>{RESULT_LABEL[a.result]}</span>}
                    </div>
                    <p className="text-sm">{q.question}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(q.id)}
                    className={progress.bookmarks[q.id] ? "text-rose-600" : "text-slate-400 hover:text-rose-600"}
                    title={progress.bookmarks[q.id] ? "Remove mark" : "Mark for review"}
                  >
                    <FlagIcon filled={!!progress.bookmarks[q.id]} />
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

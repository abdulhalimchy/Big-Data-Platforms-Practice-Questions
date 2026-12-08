"use client";

import { useMemo, useState } from "react";
import type { Question, QuestionType } from "@/lib/types";
import { TYPE_LABELS, TYPE_ORDER } from "@/lib/types";
import { computeStats, isBad, useProgress } from "@/lib/progress";
import { shuffled } from "@/lib/shuffle";
import { PracticeSession } from "./PracticeSession";
import { ProgressBar } from "./ui";

type SetFilter = "all" | "important" | "unanswered" | "wrong" | "bookmarked";
type Order = "inorder" | "shuffle";

interface Props {
  /** All questions this practice area can draw from */
  pool: Question[];
  title: string;
  /** Mixed quiz: let the user choose lectures */
  lectureChoice?: { lecture: number; title: string }[];
  showTopics?: boolean;
  defaultOrder?: Order;
  defaultCount?: number;
  defaultSet?: SetFilter;
}

interface Session {
  questions: Question[];
  fresh: boolean;
  title: string;
  n: number;
}

export function Practice({ pool, title, lectureChoice, showTopics, defaultOrder = "inorder", defaultCount = 0, defaultSet = "all" }: Props) {
  const progress = useProgress();
  const [types, setTypes] = useState<QuestionType[]>(TYPE_ORDER);
  const [set, setSet] = useState<SetFilter>(defaultSet);
  const [order, setOrder] = useState<Order>(defaultOrder);
  const [count, setCount] = useState(defaultCount);
  const [topic, setTopic] = useState("");
  const [fresh, setFresh] = useState(false);
  const [lecturesPicked, setLecturesPicked] = useState<number[]>(lectureChoice?.map((l) => l.lecture) ?? []);
  const [session, setSession] = useState<Session | null>(null);

  const inLectures = useMemo(() => (lectureChoice ? pool.filter((q) => lecturesPicked.includes(q.lecture)) : pool), [pool, lectureChoice, lecturesPicked]);

  const topics = useMemo(() => {
    const seen: string[] = [];
    for (const q of pool) if (!seen.includes(q.topic)) seen.push(q.topic);
    return seen;
  }, [pool]);

  const matchesSet = (q: Question, s: SetFilter) => {
    const a = progress.answers[q.id];
    if (s === "unanswered") return !a;
    if (s === "wrong") return !!a && (isBad(a.result) || a.result === "partly");
    if (s === "bookmarked") return !!progress.bookmarks[q.id];
    if (s === "important") return !!q.important;
    return true;
  };

  const filtered = inLectures.filter((q) => types.includes(q.type) && (!topic || q.topic === topic) && matchesSet(q, set));
  const finalCount = count > 0 ? Math.min(count, filtered.length) : filtered.length;

  const typeCounts = useMemo(() => {
    const c: Partial<Record<QuestionType, number>> = {};
    for (const q of inLectures) c[q.type] = (c[q.type] ?? 0) + 1;
    return c;
  }, [inLectures]);

  const setCounts: Record<SetFilter, number> = {
    all: inLectures.length,
    important: inLectures.filter((q) => q.important).length,
    unanswered: inLectures.filter((q) => matchesSet(q, "unanswered")).length,
    wrong: inLectures.filter((q) => matchesSet(q, "wrong")).length,
    bookmarked: inLectures.filter((q) => matchesSet(q, "bookmarked")).length,
  };

  const start = (qs: Question[], isFresh: boolean, label: string) => {
    let list = order === "shuffle" ? shuffled(qs) : qs;
    if (count > 0) list = list.slice(0, count);
    setSession((s) => ({ questions: list, fresh: isFresh, title: label, n: (s?.n ?? 0) + 1 }));
    window.scrollTo({ top: 0 });
  };

  if (session) {
    return (
      <PracticeSession
        key={session.n}
        title={session.title}
        questions={session.questions}
        fresh={session.fresh}
        showLecture={!!lectureChoice || pool.some((q) => q.lecture !== pool[0]?.lecture)}
        onExit={() => setSession(null)}
        onRestart={(qs, f) => setSession((s) => ({ questions: qs, fresh: f, title: s?.title ?? title, n: (s?.n ?? 0) + 1 }))}
      />
    );
  }

  const toggleType = (t: QuestionType) => setTypes((ts) => (ts.includes(t) ? ts.filter((x) => x !== t) : [...ts, t]));
  const effectiveFresh = set === "wrong" ? true : fresh;
  const setLabel: Record<SetFilter, string> = {
    all: "All questions",
    important: "★ Most important",
    unanswered: "Not answered yet",
    wrong: "Wrong, missed or partly",
    bookmarked: "Flagged for review",
  };

  return (
    <div className="space-y-6">
      <section className="card p-5 sm:p-6">
        <h2 className="mb-4 text-lg font-semibold">Set up a practice session</h2>

        {lectureChoice && (
          <Field label="Lectures">
            <div className="flex flex-wrap gap-2">
              {lectureChoice.map((l) => {
                const on = lecturesPicked.includes(l.lecture);
                return (
                  <button
                    key={l.lecture}
                    type="button"
                    title={l.title}
                    aria-pressed={on}
                    onClick={() => setLecturesPicked((p) => (on ? p.filter((x) => x !== l.lecture) : [...p, l.lecture].sort((a, b) => a - b)))}
                    className={`toggle ${on ? "toggle-on" : ""}`}
                  >
                    L{l.lecture}
                  </button>
                );
              })}
              <button type="button" className="btn-ghost text-xs" onClick={() => setLecturesPicked(lectureChoice.map((l) => l.lecture))}>
                All
              </button>
              <button type="button" className="btn-ghost text-xs" onClick={() => setLecturesPicked([])}>
                None
              </button>
            </div>
          </Field>
        )}

        <Field label="Question types">
          <div className="flex flex-wrap gap-2">
            {TYPE_ORDER.filter((t) => typeCounts[t]).map((t) => (
              <button key={t} type="button" aria-pressed={types.includes(t)} onClick={() => toggleType(t)} className={`toggle ${types.includes(t) ? "toggle-on" : ""}`}>
                {TYPE_LABELS[t]} <span className="opacity-60">({typeCounts[t]})</span>
              </button>
            ))}
            <button type="button" className="btn-ghost text-xs" onClick={() => setTypes(TYPE_ORDER)}>
              All
            </button>
            {(typeCounts.short || typeCounts.essay) && (typeCounts.mcq || typeCounts.truefalse || typeCounts.multi || typeCounts.numeric) ? (
              <>
                <button type="button" className="btn-ghost text-xs" onClick={() => setTypes(["mcq", "multi", "truefalse", "numeric"])}>
                  Quizzes only
                </button>
                <button type="button" className="btn-ghost text-xs" onClick={() => setTypes(["short", "essay"])}>
                  Written only
                </button>
              </>
            ) : null}
          </div>
        </Field>

        <Field label="Which questions">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(setLabel) as SetFilter[]).filter((s) => s !== "important" || setCounts.important > 0).map((s) => (
              <button key={s} type="button" aria-pressed={set === s} onClick={() => setSet(s)} className={`toggle ${set === s ? "toggle-on" : ""}`}>
                {setLabel[s]} <span className="opacity-60">({setCounts[s]})</span>
              </button>
            ))}
          </div>
        </Field>

        {showTopics && (
          <Field label="Topic">
            <select value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full max-w-xl rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900">
              <option value="">All topics</option>
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Order">
            <div className="flex gap-2">
              <button type="button" aria-pressed={order === "inorder"} onClick={() => setOrder("inorder")} className={`toggle ${order === "inorder" ? "toggle-on" : ""}`}>
                Lecture order
              </button>
              <button type="button" aria-pressed={order === "shuffle"} onClick={() => setOrder("shuffle")} className={`toggle ${order === "shuffle" ? "toggle-on" : ""}`}>
                Shuffled
              </button>
            </div>
          </Field>
          <Field label="How many">
            <div className="flex flex-wrap gap-2">
              {[0, 10, 20, 40].map((n) => (
                <button key={n} type="button" aria-pressed={count === n} onClick={() => setCount(n)} className={`toggle ${count === n ? "toggle-on" : ""}`}>
                  {n === 0 ? "All" : n}
                </button>
              ))}
            </div>
          </Field>
        </div>

        {set !== "wrong" && set !== "unanswered" && (
          <label className="mb-1 flex cursor-pointer items-start gap-2 text-sm">
            <input type="checkbox" className="mt-0.5 h-4 w-4 accent-teal-600" checked={fresh} onChange={(e) => setFresh(e.target.checked)} />
            <span>
              <span className="font-medium">Answer again</span> - hide my earlier answers in this session (new answers replace the saved ones). Leave unticked to review earlier answers.
            </span>
          </label>
        )}
        {set === "wrong" && <p className="text-sm text-slate-500">These questions start blank so you can try them again.</p>}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" className="btn-primary px-6" disabled={finalCount === 0} onClick={() => start(filtered, effectiveFresh, title)}>
            Start {finalCount} question{finalCount === 1 ? "" : "s"}
          </button>
          {finalCount === 0 && <span className="text-sm text-slate-500">No questions match these filters.</span>}
        </div>
      </section>

      {showTopics && (
        <section className="card p-5 sm:p-6">
          <h2 className="mb-1 text-lg font-semibold">Topics</h2>
          <p className="mb-4 text-sm text-slate-500">Each topic matches a section of the PDF guide. Practise one topic at a time.</p>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {topics.map((t) => {
              const qs = pool.filter((q) => q.topic === t);
              const st = computeStats(qs, progress);
              return (
                <li key={t} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {t}
                      {qs.some((q) => q.important) && <span className="ml-2 text-xs font-normal text-amber-600">★ {qs.filter((q) => q.important).length}</span>}
                    </p>
                    <div className="mt-1.5 flex items-center gap-3">
                      <div className="w-40">
                        <ProgressBar total={st.total} good={st.good} partly={st.partly} bad={st.bad} />
                      </div>
                      <span className="text-xs text-slate-500">
                        {st.answered}/{st.total} done{st.answered ? ` · ${st.score}%` : ""}
                      </span>
                    </div>
                  </div>
                  <button type="button" className="btn-secondary self-start text-sm sm:self-auto" onClick={() => start(qs, false, `${title} › ${t}`)}>
                    Practise
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
      {children}
    </div>
  );
}

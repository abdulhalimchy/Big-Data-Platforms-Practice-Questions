"use client";

import { useEffect, useMemo, useState } from "react";
import type {
  AnswerRecord,
  EssayQuestion,
  McqQuestion,
  MultiQuestion,
  NumericQuestion,
  Question,
  Result,
  ShortQuestion,
  TrueFalseQuestion,
} from "@/lib/types";
import { TYPE_LABELS } from "@/lib/types";
import { formatNumber, gradeMulti, gradeNumeric, numericRange, parseNumber } from "@/lib/grading";
import { seededOrder } from "@/lib/shuffle";
import { Rich } from "./Rich";
import { BookIcon, FlagIcon, ImportantBadge, RESULT_LABEL } from "./ui";

interface Props {
  question: Question;
  record?: AnswerRecord;
  onAnswer: (record: AnswerRecord) => void;
  bookmarked: boolean;
  onToggleBookmark: () => void;
  showLecture?: boolean;
}

export function QuestionCard({ question: q, record, onAnswer, bookmarked, onToggleBookmark, showLecture }: Props) {
  return (
    <article className="card p-5 sm:p-7">
      <header className="mb-4 flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {q.important && <ImportantBadge />}
          <span className="chip bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200">{TYPE_LABELS[q.type]}</span>
          {showLecture && <span className="chip bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">Lecture {q.lecture}</span>}
          <span className="text-slate-500 dark:text-slate-400">{q.topic}</span>
        </div>
        <button
          type="button"
          onClick={onToggleBookmark}
          className={`flex items-center gap-1 rounded-lg p-1.5 text-xs font-medium transition ${bookmarked ? "text-rose-600 dark:text-rose-400" : "text-slate-400 hover:text-rose-600"}`}
          aria-pressed={bookmarked}
          title={bookmarked ? "Remove from review list" : "Mark for review"}
        >
          <FlagIcon filled={bookmarked} />
          <span className="hidden sm:inline">{bookmarked ? "Marked" : "Mark for review"}</span>
        </button>
      </header>

      <h2 className="mb-5 text-lg font-semibold leading-relaxed text-slate-900 sm:text-xl dark:text-slate-50">
        <Rich text={q.question} />
      </h2>

      {q.type === "mcq" && <McqBody q={q} record={record} onAnswer={onAnswer} />}
      {q.type === "multi" && <MultiBody q={q} record={record} onAnswer={onAnswer} />}
      {q.type === "truefalse" && <TrueFalseBody q={q} record={record} onAnswer={onAnswer} />}
      {q.type === "numeric" && <NumericBody q={q} record={record} onAnswer={onAnswer} />}
      {q.type === "short" && <ShortBody q={q} record={record} onAnswer={onAnswer} />}
      {q.type === "essay" && <EssayBody q={q} record={record} onAnswer={onAnswer} />}
    </article>
  );
}

type BodyProps<T> = { q: T; record?: AnswerRecord; onAnswer: (r: AnswerRecord) => void };

// ---------- keyboard helper ----------
function useKeys(handler: (e: KeyboardEvent) => void, active: boolean) {
  useEffect(() => {
    if (!active) return;
    const fn = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      handler(e);
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [handler, active]);
}

// ---------- multiple choice ----------
function McqBody({ q, record, onAnswer }: BodyProps<McqQuestion>) {
  const order = useMemo(() => seededOrder(q.options.length, q.id), [q]);
  const [picked, setPicked] = useState<number | null>(null);
  const answered = record !== undefined;
  const chosen = answered ? (record.response as number) : picked;

  const submit = () => {
    if (picked === null || answered) return;
    onAnswer({ result: picked === q.answer ? "correct" : "wrong", response: picked, at: Date.now() });
  };

  useKeys(
    (e) => {
      const n = Number(e.key);
      if (n >= 1 && n <= order.length) setPicked(order[n - 1]);
      if (e.key === "Enter") submit();
    },
    !answered,
  );

  return (
    <div>
      <ul className="space-y-2.5">
        {order.map((idx, i) => {
          let style = "border-slate-200 hover:border-teal-500 hover:bg-teal-50/50 dark:border-slate-700 dark:hover:bg-teal-950/40";
          let mark = "";
          if (answered) {
            if (idx === q.answer) {
              style = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50";
              mark = "✓";
            } else if (idx === chosen) {
              style = "border-rose-500 bg-rose-50 dark:bg-rose-950/50";
              mark = "✗";
            } else style = "border-slate-200 opacity-60 dark:border-slate-700";
          } else if (idx === picked) style = "border-teal-600 bg-teal-50 ring-2 ring-teal-600/30 dark:bg-teal-950/60";
          return (
            <li key={idx}>
              <button type="button" disabled={answered} onClick={() => setPicked(idx)} className={`option ${style}`}>
                <span className="option-key">{String.fromCharCode(65 + i)}</span>
                <span className="flex-1">
                  <Rich text={q.options[idx]} />
                </span>
                {mark && <span className={`text-lg font-bold ${mark === "✓" ? "text-emerald-600" : "text-rose-600"}`}>{mark}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {!answered && (
        <div className="mt-5 flex items-center gap-3">
          <button type="button" className="btn-primary" disabled={picked === null} onClick={submit}>
            Check answer
          </button>
          <span className="hidden text-xs text-slate-500 sm:inline">Keys: 1-{order.length} to choose, Enter to check</span>
        </div>
      )}
      {answered && (
        <Feedback
          q={q}
          correct={record.result === "correct"}
          correctText={q.options[q.answer]}
          yourText={chosen !== null && chosen !== undefined ? q.options[chosen] : undefined}
        />
      )}
    </div>
  );
}

// ---------- check all that apply ----------
function MultiBody({ q, record, onAnswer }: BodyProps<MultiQuestion>) {
  const order = useMemo(() => seededOrder(q.options.length, q.id), [q]);
  const [picked, setPicked] = useState<number[]>([]);
  const answered = record !== undefined;
  const chosen = answered ? ((record.response as number[]) ?? []) : picked;

  const toggle = (idx: number) => setPicked((p) => (p.includes(idx) ? p.filter((x) => x !== idx) : [...p, idx]));
  const submit = () => {
    if (answered || picked.length === 0) return;
    onAnswer({ result: gradeMulti(q, picked) ? "correct" : "wrong", response: picked, at: Date.now() });
  };

  useKeys(
    (e) => {
      const n = Number(e.key);
      if (n >= 1 && n <= order.length) toggle(order[n - 1]);
      if (e.key === "Enter") submit();
    },
    !answered,
  );

  const missed = answered ? q.answer.filter((i) => !chosen.includes(i)) : [];
  const extra = answered ? chosen.filter((i) => !q.answer.includes(i)) : [];

  return (
    <div>
      <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">Select every correct option, then check.</p>
      <ul className="space-y-2.5">
        {order.map((idx, i) => {
          const isRight = q.answer.includes(idx);
          const isChosen = chosen.includes(idx);
          let style = "border-slate-200 hover:border-teal-500 hover:bg-teal-50/50 dark:border-slate-700 dark:hover:bg-teal-950/40";
          let note = "";
          if (answered) {
            if (isRight && isChosen) {
              style = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50";
              note = "✓ correct";
            } else if (isRight && !isChosen) {
              style = "border-amber-500 bg-amber-50 dark:bg-amber-950/40";
              note = "missed - this is correct";
            } else if (!isRight && isChosen) {
              style = "border-rose-500 bg-rose-50 dark:bg-rose-950/50";
              note = "✗ not correct";
            } else style = "border-slate-200 opacity-60 dark:border-slate-700";
          } else if (isChosen) style = "border-teal-600 bg-teal-50 dark:bg-teal-950/60";
          return (
            <li key={idx}>
              <button type="button" disabled={answered} onClick={() => toggle(idx)} className={`option ${style}`} aria-pressed={isChosen}>
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 text-xs font-bold ${isChosen ? "border-teal-600 bg-teal-600 text-white" : "border-slate-400"}`}>
                  {isChosen ? "✓" : ""}
                </span>
                <span className="flex-1">
                  <span className="mr-2 text-xs text-slate-400">{i + 1}</span>
                  <Rich text={q.options[idx]} />
                </span>
                {note && <span className="text-xs font-semibold whitespace-nowrap">{note}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {!answered && (
        <div className="mt-5 flex items-center gap-3">
          <button type="button" className="btn-primary" disabled={picked.length === 0} onClick={submit}>
            Check answer
          </button>
          <span className="text-sm text-slate-500">{picked.length} selected</span>
        </div>
      )}
      {answered && (
        <Feedback
          q={q}
          correct={record.result === "correct"}
          correctList={q.answer.map((i) => q.options[i])}
          extraNote={
            record.result === "wrong"
              ? [missed.length ? `You missed ${missed.length} correct option${missed.length > 1 ? "s" : ""}.` : "", extra.length ? `You ticked ${extra.length} wrong option${extra.length > 1 ? "s" : ""}.` : ""]
                  .filter(Boolean)
                  .join(" ")
              : undefined
          }
        />
      )}
    </div>
  );
}

// ---------- true / false ----------
function TrueFalseBody({ q, record, onAnswer }: BodyProps<TrueFalseQuestion>) {
  const answered = record !== undefined;
  const chosen = answered ? (record.response as boolean) : undefined;
  const answer = (v: boolean) => {
    if (answered) return;
    onAnswer({ result: v === q.answer ? "correct" : "wrong", response: v, at: Date.now() });
  };
  useKeys(
    (e) => {
      if (e.key === "t" || e.key === "T" || e.key === "1") answer(true);
      if (e.key === "f" || e.key === "F" || e.key === "2") answer(false);
    },
    !answered,
  );
  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        {[true, false].map((v) => {
          let style = "border-slate-200 hover:border-teal-500 hover:bg-teal-50/50 dark:border-slate-700 dark:hover:bg-teal-950/40";
          if (answered) {
            if (v === q.answer) style = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50";
            else if (v === chosen) style = "border-rose-500 bg-rose-50 dark:bg-rose-950/50";
            else style = "border-slate-200 opacity-60 dark:border-slate-700";
          }
          return (
            <button key={String(v)} type="button" disabled={answered} onClick={() => answer(v)} className={`option justify-center py-4 text-base font-semibold ${style}`}>
              {v ? "True" : "False"}
            </button>
          );
        })}
      </div>
      {!answered && <p className="mt-3 hidden text-xs text-slate-500 sm:block">Keys: T for True, F for False</p>}
      {answered && (
        <Feedback q={q} correct={record.result === "correct"} correctText={q.answer ? "True" : "False"} yourText={chosen === undefined ? undefined : chosen ? "True" : "False"} />
      )}
    </div>
  );
}

// ---------- calculation ----------
function NumericBody({ q, record, onAnswer }: BodyProps<NumericQuestion>) {
  const [text, setText] = useState("");
  const answered = record !== undefined;
  const value = parseNumber(text);
  const submit = () => {
    if (answered || value === null) return;
    onAnswer({ result: gradeNumeric(q, value) ? "correct" : "wrong", response: value, at: Date.now() });
  };
  const [lo, hi] = numericRange(q);
  const unit = q.unit ? ` ${q.unit}` : "";
  return (
    <div>
      {!answered ? (
        <form
          className="flex flex-wrap items-center gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <input
            inputMode="decimal"
            autoComplete="off"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type your answer"
            className="w-48 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-lg outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/30 dark:border-slate-600 dark:bg-slate-900"
            aria-label="Your numeric answer"
          />
          {q.unit && <span className="text-slate-600 dark:text-slate-300">{q.unit}</span>}
          <button type="submit" className="btn-primary" disabled={value === null}>
            Check answer
          </button>
          {text && value === null && <span className="text-sm text-rose-600">Please type a number</span>}
        </form>
      ) : null}
      {answered && (
        <Feedback
          q={q}
          correct={record.result === "correct"}
          correctText={`${formatNumber(q.answer)}${unit}`}
          yourText={record.response !== undefined && record.response !== null ? `${formatNumber(record.response as number)}${unit}` : undefined}
          extraNote={q.tolerance > 0 ? `Accepted range: ${formatNumber(lo)} - ${formatNumber(hi)}${unit} (±${Math.round(q.tolerance * 100)}%).` : "Exact answer required."}
          explanationLabel="Working"
        />
      )}
    </div>
  );
}

// ---------- self-rated (short + essay) ----------
const RATINGS: { r: Result; label: string; style: string }[] = [
  { r: "got", label: "Got it", style: "bg-emerald-600 hover:bg-emerald-700 text-white" },
  { r: "partly", label: "Partly", style: "bg-amber-400 hover:bg-amber-500 text-slate-900" },
  { r: "missed", label: "Missed it", style: "bg-rose-600 hover:bg-rose-700 text-white" },
];

function RateBar({ current, onRate, hint }: { current?: Result; onRate: (r: Result) => void; hint?: string }) {
  return (
    <div className="mt-5 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
      <p className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-200">
        {current ? "Your rating (you can change it):" : "Compare with the model answer. How did you do?"}
        {hint && <span className="ml-1 font-normal text-slate-500"> {hint}</span>}
      </p>
      <div className="flex flex-wrap gap-2">
        {RATINGS.map(({ r, label, style }) => (
          <button key={r} type="button" onClick={() => onRate(r)} className={`btn ${style} ${current && current !== r ? "opacity-40" : ""} ${current === r ? "ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-900" : ""}`}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

function ShortBody({ q, record, onAnswer }: BodyProps<ShortQuestion>) {
  const [text, setText] = useState((record?.response as string) ?? "");
  const [revealed, setRevealed] = useState(record !== undefined);
  const show = revealed || record !== undefined;
  return (
    <div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        readOnly={record !== undefined}
        rows={4}
        placeholder="Write your answer here (optional), then reveal the model answer."
        className="w-full rounded-xl border border-slate-300 bg-white p-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/30 dark:border-slate-600 dark:bg-slate-900"
        aria-label="Your answer"
      />
      {!show && (
        <button type="button" className="btn-primary mt-3" onClick={() => setRevealed(true)}>
          Show model answer
        </button>
      )}
      {show && (
        <>
          <div className="mt-4 rounded-xl border-l-4 border-teal-600 bg-teal-50 p-4 dark:bg-teal-950/40">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-teal-800 dark:text-teal-300">Model answer</p>
            <p className="leading-relaxed">
              <Rich text={q.answer} />
            </p>
          </div>
          <Reference q={q} />
          <RateBar current={record?.result} onRate={(r) => onAnswer({ result: r, response: text, at: Date.now() })} />
        </>
      )}
    </div>
  );
}

function EssayBody({ q, record, onAnswer }: BodyProps<EssayQuestion>) {
  const [text, setText] = useState((record?.response as string) ?? "");
  const [revealed, setRevealed] = useState(record !== undefined);
  const [covered, setCovered] = useState<number[]>(record?.covered ?? []);
  const show = revealed || record !== undefined;
  const toggle = (i: number) => setCovered((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i]));
  const ratio = covered.length / q.answer.length;
  const suggestion = ratio >= 0.8 ? "Got it" : ratio >= 0.4 ? "Partly" : "Missed it";
  return (
    <div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        readOnly={record !== undefined}
        rows={8}
        placeholder="Write your answer (key points are enough), then reveal the model answer."
        className="w-full rounded-xl border border-slate-300 bg-white p-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/30 dark:border-slate-600 dark:bg-slate-900"
        aria-label="Your answer"
      />
      {!show && (
        <button type="button" className="btn-primary mt-3" onClick={() => setRevealed(true)}>
          Show model answer
        </button>
      )}
      {show && (
        <>
          <div className="mt-4 rounded-xl border-l-4 border-teal-600 bg-teal-50 p-4 dark:bg-teal-950/40">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-teal-800 dark:text-teal-300">Model answer - tick the points you covered</p>
            <ul className="space-y-2">
              {q.answer.map((pt, i) => (
                <li key={i}>
                  <label className="flex cursor-pointer gap-3 leading-relaxed">
                    <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-teal-600" checked={covered.includes(i)} onChange={() => toggle(i)} />
                    <span>
                      <Rich text={pt} />
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
          <Reference q={q} />
          <RateBar
            current={record?.result}
            hint={`You covered ${covered.length} of ${q.answer.length} points - suggestion: ${suggestion}.`}
            onRate={(r) => onAnswer({ result: r, response: text, covered, at: Date.now() })}
          />
        </>
      )}
    </div>
  );
}

// ---------- feedback for auto-graded questions ----------
function Feedback({
  q,
  correct,
  correctText,
  correctList,
  yourText,
  extraNote,
  explanationLabel = "Explanation",
}: {
  q: Question;
  correct: boolean;
  correctText?: string;
  correctList?: string[];
  yourText?: string;
  extraNote?: string;
  explanationLabel?: string;
}) {
  return (
    <div className={`mt-5 rounded-xl border p-4 sm:p-5 ${correct ? "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40" : "border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40"}`} role="status">
      <p className={`mb-2 text-base font-bold ${correct ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"}`}>
        {correct ? `✓ ${RESULT_LABEL.correct}!` : "✗ Not quite"}
      </p>
      {!correct && (
        <div className="mb-3 space-y-1.5 text-sm">
          {yourText !== undefined && (
            <p>
              <span className="font-semibold">Your answer: </span>
              <Rich text={yourText} />
            </p>
          )}
          {correctText !== undefined && (
            <p>
              <span className="font-semibold text-emerald-700 dark:text-emerald-300">Correct answer: </span>
              <Rich text={correctText} />
            </p>
          )}
          {correctList && (
            <div>
              <p className="font-semibold text-emerald-700 dark:text-emerald-300">Correct options:</p>
              <ul className="ml-5 list-disc">
                {correctList.map((c, i) => (
                  <li key={i}>
                    <Rich text={c} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
      {extraNote && <p className="mb-2 text-sm text-slate-600 dark:text-slate-300">{extraNote}</p>}
      {q.explanation && (
        <p className="text-sm leading-relaxed">
          <span className="font-semibold">{explanationLabel}: </span>
          <Rich text={q.explanation} />
        </p>
      )}
      <Reference q={q} compact />
    </div>
  );
}

function Reference({ q, compact }: { q: Question; compact?: boolean }) {
  return (
    <p className={`flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 ${compact ? "mt-3" : "mt-3"}`}>
      <BookIcon />
      <span>
        <span className="font-semibold">Reference:</span> Lecture {q.lecture} › {q.ref ?? q.topic}
        <span className="text-slate-400"> (same section{q.ref ? "s" : ""} in the PDF guide)</span>
      </span>
    </p>
  );
}

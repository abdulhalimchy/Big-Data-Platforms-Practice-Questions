"use client";

import { useState } from "react";
import type { Result } from "@/lib/types";

export function ProgressBar({ value, good, partly, bad, total }: { value?: number; good?: number; partly?: number; bad?: number; total?: number }) {
  if (total !== undefined && total > 0) {
    const pct = (n = 0) => `${(n / total) * 100}%`;
    return (
      <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" aria-hidden>
        <div className="bg-emerald-500" style={{ width: pct(good) }} />
        <div className="bg-amber-400" style={{ width: pct(partly) }} />
        <div className="bg-rose-500" style={{ width: pct(bad) }} />
      </div>
    );
  }
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" aria-hidden>
      <div className="h-full bg-teal-600" style={{ width: `${value ?? 0}%` }} />
    </div>
  );
}

/** Two-step button: first click asks for confirmation. */
export function ConfirmButton({ label, confirmLabel = "Yes, reset", onConfirm, className = "" }: { label: string; confirmLabel?: string; onConfirm: () => void; className?: string }) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} className={`btn-ghost text-rose-700 dark:text-rose-400 ${className}`}>
        {label}
      </button>
    );
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-2 text-sm">
      <span className="text-slate-600 dark:text-slate-300">Are you sure? This cannot be undone.</span>
      <button
        type="button"
        className="btn bg-rose-600 text-white hover:bg-rose-700"
        onClick={() => {
          onConfirm();
          setAsking(false);
        }}
      >
        {confirmLabel}
      </button>
      <button type="button" className="btn-ghost" onClick={() => setAsking(false)}>
        Cancel
      </button>
    </span>
  );
}

export const RESULT_STYLE: Record<Result, string> = {
  correct: "bg-emerald-500 text-white border-emerald-500",
  got: "bg-emerald-500 text-white border-emerald-500",
  partly: "bg-amber-400 text-slate-900 border-amber-400",
  wrong: "bg-rose-500 text-white border-rose-500",
  missed: "bg-rose-500 text-white border-rose-500",
};

export const RESULT_LABEL: Record<Result, string> = {
  correct: "Correct",
  got: "Got it",
  partly: "Partly",
  wrong: "Wrong",
  missed: "Missed",
};

export function StarIcon({ filled, className = "h-5 w-5" }: { filled: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <path strokeLinejoin="round" d="M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.85L12 16.9l-5.25 2.75 1-5.85L3.5 9.7l5.9-.9L12 3.5z" />
    </svg>
  );
}

export function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5v-15zM4 20.5A2.5 2.5 0 016.5 18H20v3H6.5A2.5 2.5 0 014 20.5z" />
    </svg>
  );
}

/** Personal "mark for review" flag */
export function FlagIcon({ filled, className = "h-5 w-5" }: { filled: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 21V4m0 0h11.5l-1.8 4 1.8 4H5" />
    </svg>
  );
}

/** Badge for the most important exam questions */
export function ImportantBadge({ compact }: { compact?: boolean }) {
  return (
    <span className="chip inline-flex items-center gap-1 bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200" title="One of the most important questions for the exam">
      <StarIcon filled className="h-3.5 w-3.5" />
      {!compact && "Most important"}
    </span>
  );
}

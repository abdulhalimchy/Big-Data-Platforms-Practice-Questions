import type { Metadata } from "next";
import { cheatsheet, lectures } from "@/data";
import { answerLines } from "@/lib/answers";
import { TYPE_LABELS } from "@/lib/types";
import { Rich } from "@/components/Rich";
import { PrintButton } from "@/components/PrintButton";

export const metadata: Metadata = { title: "Cheat sheet - Exam Practice" };

export default function CheatSheetPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <h1 className="text-2xl font-bold sm:text-3xl">Cheat sheet</h1>
        <p className="text-slate-600 dark:text-slate-300">
          The key facts and formulas of every lecture, plus the answers to the ★ most important questions. Read it before the exam, or print it.
        </p>
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          {lectures.map((l) => (
            <a key={l.lecture} href={`#lecture-${l.lecture}`} className="toggle" title={l.title}>
              L{l.lecture}
            </a>
          ))}
          <span className="ml-auto">
            <PrintButton />
          </span>
        </div>
      </header>

      {lectures.map((l) => {
        const cs = cheatsheet[String(l.lecture)];
        const important = l.questions.filter((q) => q.important);
        return (
          <section key={l.lecture} id={`lecture-${l.lecture}`} className={`card scroll-mt-20 p-5 sm:p-7 print:border-0 print:p-0 print:shadow-none ${l.lecture > 1 ? "print:break-before-page" : ""}`}>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">Lecture {l.lecture}</p>
            <h2 className="mb-4 text-xl font-bold leading-snug">{l.title}</h2>

            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Key facts</h3>
            <ul className="mb-5 ml-5 list-disc space-y-1.5 text-sm leading-relaxed">
              {cs?.facts.map((f, i) => (
                <li key={i}>
                  <Rich text={f} />
                </li>
              ))}
            </ul>

            {cs && cs.formulas.length > 0 && (
              <div className="mb-5 rounded-xl border-l-4 border-blue-500 bg-blue-50 p-4 dark:bg-blue-950/40">
                <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-blue-800 dark:text-blue-300">Formulas & numbers</h3>
                <ul className="space-y-1 font-mono text-sm">
                  {cs.formulas.map((f, i) => (
                    <li key={i}>
                      <Rich text={f} />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">★ Most important questions - answers</h3>
            <ol className="space-y-3 text-sm">
              {important.map((q, i) => {
                const lines = answerLines(q);
                return (
                  <li key={q.id} className="break-inside-avoid rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                    <p className="font-medium">
                      <span className="mr-1 text-amber-600">{i + 1}.</span> <Rich text={q.question} />
                      <span className="ml-2 text-xs font-normal text-slate-400">{TYPE_LABELS[q.type]}</span>
                    </p>
                    <div className="mt-1.5 text-emerald-800 dark:text-emerald-300">
                      {lines.length === 1 ? (
                        <p>
                          <span className="font-semibold">Answer: </span>
                          <Rich text={lines[0]} />
                        </p>
                      ) : (
                        <>
                          <p className="font-semibold">Answer:</p>
                          <ul className="ml-5 list-disc space-y-0.5">
                            {lines.map((x, j) => (
                              <li key={j}>
                                <Rich text={x} />
                              </li>
                            ))}
                          </ul>
                        </>
                      )}
                    </div>
                    {q.explanation && (q.type === "numeric" || q.type === "truefalse" || q.type === "mcq") && (
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        <Rich text={q.explanation} />
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}

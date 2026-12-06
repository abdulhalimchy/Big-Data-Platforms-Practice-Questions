import type { Metadata } from "next";
import { allQuestions, lectures } from "@/data";
import { Practice } from "@/components/Practice";

export const metadata: Metadata = { title: "Mixed quiz - Exam Practice" };

export default function MixedPage() {
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold sm:text-3xl">Mixed quiz</h1>
      <p className="mb-6 text-slate-600 dark:text-slate-300">Questions from several lectures, shuffled - like a real exam. Pick the lectures and question types you want.</p>
      <Practice
        pool={allQuestions}
        title="Mixed quiz"
        lectureChoice={lectures.map((l) => ({ lecture: l.lecture, title: l.title }))}
        defaultOrder="shuffle"
        defaultCount={20}
      />
    </div>
  );
}

import type { Metadata } from "next";
import { importantQuestions, lectures } from "@/data";
import { ImportantView } from "@/components/ImportantView";

export const metadata: Metadata = { title: "Most important questions - Exam Practice" };

export default function ImportantPage() {
  return <ImportantView questions={importantQuestions} lectures={lectures.map((l) => ({ lecture: l.lecture, title: l.title }))} />;
}

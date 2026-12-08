import type { Metadata } from "next";
import { lectures, writtenQuestions } from "@/data";
import { WrittenView } from "@/components/WrittenView";

export const metadata: Metadata = { title: "Written practice - Exam Practice" };

export default function WrittenPage() {
  return <WrittenView questions={writtenQuestions} lectures={lectures.map((l) => ({ lecture: l.lecture, title: l.title }))} />;
}

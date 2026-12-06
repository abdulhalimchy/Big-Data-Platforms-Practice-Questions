import type { Metadata } from "next";
import { allQuestions } from "@/data";
import { ReviewView } from "@/components/ReviewView";

export const metadata: Metadata = { title: "Review - Exam Practice" };

export default function ReviewPage() {
  return <ReviewView questions={allQuestions} />;
}

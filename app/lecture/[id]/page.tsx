import { notFound } from "next/navigation";
import { getLecture, lectures } from "@/data";
import { LectureView } from "@/components/LectureView";

export const dynamicParams = false;

export function generateStaticParams() {
  return lectures.map((l) => ({ id: String(l.lecture) }));
}

export async function generateMetadata(props: PageProps<"/lecture/[id]">) {
  const { id } = await props.params;
  const l = getLecture(Number(id));
  return { title: l ? `Lecture ${l.lecture}: ${l.title} - Exam Practice` : "Lecture" };
}

export default async function LecturePage(props: PageProps<"/lecture/[id]">) {
  const { id } = await props.params;
  const lecture = getLecture(Number(id));
  if (!lecture) notFound();
  const prev = getLecture(lecture.lecture - 1);
  const next = getLecture(lecture.lecture + 1);
  return (
    <LectureView
      lecture={lecture}
      prev={prev ? { lecture: prev.lecture, title: prev.title } : null}
      next={next ? { lecture: next.lecture, title: next.title } : null}
    />
  );
}

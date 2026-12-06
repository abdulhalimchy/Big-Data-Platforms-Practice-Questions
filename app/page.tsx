import { lectures } from "@/data";
import { Dashboard } from "@/components/Dashboard";

export default function Home() {
  const items = lectures.map((l) => ({
    lecture: l.lecture,
    title: l.title,
    summary: l.summary,
    ids: l.questions.map((q) => q.id),
    types: l.questions.reduce<Record<string, number>>((acc, q) => ({ ...acc, [q.type]: (acc[q.type] ?? 0) + 1 }), {}),
  }));
  return <Dashboard items={items} />;
}

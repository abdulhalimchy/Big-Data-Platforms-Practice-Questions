import { Fragment } from "react";

/**
 * Renders question text with light formatting:
 * x^(...) and x^2 become superscripts, "->" becomes an arrow.
 */
export function Rich({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  const re = /\^\(([^)]*)\)|\^(-?[\w.]+)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  const clean = text.replace(/->/g, "→").replace(/<=/g, "≤").replace(/>=/g, "≥");
  while ((m = re.exec(clean))) {
    parts.push(<Fragment key={k++}>{clean.slice(last, m.index)}</Fragment>);
    parts.push(<sup key={k++}>{m[1] ?? m[2]}</sup>);
    last = m.index + m[0].length;
  }
  parts.push(<Fragment key={k++}>{clean.slice(last)}</Fragment>);
  return <>{parts}</>;
}

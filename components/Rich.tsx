import { Fragment } from "react";

/**
 * Renders question text with light formatting:
 * **bold**, x^(...) and x^2 as superscripts, "->" as an arrow.
 */
export function Rich({ text }: { text: string }) {
  const clean = text.replace(/->/g, "→").replace(/<=/g, "≤").replace(/>=/g, "≥");
  const pieces = clean.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {pieces.map((p, i) =>
        p.startsWith("**") && p.endsWith("**") && p.length > 4 ? (
          <strong key={i}>
            <Sup text={p.slice(2, -2)} />
          </strong>
        ) : (
          <Sup key={i} text={p} />
        ),
      )}
    </>
  );
}

function Sup({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  const re = /\^\(([^)]*)\)|\^(-?[\w.]+)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    parts.push(<Fragment key={k++}>{text.slice(last, m.index)}</Fragment>);
    parts.push(<sup key={k++}>{m[1] ?? m[2]}</sup>);
    last = m.index + m[0].length;
  }
  parts.push(<Fragment key={k++}>{text.slice(last)}</Fragment>);
  return <>{parts}</>;
}

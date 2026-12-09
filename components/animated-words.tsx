import { Fragment } from "react";

export function AnimatedWords({ text }: { text: string }) {
  const words = text.split(/\s+/);
  const step = Math.min(38, 900 / Math.max(words.length - 1, 1));

  return words.map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="folio-word" style={{ animationDelay: `${Math.round(i * step)}ms` }}>{word}</span>
    </Fragment>
  ));
}

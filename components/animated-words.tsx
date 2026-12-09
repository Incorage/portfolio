import { Fragment } from "react";

export function AnimatedWords({ text }: { text: string }) {
  return text.split(/\s+/).map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="folio-word" style={{ animationDelay: `${Math.min(i, 24) * 56}ms` }}>{word}</span>
    </Fragment>
  ));
}

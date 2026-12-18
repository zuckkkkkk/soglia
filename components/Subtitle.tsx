"use client";

type Props = { words: string[]; shown: number; keyLine?: boolean };

/** Sottotitolo che compare parola per parola mentre la voce parla. */
export default function Subtitle({ words, shown, keyLine }: Props) {
  const text = words.join(" ");
  return (
    <p className={"sub" + (keyLine ? " key" : "")} aria-live="polite" aria-label={text}>
      <span aria-hidden="true">
        {keyLine && shown > 0 ? "«" : ""}
        {words.slice(0, shown).map((w, i) => (
          <span key={i} className={"w" + (i === shown - 1 && shown < words.length ? " new" : "")}>
            {w}
            {i < shown - 1 ? " " : ""}
          </span>
        ))}
        {keyLine && shown >= words.length && words.length ? "»" : ""}
      </span>
    </p>
  );
}

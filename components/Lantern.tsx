"use client";

// Lanterna di carta disegnata a caratteri. La fiamma è l'asterisco al centro.

const ART = [
  "    _|_    ",
  "   (___)   ",
  "  /     \\  ",
  " |   *   | ",
  " |       | ",
  "  \\_____/  ",
  "   (___)   ",
];

type Props = {
  level?: number; // 0..1
  ms?: number; // durata della transizione della luce
  ring?: boolean;
  onPress?: () => void;
  label?: string;
};

export default function Lantern({ level = 0.55, ms = 2000, ring = false, onPress, label }: Props) {
  const glow = 0.25 + level * 0.9;
  const scale = 0.85 + level * 0.45;
  const art = (
    <pre aria-hidden="true">
      {ART.map((row, i) => {
        const j = row.indexOf("*");
        if (j < 0) return row + "\n";
        return (
          <span key={i}>
            {row.slice(0, j)}
            <span className="flame">*</span>
            {row.slice(j + 1)}
            {"\n"}
          </span>
        );
      })}
    </pre>
  );
  const cls = "lantern" + (ring ? " ringed" : "") + (onPress ? " press" : "");
  const inner = (
    <>
      <span
        className="glow"
        style={{ opacity: glow, transform: `scale(${scale})`, transitionDuration: `${ms}ms, ${ms}ms`, transitionTimingFunction: "ease-in-out" }}
      />
      <span className="ring" />
      {art}
    </>
  );
  if (onPress)
    return (
      <button
        type="button"
        className={cls}
        onClick={onPress}
        aria-label={label ?? "Tocca la lanterna"}
        style={{ background: "none", border: 0, padding: 0, font: "inherit", color: "inherit" }}
      >
        {inner}
      </button>
    );
  return <div className={cls}>{inner}</div>;
}

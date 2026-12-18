"use client";

import { useEffect, useRef, useState } from "react";

const CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%*+=";

/** Etichetta che, quando cambia, si "decodifica" lettera per lettera. */
export default function Scramble({ text, className }: { text: string; className?: string }) {
  const [out, setOut] = useState(text);
  const prev = useRef(text);

  useEffect(() => {
    if (prev.current === text) return;
    prev.current = text;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOut(text);
      return;
    }
    const start = performance.now();
    const dur = 650;
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / dur);
      const fixed = Math.floor(text.length * k);
      let s = "";
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        s += i < fixed || c === " " || c === "·" ? c : CH[(Math.random() * CH.length) | 0];
      }
      setOut(s);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [text]);

  return (
    <div className={className} aria-label={text}>
      <span aria-hidden="true">{out}</span>
    </div>
  );
}

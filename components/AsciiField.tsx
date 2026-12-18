"use client";

import { useEffect, useRef } from "react";

// Sfondo animato fatto di caratteri: una nebbia ASCII che si muove piano,
// qualche stella, il disturbo nei cambi scena e la luce bianca del finale.

type Props = { white?: boolean; glitchAt?: number; calm?: boolean };

const RAMP = " .·:-=+*%#";
const GLITCH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#%&*+=<>/\\|:;·$?!";
const STARS = "*+°·";

// rumore a valori, semplice e veloce
function makeNoise(seed = 7) {
  const p = new Uint8Array(512);
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const perm = Array.from({ length: 256 }, (_, i) => i).sort(() => rnd() - 0.5);
  for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
  const val = (x: number, y: number) => p[(p[x & 255] + y) & 511] / 255;
  const sm = (t: number) => t * t * (3 - 2 * t);
  const n2 = (x: number, y: number) => {
    const xi = Math.floor(x),
      yi = Math.floor(y);
    const xf = x - xi,
      yf = y - yi;
    const a = val(xi, yi),
      b = val(xi + 1, yi),
      c = val(xi, yi + 1),
      d = val(xi + 1, yi + 1);
    const u = sm(xf),
      v = sm(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  return (x: number, y: number) => (n2(x, y) * 0.6 + n2(x * 2.1, y * 2.1) * 0.28 + n2(x * 4.3, y * 4.3) * 0.12);
}

export default function AsciiField({ white = false, glitchAt = 0, calm = false }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ white, glitchAt, calm });
  live.current = { white, glitchAt, calm };

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const g = cv.getContext("2d");
    if (!g) return;
    const noise = makeNoise(11);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0,
      H = 0,
      cw = 8,
      ch = 22,
      cols = 0,
      rows = 0;
    const font = 13;
    let stars: { x: number; y: number; c: string; ph: number }[] = [];
    let wMix = live.current.white ? 1 : 0;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = Math.floor(W * dpr);
      cv.height = Math.floor(H * dpr);
      cv.style.width = W + "px";
      cv.style.height = H + "px";
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.font = `${font}px "JetBrains Mono", ui-monospace, monospace`;
      g.textBaseline = "top";
      cw = g.measureText("M").width || 7.8;
      ch = Math.round(font * 1.95);
      cols = Math.ceil(W / cw) + 1;
      rows = Math.ceil(H / ch) + 1;
      stars = Array.from({ length: Math.round((W * H) / 26000) + 8 }, () => ({
        x: Math.random() * W,
        y: Math.random() * H * 0.8,
        c: STARS[Math.floor(Math.random() * STARS.length)],
        ph: Math.random() * Math.PI * 2,
      }));
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let last = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const fps = reduce ? 3 : 16;
      if (now - last < 1000 / fps) return;
      last = now;
      const t = now / 1000;
      const { white, glitchAt, calm } = live.current;
      wMix += ((white ? 1 : 0) - wMix) * 0.06;
      const gAge = Date.now() - glitchAt;
      const gOn = gAge >= 0 && gAge < 850;

      // fondo: dal nero-blu al crema
      const lerp = (a: number, b: number) => Math.round(a + (b - a) * wMix);
      g.fillStyle = `rgb(${lerp(9, 251)},${lerp(12, 247)},${lerp(17, 238)})`;
      g.fillRect(0, 0, W, H);

      const cx = W / 2;
      const quiet = calm ? 0.55 : 1;
      for (let r = 0; r < rows; r++) {
        const y = r * ch;
        const ny = r / rows;
        for (let c = 0; c < cols; c++) {
          const x = c * cw;
          if (gOn && Math.random() < 1 - gAge / 850) {
            const amber = Math.random() < 0.09;
            g.fillStyle = amber ? "rgba(233,151,63,0.9)" : `rgba(150,165,185,${0.45 * (1 - wMix)})`;
            g.fillText(GLITCH[(Math.random() * GLITCH.length) | 0], x, y);
            continue;
          }
          const nx = c / cols;
          const dxn = Math.abs(nx - 0.5) * 2; // 0 al centro, 1 ai bordi
          let v = noise(c * 0.075 + t * 0.045, r * 0.19 - t * 0.022) * 0.9;
          v += ny * ny * 0.62; // più denso in basso
          v += dxn * dxn * 0.34; // e ai lati
          // colonna centrale più sgombra, così testo e lanterna si leggono bene
          const colClear = Math.max(0, 1 - dxn / 0.66);
          const bottom = ny > 0.84 ? (ny - 0.84) / 0.16 : 0;
          v -= colClear * 0.7 * (1 - bottom);
          v -= Math.exp(-((nx - 0.5) ** 2) / 0.02 - ((ny - 0.3) ** 2) / 0.05) * 0.4; // radura intorno alla lanterna
          v -= 0.6;
          v *= quiet;
          if (v <= 0.02) continue;
          const lv = Math.min(RAMP.length - 1, Math.floor(v * 1.55 * RAMP.length));
          if (lv <= 0) continue;
          const a = (0.09 + (lv / RAMP.length) * 0.34) * (1 - wMix * 0.75);
          g.fillStyle = wMix > 0.5 ? `rgba(170,155,130,${a * 0.6})` : `rgba(122,140,163,${a})`;
          g.fillText(RAMP[lv], x, y);
        }
      }

      // velo sulla colonna del testo, così si legge anche sopra la nebbia
      if (!gOn) {
        const half = Math.min(330, W * 0.46);
        const veil = g.createLinearGradient(cx - half - 60, 0, cx + half + 60, 0);
        const bg = `rgba(${lerp(9, 251)},${lerp(12, 247)},${lerp(17, 238)},`;
        veil.addColorStop(0, bg + "0)");
        veil.addColorStop(0.18, bg + "0.62)");
        veil.addColorStop(0.82, bg + "0.62)");
        veil.addColorStop(1, bg + "0)");
        g.fillStyle = veil;
        g.fillRect(cx - half - 60, 0, (half + 60) * 2, H);
      }

      // stelle
      if (!gOn) {
        for (const s of stars) {
          // niente stelle sopra il testo
          if (Math.abs(s.x - cx) < Math.min(260, W * 0.36) && s.y > 90) continue;
          const a = (0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.9 + s.ph))) * (1 - wMix);
          if (a < 0.03) continue;
          g.fillStyle = `rgba(235,240,246,${a})`;
          g.fillText(s.c, s.x, s.y);
        }
      }
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}
    />
  );
}

// Disegni a mano libera: tratti normalizzati (0..1), compressi per viaggiare dentro un link.

export type Stroke = [number, number][];

const MAX_POINTS = 700;

/** Tiene solo i punti abbastanza distanti, e al massimo MAX_POINTS in tutto. */
export function simplify(strokes: Stroke[]): Stroke[] {
  const out: Stroke[] = [];
  let total = 0;
  for (const s of strokes) {
    const keep: Stroke = [];
    for (const p of s) {
      const last = keep[keep.length - 1];
      if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.012) keep.push(p);
    }
    if (s.length && keep[keep.length - 1] !== s[s.length - 1]) keep.push(s[s.length - 1]);
    if (keep.length < 2) continue;
    if (total + keep.length > MAX_POINTS) break;
    total += keep.length;
    out.push(keep);
  }
  return out;
}

function toB64Url(bytes: Uint8Array) {
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64Url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

/** [n tratti] poi per ogni tratto [n punti] [x y]... con coordinate a 1 byte. */
export function encodeDrawing(strokes: Stroke[]): string {
  const s = simplify(strokes).filter((t) => t.length <= 255);
  const bytes: number[] = [Math.min(255, s.length)];
  for (const t of s.slice(0, 255)) {
    bytes.push(t.length);
    for (const [x, y] of t) bytes.push(Math.round(Math.max(0, Math.min(1, x)) * 255), Math.round(Math.max(0, Math.min(1, y)) * 255));
  }
  return toB64Url(Uint8Array.from(bytes));
}

export function decodeDrawing(s?: string | null): Stroke[] | null {
  if (!s) return null;
  try {
    const b = fromB64Url(s);
    let i = 0;
    const n = b[i++];
    const out: Stroke[] = [];
    for (let k = 0; k < n && i < b.length; k++) {
      const m = b[i++];
      const t: Stroke = [];
      for (let j = 0; j < m && i + 1 < b.length; j++) t.push([b[i++] / 255, b[i++] / 255]);
      if (t.length > 1) out.push(t);
    }
    return out.length ? out : null;
  } catch {
    return null;
  }
}

/** Percorso SVG in un riquadro size x size. */
export function svgPath(strokes: Stroke[], size = 100): string {
  return strokes
    .map((t) => t.map(([x, y], i) => `${i ? "L" : "M"}${(x * size).toFixed(1)} ${(y * size).toFixed(1)}`).join(""))
    .join("");
}

export function drawOnCanvas(g: CanvasRenderingContext2D, strokes: Stroke[], x: number, y: number, size: number, color = "#e9973f", width = 4) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.shadowColor = "rgba(233,151,63,0.7)";
  g.shadowBlur = width * 2.5;
  for (const t of strokes) {
    g.beginPath();
    t.forEach(([px, py], i) => (i ? g.lineTo(x + px * size, y + py * size) : g.moveTo(x + px * size, y + py * size)));
    g.stroke();
  }
  g.restore();
}

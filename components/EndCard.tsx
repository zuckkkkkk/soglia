"use client";

import Link from "next/link";
import { useState } from "react";
import { keyLink, type KeyGift } from "@/lib/key";
import type { Answers } from "@/lib/engine";
import { FIGURE, LUOGHI, type Mode } from "@/lib/types";
import { decodeDrawing, drawOnCanvas, encodeDrawing, svgPath, type Stroke } from "@/lib/drawing";

type Props = {
  n: number;
  porta: "prima" | "seconda";
  mode: Mode;
  nome: string;
  answers: Answers;
  drawing?: Stroke[] | null;
  luogo?: string;
  figura?: string;
  received?: KeyGift | null;
  onAgain: () => void;
};

const nothing = "(niente, stavolta)";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function EndCard({ n, porta, mode, nome, answers, drawing, luogo, figura, received, onAgain }: Props) {
  const [toast, setToast] = useState("");
  const [link, setLink] = useState("");
  const flash = (t: string) => {
    setToast(t);
    setTimeout(() => setToast(""), 2400);
  };

  const left = answers.lasciato;
  const disegno = drawing?.length ? encodeDrawing(drawing) : undefined;
  const receivedDrawing = decodeDrawing(received?.disegno);

  const shareKey = async () => {
    if (!left) return;
    const url = keyLink({ chiave: left, da: nome, disegno });
    setLink(url);
    const text = `Una chiave per te, da ${nome}. Ti aspetta davanti a una porta: chiudi gli occhi e aprila.`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Una chiave per te", text, url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      flash("Link copiato");
    } catch {
      /* resta visibile il link qui sotto */
    }
  };

  const savePostcard = async () => {
    const blob = await drawPostcard({ n, porta, nome, answers, received, drawing: drawing ?? null, luogo, figura });
    if (!blob) return flash("Non riesco a creare l'immagine");
    const file = new File([blob], `soglia-passaggio-${n}.png`, { type: "image/png" });
    const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
    if (nav.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: `Soglia · passaggio ${n}` });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    flash("Cartolina salvata");
  };

  const wa = left
    ? `https://wa.me/?text=${encodeURIComponent(
        `Una chiave per te, da ${nome}. Ti aspetta davanti a una porta: chiudi gli occhi e aprila. ${keyLink({ chiave: left, da: nome, disegno })}`
      )}`
    : "";

  return (
    <div className="card">
      <div className="label">PASSAGGIO № {n}</div>
      <div className="name">{nome}</div>
      {drawing && drawing.length > 0 && (
        <svg className="drawing" viewBox="0 0 100 100" aria-label={porta === "prima" ? "La porta che hai disegnato" : "Il tuo disegno"}>
          <path d={svgPath(drawing, 100)} />
        </svg>
      )}

      {received && (
        <>
          <div className="k">La chiave che hai ricevuto</div>
          <div className="v amber">
            «{received.chiave}»{received.da ? ` — da ${received.da}` : ""}
          </div>
          {receivedDrawing && (
            <svg className="drawing" viewBox="0 0 100 100" style={{ width: "min(36vw,140px)", opacity: 0.8 }} aria-label="Il disegno ricevuto">
              <path d={svgPath(receivedDrawing, 100)} />
            </svg>
          )}
        </>
      )}
      {luogo && LUOGHI[luogo] && (
        <>
          <div className="k">Dall&apos;altra parte</div>
          <div className="v">{cap(LUOGHI[luogo].label)}{figura && FIGURE[figura] ? `, e ${FIGURE[figura].label}` : ""}</div>
        </>
      )}
      {figura && FIGURE[figura] && answers.incontro && (
        <>
          <div className="k">{FIGURE[figura].chiede} {mode === "gruppo" ? "avete detto" : "hai detto"}</div>
          <div className="v amber">«{answers.incontro}»</div>
        </>
      )}
      {porta === "prima" ? (
        <>
          <div className="k">{mode === "gruppo" ? "Cosa vi ha sorpreso" : "Cosa ti ha sorpreso"}</div>
          <div className="v">{answers.sorpresa || nothing}</div>
        </>
      ) : (
        <>
          <div className="k">{mode === "gruppo" ? "Cosa avete trovato" : "Cosa hai trovato"}</div>
          <div className="v">{answers.trovato || nothing}</div>
        </>
      )}
      <div className="k">{mode === "gruppo" ? "Cosa avete lasciato" : "Cosa hai lasciato"}</div>
      <div className="v">{left || nothing}</div>

      <div className="actions">
        {left && (
          <button type="button" className="btn boxed" onClick={shareKey}>
            Manda la chiave a un amico
          </button>
        )}
        {left && (
          <a className="btn ghost" href={wa} target="_blank" rel="noreferrer">
            oppure via WhatsApp
          </a>
        )}
        {link && (
          <p className="small" style={{ overflowWrap: "anywhere", maxWidth: 420 }}>
            {link}
          </p>
        )}
        <button type="button" className="btn" onClick={savePostcard}>
          Salva la cartolina
        </button>
        <button type="button" className="btn ink" onClick={onAgain}>
          Gioca ancora
        </button>
        {porta === "prima" ? (
          <Link href="/seconda-porta/" className="btn ghost">
            la seconda porta →
          </Link>
        ) : (
          <Link href="/passaggio/" className="btn ghost">
            la prima porta →
          </Link>
        )}
      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

/* ---------- cartolina in PNG ---------- */

async function drawPostcard(o: {
  n: number;
  porta: "prima" | "seconda";
  nome: string;
  answers: Answers;
  received?: KeyGift | null;
  drawing: Stroke[] | null;
  luogo?: string;
  figura?: string;
}): Promise<Blob | null> {
  try {
    await document.fonts?.ready;
  } catch {
    /* niente */
  }
  const W = 1080,
    H = 1350;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d");
  if (!g) return null;
  const mono = '"JetBrains Mono", ui-monospace, monospace';
  g.fillStyle = "#090c11";
  g.fillRect(0, 0, W, H);

  // nebbia di caratteri in basso
  g.font = `22px ${mono}`;
  const ramp = " .·:-=+*%#";
  for (let y = 0; y < H; y += 40) {
    for (let x = 0; x < W; x += 14) {
      const v = (y / H) ** 2 * 1.1 + Math.random() * 0.35 - 0.62;
      if (v <= 0.03) continue;
      const lv = Math.min(ramp.length - 1, Math.floor(v * 1.6 * ramp.length));
      g.fillStyle = `rgba(122,140,163,${0.06 + lv * 0.025})`;
      g.fillText(ramp[lv], x, y);
    }
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(235,240,246,${0.2 + Math.random() * 0.5})`;
    g.fillText("*+°·"[(Math.random() * 4) | 0], Math.random() * W, Math.random() * H * 0.6);
  }

  // alone e lanterna
  const grd = g.createRadialGradient(W / 2, 300, 10, W / 2, 300, 260);
  grd.addColorStop(0, "rgba(233,151,63,0.45)");
  grd.addColorStop(1, "rgba(233,151,63,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, W, 640);
  if (o.drawing && o.drawing.length) {
    drawOnCanvas(g, o.drawing, W / 2 - 170, 150, 340, "#e9973f", 7);
  } else {
    g.font = `30px ${mono}`;
    g.fillStyle = "#e9973f";
    g.textAlign = "left";
    const art = ["    _|_    ", "   (___)   ", "  /     \\  ", " |   *   | ", " |       | ", "  \\_____/  ", "   (___)   "];
    const aw = g.measureText(art[0]).width;
    art.forEach((r, i) => g.fillText(r, (W - aw) / 2, 190 + i * 40));
  }

  g.textAlign = "center";
  g.font = `28px ${mono}`;
  g.fillStyle = "#e9973f";
  g.fillText(`SOGLIA · ${o.porta === "prima" ? "LA PRIMA PORTA" : "LA SECONDA PORTA"} · № ${o.n}`, W / 2, 110);

  g.fillStyle = "#e8ecf1";
  g.font = `bold 64px ${mono}`;
  g.fillText(o.nome.slice(0, 26), W / 2, 590);

  let y = 690;
  const block = (k: string, v: string, amber = false) => {
    g.font = `26px ${mono}`;
    g.fillStyle = "#8a97a8";
    g.fillText(k.toUpperCase(), W / 2, y);
    y += 50;
    g.font = `${amber ? "italic " : ""}32px ${mono}`;
    g.fillStyle = amber ? "#e9973f" : "#e8ecf1";
    for (const line of wrap(g, v, 860).slice(0, 4)) {
      g.fillText(line, W / 2, y);
      y += 46;
    }
    y += 34;
  };
  if (o.received) block("La chiave ricevuta", `«${o.received.chiave}»`, true);
  if (o.luogo && LUOGHI[o.luogo]) block("Dall'altra parte", cap(LUOGHI[o.luogo].label) + (o.figura && FIGURE[o.figura] ? `, e ${FIGURE[o.figura].label}` : ""));
  if (o.porta === "prima") block("Cosa mi ha sorpreso", o.answers.sorpresa || nothing);
  else block("Cosa ho trovato", o.answers.trovato || nothing);
  block("Cosa ho lasciato", o.answers.lasciato || nothing);

  g.fillStyle = "rgba(9,12,17,0.85)";
  g.fillRect(W / 2 - 220, H - 96, 440, 52);
  g.font = `22px ${mono}`;
  g.fillStyle = "#8a97a8";
  g.fillText(new Date().toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" }), W / 2, H - 60);

  return new Promise((r) => cv.toBlob((b) => r(b), "image/png"));
}

function wrap(g: CanvasRenderingContext2D, text: string, max: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (g.measureText(t).width > max && cur) {
      lines.push(cur);
      cur = w;
    } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

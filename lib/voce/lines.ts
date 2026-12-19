// Ogni battuta del copione ha un id stabile: "copione:scena:indice".
// Il server genera la voce solo per queste battute, mai per testo libero.

import { primaPorta, secondaPorta } from "../script";
import { FIGURE, LUOGHI, fill, hasFreeVars, needs, pick, type Mode, type Script } from "../types";

export type ScriptKey = "prima" | "seconda" | "seconda-da";
export type Vars = { nome?: string; chiave?: string; da?: string; luogo?: string; figura?: string };

export const SAMPLE_ID = "prova";
const SAMPLE_TEXT = "Ciao. Sono il Custode della lanterna. Ti accompagno io, fino alla porta.";

export function scriptFor(key: ScriptKey): Script {
  if (key === "prima") return primaPorta;
  return secondaPorta(key === "seconda-da");
}

export function scriptKeyOf(porta: "prima" | "seconda", hasFrom: boolean): ScriptKey {
  return porta === "prima" ? "prima" : hasFrom ? "seconda-da" : "seconda";
}

export function lineId(key: ScriptKey, sceneId: string, beatIdx: number) {
  return `${key}:${sceneId}:${beatIdx}`;
}

const clean = (s: unknown, max: number) =>
  typeof s === "string"
    ? s
        .replace(/[\u0000-\u001f\u007f<>{}&]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, max)
    : undefined;

export function cleanVars(v: unknown): Vars {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const luogo = typeof o.luogo === "string" && o.luogo in LUOGHI ? o.luogo : undefined;
  const figura = typeof o.figura === "string" && o.figura in FIGURE ? o.figura : undefined;
  return { nome: clean(o.nome, 60), chiave: clean(o.chiave, 300), da: clean(o.da, 60), luogo, figura };
}

export type Resolved = { text: string; tone: string; prev?: string; next?: string; dynamic: boolean };

export function resolveLine(id: string, mode: Mode, vars: Vars): Resolved | null {
  if (id === SAMPLE_ID) return { text: SAMPLE_TEXT, tone: "caldo, accogliente", dynamic: false };
  const [key, sceneId, idxRaw] = id.split(":");
  if (!["prima", "seconda", "seconda-da"].includes(key)) return null;
  const sc = scriptFor(key as ScriptKey).scenes.find((s) => s.id === sceneId);
  const idx = Number(idxRaw);
  if (!sc || !Number.isInteger(idx)) return null;
  const beat = sc.beats[idx];
  if (!beat || !("say" in beat)) return null;
  const ctx = { mode, nome: vars.nome || "viaggiatore", chiave: vars.chiave || "", da: vars.da || "qualcuno", luogo: vars.luogo, figura: vars.figura };
  const text = fill(pick(beat.say, mode), ctx);
  if (!text) return null;
  const sayAt = (j: number) => {
    const b = sc.beats[j];
    return b && "say" in b ? fill(pick(b.say, mode), ctx) : undefined;
  };
  return {
    text,
    tone: sc.tone ?? "calmo e vicino",
    prev: sayAt(idx - 1),
    next: sayAt(idx + 1),
    dynamic: hasFreeVars(beat.say),
  };
}

/**
 * Tutte le battute che si possono preparare in anticipo: quelle fisse e quelle che
 * dipendono solo dalle scelte (luogo, figura), una per ogni combinazione.
 */
export function preparable(key: ScriptKey): { id: string; vars: Vars }[] {
  const out: { id: string; vars: Vars }[] = [];
  for (const sc of scriptFor(key).scenes) {
    sc.beats.forEach((b, i) => {
      if (!("say" in b) || hasFreeVars(b.say)) return;
      const id = lineId(key, sc.id, i);
      const n = needs(b.say);
      const luoghi = n.luogo ? Object.keys(LUOGHI) : [undefined];
      const figure = n.figura ? Object.keys(FIGURE) : [undefined];
      for (const luogo of luoghi) for (const figura of figure) out.push({ id, vars: { luogo, figura } });
    });
  }
  return out;
}

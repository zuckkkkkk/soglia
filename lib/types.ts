// Tipi del copione. Ogni battuta può avere una versione per chi gioca da solo (s)
// e una per chi gioca in compagnia (p). I segnaposto {nome}, {chiave}, {da}, {eco}, {dono}
// vengono sostituiti durante la partita.

export type Mode = "solo" | "gruppo";

export type Line = string | { s: string; p: string };

/** Suoni d'ambiente che restano accesi per tutta la scena. */
export type Amb = "drone" | "room" | "wind" | "clock" | "heart" | "crackle" | "pad" | "rain" | "forest" | "sea";

/** Effetti puntuali. inhale/exhale durano `ms`. */
export type Fx = "brighten" | "dim" | "white" | "unwhite" | "inhale" | "exhale" | "steps" | "whoosh";

export type Beat =
  | { say: Line; hold?: number; key?: boolean }
  | { pause: number }
  | { fx: Fx; ms?: number };

export type ChoiceKey = "luogo" | "figura";
export type ChoiceOption = { value: string; label: Line; goto: string };

export type Ask =
  | { type: "name"; label: string }
  | { type: "door"; label: string; yes: string; no: string }
  | { type: "touch"; label: string; title: Line; button: string }
  | { type: "question"; label: string; field: AnswerField; title: Line }
  | { type: "choice"; label: string; key: ChoiceKey; title: Line; options: ChoiceOption[] }
  | { type: "seek"; label: string; title: Line }
  | { type: "draw"; label: string; title: Line }
  | { type: "knock"; label: string; title: Line }
  | { type: "knob"; label: string; title: Line }
  | { type: "blow"; label: string; title: Line };

export type AnswerField = "sorpresa" | "lasciato" | "trovato" | "incontro";

export type Ending = "card" | "notToday";

export type Scene = {
  id: string;
  title: string;
  beats: Beat[];
  ask?: Ask;
  next?: string;
  end?: Ending;
  /** scena fuori dal percorso principale (rami) */
  branch?: boolean;
  /** ambiente sonoro della scena; se manca, resta quello di prima */
  amb?: Amb[];
  /** quanto riverbero sulla voce (0..1) */
  reverb?: number;
  /** indicazione di tono per la voce sintetica */
  tone?: string;
};

export type Script = {
  id: "prima" | "seconda";
  title: string;
  scenes: Scene[];
};

export type Ctx = {
  mode: Mode;
  nome: string;
  chiave?: string;
  da?: string;
  luogo?: string;
  figura?: string;
};

/* ---------- frasi che dipendono dalle scelte ---------- */

export const LUOGHI: Record<string, { label: string; eco: Line }> = {
  pioggia: {
    label: "una città sotto la pioggia",
    eco: { s: "Hai ancora la pioggia tra i capelli.", p: "Avete ancora la pioggia tra i capelli." },
  },
  bosco: {
    label: "un bosco pieno di lanterne",
    eco: { s: "Hai una foglia impigliata nei vestiti.", p: "Avete delle foglie impigliate nei vestiti." },
  },
  mare: {
    label: "una spiaggia, di notte",
    eco: { s: "Hai la sabbia sulle scarpe, e l'odore del mare addosso.", p: "Avete la sabbia sulle scarpe, e l'odore del mare addosso." },
  },
  mio: {
    label: "un posto che conosce solo chi c'è stato",
    eco: { s: "Hai addosso l'odore di un posto che conosci solo tu.", p: "Avete addosso l'odore di un posto che conoscete solo voi." },
  },
};

export const FIGURE: Record<string, { label: string; dono: string; chiede: string }> = {
  bambino: {
    label: "un bambino con un aquilone",
    dono: "il filo dell'aquilone, con la luce in cima",
    chiede: "Al bambino dell'aquilone",
  },
  vecchia: {
    label: "una vecchia che vende chiavi",
    dono: "una chiave tiepida, con la luce dentro",
    chiede: "Alla venditrice di chiavi",
  },
  volpe: {
    label: "una volpe con gli occhi accesi",
    dono: "la luce della volpe, sospesa sul palmo",
    chiede: "Alla volpe",
  },
};

export function pick(line: Line, mode: Mode): string {
  if (typeof line === "string") return line;
  return mode === "gruppo" ? line.p : line.s;
}

export type FillCtx = Pick<Ctx, "nome" | "chiave" | "da" | "luogo" | "figura"> & { mode?: Mode };

export function fill(text: string, ctx: FillCtx): string {
  const mode = ctx.mode ?? "solo";
  const eco = ctx.luogo && LUOGHI[ctx.luogo] ? pick(LUOGHI[ctx.luogo].eco, mode) : "";
  const dono = ctx.figura && FIGURE[ctx.figura] ? FIGURE[ctx.figura].dono : "una piccola luce";
  return text
    .replaceAll("{nome}", ctx.nome || "viaggiatore")
    .replaceAll("{chiave}", ctx.chiave || "")
    .replaceAll("{da}", ctx.da || "qualcuno")
    .replaceAll("{eco}", eco)
    .replaceAll("{dono}", dono)
    .replace(/\s+/g, " ")
    .trim();
}

export function render(line: Line, ctx: Ctx): string {
  return fill(pick(line, ctx.mode), ctx);
}

const raw = (line: Line) => (typeof line === "string" ? line : line.s + line.p);

/** La battuta contiene segnaposto. */
export function hasVars(line: Line): boolean {
  return /\{(nome|chiave|da|eco|dono)\}/.test(raw(line));
}

/** La battuta contiene testo scelto liberamente da chi gioca (nome, chiave). */
export function hasFreeVars(line: Line): boolean {
  return /\{(nome|chiave|da)\}/.test(raw(line));
}

export function needs(line: Line): { nome: boolean; luogo: boolean; figura: boolean } {
  const r = raw(line);
  return { nome: r.includes("{nome}"), luogo: r.includes("{eco}"), figura: r.includes("{dono}") };
}

/** "Luna, Remo, Gufo" -> "Luna, Remo e Gufo" */
export function joinNames(raw: string): string {
  const parts = raw
    .split(/[,;\n]+|\s+e\s+/i)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length <= 1) return parts[0] ?? "";
  return parts.slice(0, -1).join(", ") + " e " + parts[parts.length - 1];
}

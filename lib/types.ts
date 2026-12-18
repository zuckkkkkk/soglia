// Tipi del copione. Ogni battuta può avere una versione per chi gioca da solo (s)
// e una per chi gioca in compagnia (p). I segnaposto {nome}, {chiave}, {da}
// vengono sostituiti durante la partita.

export type Mode = "solo" | "gruppo";

export type Line = string | { s: string; p: string };

export type Beat =
  | { say: Line; hold?: number; key?: boolean }
  | { pause: number }
  | { fx: "brighten" | "dim" | "white" | "unwhite" };

export type Ask =
  | { type: "name"; label: string }
  | { type: "door"; label: string; yes: string; no: string }
  | { type: "touch"; label: string; title: Line; button: string }
  | { type: "question"; label: string; field: AnswerField; title: Line };

export type AnswerField = "sorpresa" | "lasciato" | "trovato";

export type Ending = "card" | "notToday";

export type Scene = {
  id: string;
  title: string;
  beats: Beat[];
  ask?: Ask;
  next?: string;
  end?: Ending;
  /** scena fuori dal percorso principale (ramo) */
  branch?: boolean;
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
};

export function pick(line: Line, mode: Mode): string {
  if (typeof line === "string") return line;
  return mode === "gruppo" ? line.p : line.s;
}

export function fill(text: string, ctx: Ctx): string {
  return text
    .replaceAll("{nome}", ctx.nome || "viaggiatore")
    .replaceAll("{chiave}", ctx.chiave || "")
    .replaceAll("{da}", ctx.da || "qualcuno");
}

export function render(line: Line, ctx: Ctx): string {
  return fill(pick(line, ctx.mode), ctx);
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

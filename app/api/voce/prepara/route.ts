import { NextResponse } from "next/server";
import { pickVoice, prepare, provider } from "@/lib/voce/server";
import type { ScriptKey } from "@/lib/voce/lines";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Avvia in sottofondo la generazione delle battute fisse di un copione. */
export async function POST(req: Request) {
  if (!provider()) return NextResponse.json({ error: "no-provider" }, { status: 503 });
  const b = (await req.json().catch(() => ({}))) as { key?: string; mode?: string; voice?: string };
  const key: ScriptKey = b.key === "seconda" || b.key === "seconda-da" ? b.key : "prima";
  const mode = b.mode === "gruppo" ? "gruppo" : "solo";
  const voice = await pickVoice(b.voice);
  return NextResponse.json(await prepare(key, mode, voice));
}

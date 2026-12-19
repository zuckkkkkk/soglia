import { NextResponse } from "next/server";
import { cleanVars, resolveLine } from "@/lib/voce/lines";
import { pickVoice, provider, synthLine } from "@/lib/voce/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Genera (o recupera dalla cache) la voce di una battuta del copione. */
export async function POST(req: Request) {
  if (!provider()) return NextResponse.json({ error: "no-provider" }, { status: 503 });
  let body: { id?: unknown; mode?: unknown; vars?: unknown; voice?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "json" }, { status: 400 });
  }
  const id = typeof body.id === "string" ? body.id.slice(0, 80) : "";
  const mode = body.mode === "gruppo" ? "gruppo" : "solo";
  const line = resolveLine(id, mode, cleanVars(body.vars));
  if (!line) return NextResponse.json({ error: "battuta" }, { status: 400 });
  const voice = await pickVoice(typeof body.voice === "string" ? body.voice : undefined);
  const ip = (req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "local").split(",")[0].trim();
  const out = await synthLine(line.text, { voice, tone: line.tone, prev: line.prev, next: line.next, dynamic: line.dynamic, ip });
  if ("error" in out) return NextResponse.json({ error: out.error }, { status: out.status });
  return NextResponse.json({ src: `/api/voce/file/${out.hash}/`, words: out.meta.words, dur: out.meta.dur, text: line.text });
}

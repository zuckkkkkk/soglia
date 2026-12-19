import { NextResponse } from "next/server";
import { defaultVoice, listVoices, provider } from "@/lib/voce/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Dice al client se c'è una voce sintetica e quali voci si possono scegliere. */
export async function GET() {
  const p = provider();
  if (!p) return NextResponse.json({ provider: null });
  return NextResponse.json({ provider: p, voices: await listVoices(), default: await defaultVoice() });
}

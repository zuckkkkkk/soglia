import { readAudio } from "@/lib/voce/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Serve l'audio dalla cache. Il nome del file è l'hash del contenuto: si può tenere in cache per sempre. */
export async function GET(_req: Request, { params }: { params: Promise<{ hash: string }> }) {
  const { hash } = await params;
  const a = await readAudio(hash);
  if (!a) return new Response("not found", { status: 404 });
  return new Response(new Uint8Array(a.buf), {
    headers: {
      "Content-Type": a.mime,
      "Content-Length": String(a.buf.length),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}

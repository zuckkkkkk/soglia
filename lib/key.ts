// La "chiave" che si lascia a un amico viaggia dentro il link, codificata.
// Nessun server: chi riceve il link apre la seconda porta con quella chiave.

export type KeyGift = { chiave: string; da?: string };

function toB64Url(s: string) {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64Url(s: string) {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeKey(k: KeyGift): string {
  return toB64Url(JSON.stringify({ c: k.chiave.slice(0, 400), d: k.da?.slice(0, 60) }));
}

export function decodeKey(s: string | null): KeyGift | null {
  if (!s) return null;
  try {
    const o = JSON.parse(fromB64Url(s)) as { c?: unknown; d?: unknown };
    if (typeof o.c !== "string" || !o.c.trim()) return null;
    return { chiave: o.c.trim().slice(0, 400), da: typeof o.d === "string" ? o.d.slice(0, 60) : undefined };
  } catch {
    return null;
  }
}

export function keyLink(k: KeyGift): string {
  const base = typeof window !== "undefined" ? window.location.origin : "";
  return `${base}/seconda-porta/?k=${encodeKey(k)}`;
}

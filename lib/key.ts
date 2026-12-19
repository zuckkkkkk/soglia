// La "chiave" che si lascia a un amico viaggia dentro il link, codificata.
// Nessun server: chi riceve il link apre la seconda porta con quella chiave (e il disegno, se c'è).

export type KeyGift = { chiave: string; da?: string; disegno?: string };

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
  return toB64Url(JSON.stringify({ c: k.chiave.slice(0, 300), d: k.da?.slice(0, 60), g: k.disegno?.slice(0, 2400) }));
}

export function decodeKey(s: string | null): KeyGift | null {
  if (!s) return null;
  try {
    const o = JSON.parse(fromB64Url(s)) as { c?: unknown; d?: unknown; g?: unknown };
    if (typeof o.c !== "string" || !o.c.trim()) return null;
    return {
      chiave: o.c.trim().slice(0, 300),
      da: typeof o.d === "string" ? o.d.slice(0, 60) : undefined,
      disegno: typeof o.g === "string" ? o.g.slice(0, 2400) : undefined,
    };
  } catch {
    return null;
  }
}

export function keyLink(k: KeyGift): string {
  const base = typeof window !== "undefined" ? window.location.origin : "";
  return `${base}/seconda-porta/?k=${encodeKey(k)}`;
}

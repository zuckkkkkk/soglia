// Voce sintetica lato server: ElevenLabs (consigliato) o OpenAI, con cache su disco.
// Ogni battuta si genera una volta sola e poi si serve dal disco.
// Solo codice server: non importarlo dai componenti client.

import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { resolveLine, staticLineIds, type ScriptKey, type Vars } from "./lines";
import type { Mode } from "../types";

export type Provider = "elevenlabs" | "openai" | "mock";
export type VoiceOption = { id: string; name: string; note?: string };
export type Timing = { s: number; e: number }[];
export type Meta = { mime: string; words: Timing | null; dur: number | null };

const env = (k: string) => process.env[k]?.trim() || undefined;

export function provider(): Provider | null {
  const forced = env("VOCE_PROVIDER") as Provider | undefined;
  if (forced === "mock") return "mock";
  if (forced === "elevenlabs" && env("ELEVENLABS_API_KEY")) return "elevenlabs";
  if (forced === "openai" && env("OPENAI_API_KEY")) return "openai";
  if (env("ELEVENLABS_API_KEY")) return "elevenlabs";
  if (env("OPENAI_API_KEY")) return "openai";
  return null;
}

const CACHE = path.resolve(/*turbopackIgnore: true*/ env("VOCE_CACHE_DIR") ?? ".voce-cache");
const EL_MODEL = () => env("ELEVENLABS_MODEL") ?? "eleven_multilingual_v2";
const OA_MODEL = () => env("OPENAI_TTS_MODEL") ?? "gpt-4o-mini-tts";
const EL_DEFAULT_VOICE = "JBFqnCBsd6RMkjVDRZzb"; // voce premade "George", narratore caldo

/* ---------------- voci disponibili ---------------- */

const OPENAI_VOICES: VoiceOption[] = [
  { id: "cedar", name: "Cedar", note: "maschile, naturale" },
  { id: "marin", name: "Marin", note: "femminile, naturale" },
  { id: "ash", name: "Ash", note: "maschile" },
  { id: "onyx", name: "Onyx", note: "maschile, profonda" },
  { id: "sage", name: "Sage", note: "femminile" },
  { id: "ballad", name: "Ballad", note: "maschile, morbida" },
  { id: "verse", name: "Verse" },
  { id: "coral", name: "Coral" },
  { id: "alloy", name: "Alloy" },
];

let voicesCache: { at: number; list: VoiceOption[] } | null = null;

export async function listVoices(): Promise<VoiceOption[]> {
  const p = provider();
  if (p === "mock") return [{ id: "mock", name: "Voce di prova" }];
  if (p === "openai") return OPENAI_VOICES;
  if (p !== "elevenlabs") return [];
  if (voicesCache && Date.now() - voicesCache.at < 10 * 60_000) return voicesCache.list;
  let list: VoiceOption[] = [];
  try {
    const r = await fetch("https://api.elevenlabs.io/v1/voices", {
      headers: { "xi-api-key": env("ELEVENLABS_API_KEY")! },
      cache: "no-store",
    });
    if (r.ok) {
      const j = (await r.json()) as {
        voices?: { voice_id: string; name: string; category?: string; labels?: Record<string, string> }[];
      };
      list = (j.voices ?? []).map((v) => {
        const l = v.labels ?? {};
        const note = [l.language, l.accent, l.gender, l.description ?? l.descriptive, l.use_case ?? l.use_case]
          .filter(Boolean)
          .join(", ");
        return { id: v.voice_id, name: v.name, note: note || v.category };
      });
      const it = (v: VoiceOption) => /ital|it\b/i.test(v.note ?? "") || /ital/i.test(v.name);
      list.sort((a, b) => Number(it(b)) - Number(it(a)));
    }
  } catch {
    /* rete o chiave non valida: si usa solo la voce di default */
  }
  const def = env("ELEVENLABS_VOICE_ID") ?? EL_DEFAULT_VOICE;
  if (!list.some((v) => v.id === def)) list.unshift({ id: def, name: env("ELEVENLABS_VOICE_ID") ? "Voce scelta" : "George", note: "predefinita" });
  voicesCache = { at: Date.now(), list };
  return list;
}

export async function defaultVoice(): Promise<string> {
  const p = provider();
  if (p === "mock") return "mock";
  if (p === "openai") return env("OPENAI_TTS_VOICE") ?? "cedar";
  return env("ELEVENLABS_VOICE_ID") ?? EL_DEFAULT_VOICE;
}

export async function pickVoice(requested?: string): Promise<string> {
  if (requested) {
    const list = await listVoices();
    if (list.some((v) => v.id === requested)) return requested;
  }
  return defaultVoice();
}

/* ---------------- cache ---------------- */

function hashOf(p: Provider, voice: string, text: string, tone: string) {
  const model = p === "elevenlabs" ? EL_MODEL() : p === "openai" ? OA_MODEL() : "mock";
  const extra = p === "openai" ? tone : env("ELEVENLABS_SPEED") ?? "";
  return createHash("sha256").update(JSON.stringify([p, model, voice, text, extra, 2])).digest("hex");
}

async function readMeta(hash: string): Promise<Meta | null> {
  try {
    return JSON.parse(await fs.readFile(path.join(CACHE, hash + ".json"), "utf8")) as Meta;
  } catch {
    return null;
  }
}

export async function readAudio(hash: string): Promise<{ buf: Buffer; mime: string } | null> {
  if (!/^[a-f0-9]{64}$/.test(hash)) return null;
  const meta = await readMeta(hash);
  if (!meta) return null;
  try {
    const buf = await fs.readFile(path.join(CACHE, hash + (meta.mime === "audio/wav" ? ".wav" : ".mp3")));
    return { buf, mime: meta.mime };
  } catch {
    return null;
  }
}

async function writeCache(hash: string, audio: Buffer, meta: Meta) {
  await fs.mkdir(CACHE, { recursive: true });
  await fs.writeFile(path.join(CACHE, hash + (meta.mime === "audio/wav" ? ".wav" : ".mp3")), audio);
  await fs.writeFile(path.join(CACHE, hash + ".json"), JSON.stringify(meta));
}

/* ---------------- limiti ---------------- */

let running = 0;
const queue: (() => void)[] = [];
async function slot<T>(fn: () => Promise<T>): Promise<T> {
  if (running >= 3) await new Promise<void>((r) => queue.push(r));
  running++;
  try {
    return await fn();
  } finally {
    running--;
    queue.shift()?.();
  }
}

const perIp = new Map<string, number[]>();
let day = { key: "", n: 0 };

/** Limite per le battute con nome o chiave (testo scelto da chi gioca). */
export function allowDynamic(ip: string): boolean {
  const now = Date.now();
  const today = new Date().toISOString().slice(0, 10);
  if (day.key !== today) day = { key: today, n: 0 };
  const cap = Number(env("VOCE_LIMITE_GIORNO") ?? 400);
  if (day.n >= cap) return false;
  const list = (perIp.get(ip) ?? []).filter((t) => now - t < 3600_000);
  if (list.length >= Number(env("VOCE_LIMITE_ORA_IP") ?? 40)) return false;
  list.push(now);
  perIp.set(ip, list);
  day.n++;
  return true;
}

/* ---------------- sintesi ---------------- */

const inflight = new Map<string, Promise<{ hash: string; meta: Meta }>>();

export type SynthOut = { hash: string; meta: Meta; cached: boolean };

export async function synthLine(
  text: string,
  opts: { voice: string; tone: string; prev?: string; next?: string; dynamic: boolean; ip: string }
): Promise<SynthOut | { error: string; status: number }> {
  const p = provider();
  if (!p) return { error: "no-provider", status: 503 };
  const hash = hashOf(p, opts.voice, text, opts.tone);
  const cached = await readMeta(hash);
  if (cached) return { hash, meta: cached, cached: true };
  if (opts.dynamic && !allowDynamic(opts.ip)) return { error: "limite", status: 429 };
  let job = inflight.get(hash);
  if (!job) {
    job = slot(async () => {
      const out = await generate(p, text, opts);
      await writeCache(hash, out.audio, out.meta);
      return { hash, meta: out.meta };
    }).finally(() => inflight.delete(hash));
    inflight.set(hash, job);
  }
  try {
    const r = await job;
    return { ...r, cached: false };
  } catch (e) {
    console.error("[voce]", (e as Error).message);
    return { error: "generazione", status: 502 };
  }
}

async function generate(
  p: Provider,
  text: string,
  o: { voice: string; tone: string; prev?: string; next?: string }
): Promise<{ audio: Buffer; meta: Meta }> {
  if (p === "elevenlabs") return elevenlabs(text, o);
  if (p === "openai") return openai(text, o);
  return mock(text);
}

async function elevenlabs(text: string, o: { voice: string; prev?: string; next?: string }) {
  const model = EL_MODEL();
  const body: Record<string, unknown> = {
    text,
    model_id: model,
    voice_settings: {
      stability: Number(env("ELEVENLABS_STABILITY") ?? 0.5),
      similarity_boost: 0.8,
      style: Number(env("ELEVENLABS_STYLE") ?? 0.15),
      use_speaker_boost: true,
      speed: Number(env("ELEVENLABS_SPEED") ?? 0.94),
    },
  };
  if (!/multilingual_v2/.test(model)) body.language_code = "it";
  if (!/v3/.test(model)) {
    if (o.prev) body.previous_text = o.prev;
    if (o.next) body.next_text = o.next;
  }
  const r = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(o.voice)}/with-timestamps?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: { "xi-api-key": env("ELEVENLABS_API_KEY")!, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    }
  );
  if (!r.ok) throw new Error(`ElevenLabs ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const j = (await r.json()) as {
    audio_base64: string;
    alignment?: { characters: string[]; character_start_times_seconds: number[]; character_end_times_seconds: number[] } | null;
  };
  const audio = Buffer.from(j.audio_base64, "base64");
  const a = j.alignment;
  let words: Timing | null = null;
  let dur: number | null = null;
  if (a && a.characters?.length) {
    dur = a.character_end_times_seconds[a.character_end_times_seconds.length - 1] ?? null;
    words = wordTimes(text, a.characters.join(""), a.character_start_times_seconds, a.character_end_times_seconds);
  }
  return { audio, meta: { mime: "audio/mpeg", words, dur } };
}

/** Tempi per parola (nello stesso ordine di text.split(/\s+/)). */
function wordTimes(text: string, chars: string, starts: number[], ends: number[]): Timing | null {
  const words = text.split(/\s+/).filter(Boolean);
  const out: Timing = [];
  let pos = 0;
  for (const w of words) {
    const at = chars.indexOf(w, pos);
    if (at < 0) return null;
    const endIdx = Math.min(at + w.length - 1, ends.length - 1);
    out.push({ s: starts[at] ?? 0, e: ends[endIdx] ?? starts[at] ?? 0 });
    pos = at + w.length;
  }
  return out;
}

async function openai(text: string, o: { voice: string; tone: string }) {
  const instructions =
    "Sei il Custode della lanterna, la voce di un gioco che si ascolta a occhi chiusi. " +
    "Parli in italiano madrelingua, accento neutro, senza inflessioni straniere. " +
    "Voce calda, morbida, vicina al microfono; ritmo lento, pause naturali, mai teatrale, mai da speaker pubblicitario. " +
    `Tono di questa battuta: ${o.tone}.`;
  const r = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: { Authorization: `Bearer ${env("OPENAI_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: OA_MODEL(), voice: o.voice, input: text, instructions, response_format: "mp3" }),
  });
  if (!r.ok) throw new Error(`OpenAI ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return { audio: Buffer.from(await r.arrayBuffer()), meta: { mime: "audio/mpeg", words: null, dur: null } };
}

/** Voce finta per i test: un tono morbido per parola, con i tempi giusti. */
async function mock(text: string) {
  const sr = 16000;
  const words = text.split(/\s+/).filter(Boolean);
  const timing: Timing = [];
  let t = 0.15;
  for (const w of words) {
    const d = 0.12 + w.replace(/[^\p{L}\p{N}]/gu, "").length * 0.055;
    timing.push({ s: t, e: t + d });
    t += d + (/[.,:;?!…]$/.test(w) ? 0.22 : 0.05);
  }
  const dur = t + 0.2;
  const n = Math.floor(dur * sr);
  const pcm = Buffer.alloc(n * 2);
  for (const [i, wt] of timing.entries()) {
    const f = 180 + (i % 5) * 22;
    for (let k = Math.floor(wt.s * sr); k < Math.floor(wt.e * sr) && k < n; k++) {
      const x = (k - wt.s * sr) / ((wt.e - wt.s) * sr);
      const env = Math.sin(Math.PI * x);
      pcm.writeInt16LE(Math.round(Math.sin((2 * Math.PI * f * k) / sr) * env * 5000), k * 2);
    }
  }
  const head = Buffer.alloc(44);
  head.write("RIFF", 0);
  head.writeUInt32LE(36 + pcm.length, 4);
  head.write("WAVE", 8);
  head.write("fmt ", 12);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(1, 22);
  head.writeUInt32LE(sr, 24);
  head.writeUInt32LE(sr * 2, 28);
  head.writeUInt16LE(2, 32);
  head.writeUInt16LE(16, 34);
  head.write("data", 36);
  head.writeUInt32LE(pcm.length, 40);
  await new Promise((r) => setTimeout(r, 120));
  return { audio: Buffer.concat([head, pcm]), meta: { mime: "audio/wav", words: timing, dur } };
}

/* ---------------- preparazione in anticipo ---------------- */

const preparing = new Set<string>();

/** Genera in sottofondo tutte le battute fisse di un copione che non sono ancora in cache. */
export async function prepare(key: ScriptKey, mode: Mode, voice: string): Promise<{ total: number; started: boolean }> {
  const ids = staticLineIds(key);
  const tag = `${key}|${mode}|${voice}`;
  if (preparing.has(tag) || !provider()) return { total: ids.length, started: false };
  preparing.add(tag);
  (async () => {
    try {
      let fails = 0;
      for (const id of ids) {
        const r = resolveLine(id, mode, {} as Vars);
        if (!r) continue;
        const out = await synthLine(r.text, { voice, tone: r.tone, prev: r.prev, next: r.next, dynamic: false, ip: "prepara" });
        fails = "error" in out ? fails + 1 : 0;
        if (fails >= 3) break; // chiave sbagliata o servizio giù: inutile insistere
      }
    } finally {
      preparing.delete(tag);
    }
  })();
  return { total: ids.length, started: true };
}

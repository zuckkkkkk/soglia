// Voce narrante "vera": audio generato dal server (voci neurali Edge gratuite, o ElevenLabs/OpenAI) e suonato con Web Audio,
// con i sottotitoli agganciati ai tempi delle parole. Prepara in anticipo le battute successive.

import { audio, voiceOut } from "./sound";
import type { Mode } from "./types";
import type { Vars } from "./voce/lines";

export type VoiceStatus = {
  provider: "edge" | "elevenlabs" | "openai" | "mock" | null;
  voices?: { id: string; name: string; note?: string }[];
  default?: string;
};

let statusPromise: Promise<VoiceStatus> | null = null;

export function voiceStatus(): Promise<VoiceStatus> {
  if (!statusPromise) {
    statusPromise = fetch("/api/voce/stato/", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<VoiceStatus>) : { provider: null }))
      .catch(() => ({ provider: null }) as VoiceStatus);
  }
  return statusPromise;
}

export type LineReq = { id: string; text: string; vars: Vars };
type Loaded = { buffer: AudioBuffer; times: { s: number; e: number }[] };
export type SpeakResult = "ended" | "error" | "cancel";

export function prepareOnServer(key: string, mode: Mode, voice?: string) {
  fetch("/api/voce/prepara/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key, mode, voice }),
  }).catch(() => {});
}

export class CloudNarrator {
  private mode: Mode;
  private voice?: string;
  private cache = new Map<string, Promise<Loaded>>();
  private src: AudioBufferSourceNode | null = null;
  private current: {
    loaded: Loaded;
    offset: number;
    startedAt: number;
    onWord: (n: number) => void;
    resolve: (r: SpeakResult) => void;
    raf: number;
  } | null = null;
  private paused = false;

  constructor(mode: Mode, voice?: string) {
    this.mode = mode;
    this.voice = voice;
  }

  private key(r: LineReq) {
    return `${r.id}|${this.mode}|${this.voice ?? ""}|${r.vars.nome ?? ""}|${r.vars.chiave ?? ""}|${r.vars.da ?? ""}`;
  }

  private load(r: LineReq): Promise<Loaded> {
    const k = this.key(r);
    let p = this.cache.get(k);
    if (!p) {
      p = (async () => {
        const res = await fetch("/api/voce/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: r.id, mode: this.mode, vars: r.vars, voice: this.voice }),
        });
        if (!res.ok) throw new Error("voce " + res.status);
        const j = (await res.json()) as { src: string; words: { s: number; e: number }[] | null; text: string };
        const ab = await (await fetch(j.src)).arrayBuffer();
        const c = audio();
        if (!c) throw new Error("audio");
        const buffer = await new Promise<AudioBuffer>((ok, ko) => c.decodeAudioData(ab, ok, ko));
        const words = j.text.split(/\s+/).filter(Boolean);
        let times = j.words && j.words.length === words.length ? j.words : null;
        if (!times) {
          // niente tempi dal server: li stimiamo dalla durata
          const weight = words.map((w) => w.replace(/[^\p{L}\p{N}]/gu, "").length + 2);
          const tot = weight.reduce((a, b) => a + b, 0);
          const span = Math.max(0.2, buffer.duration - 0.25);
          let t = 0.1;
          times = weight.map((wt) => {
            const d = (wt / tot) * span;
            const o = { s: t, e: t + d };
            t += d;
            return o;
          });
        }
        return { buffer, times };
      })();
      p.catch(() => this.cache.delete(k));
      this.cache.set(k, p);
      if (this.cache.size > 60) this.cache.delete(this.cache.keys().next().value!);
    }
    return p;
  }

  prefetch(reqs: LineReq[]) {
    reqs.forEach((r) => this.load(r).catch(() => {}));
  }

  speak(r: LineReq, onWord: (n: number) => void): Promise<SpeakResult> {
    this.cancel();
    return new Promise<SpeakResult>((resolve) => {
      let settled = false;
      const done = (x: SpeakResult) => {
        if (settled) return;
        settled = true;
        resolve(x);
      };
      const timeout = setTimeout(() => done("error"), 15000);
      this.load(r)
        .then((loaded) => {
          clearTimeout(timeout);
          if (settled) return;
          this.current = { loaded, offset: 0, startedAt: 0, onWord, resolve: done, raf: 0 };
          if (!this.paused) this.play();
        })
        .catch(() => {
          clearTimeout(timeout);
          done("error");
        });
    });
  }

  private play() {
    const c = audio();
    const out = voiceOut();
    const cur = this.current;
    if (!c || !out || !cur) return;
    const s = c.createBufferSource();
    s.buffer = cur.loaded.buffer;
    s.connect(out);
    cur.startedAt = c.currentTime - cur.offset;
    s.onended = () => {
      if (this.src !== s || this.paused) return;
      this.src = null;
      cancelAnimationFrame(cur.raf);
      cur.onWord(cur.loaded.times.length);
      this.current = null;
      cur.resolve("ended");
    };
    s.start(0, cur.offset);
    this.src = s;
    const tick = () => {
      if (!this.current || this.current !== cur || this.paused) return;
      const t = c.currentTime - cur.startedAt;
      let n = 0;
      for (const w of cur.loaded.times) if (w.s <= t + 0.04) n++;
      cur.onWord(n);
      cur.raf = requestAnimationFrame(tick);
    };
    cur.raf = requestAnimationFrame(tick);
  }

  pause() {
    this.paused = true;
    const c = audio();
    const cur = this.current;
    if (!c || !cur || !this.src) return;
    cur.offset = Math.min(cur.loaded.buffer.duration - 0.01, c.currentTime - cur.startedAt);
    const s = this.src;
    this.src = null;
    try {
      s.stop();
    } catch {
      /* già fermo */
    }
    cancelAnimationFrame(cur.raf);
  }

  resume() {
    if (!this.paused) return;
    this.paused = false;
    if (this.current && !this.src) this.play();
  }

  cancel() {
    const cur = this.current;
    this.current = null;
    if (this.src) {
      const s = this.src;
      this.src = null;
      try {
        s.stop();
      } catch {
        /* già fermo */
      }
    }
    if (cur) {
      cancelAnimationFrame(cur.raf);
      cur.resolve("cancel");
    }
    this.paused = false;
  }
}

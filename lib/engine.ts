// Motore del passaggio: legge il copione scena per scena, fa parlare la voce,
// scopre i sottotitoli parola per parola, accende i suoni d'ambiente, gestisce pause,
// salti e interazioni.

import type { Amb, AnswerField, Ask, Ctx, Ending, Scene, Script } from "./types";
import { needs, render } from "./types";
import { speak, stopVoice, wordMs } from "./voice";
import { breath, chime, glitch, setAmbience, setReverb, steps, swell, whoosh } from "./sound";
import type { Settings } from "./storage";
import type { CloudNarrator, LineReq } from "./narrator";
import { lineId, type ScriptKey } from "./voce/lines";
import type { Stroke } from "./drawing";

export type Phase = "idle" | "beats" | "ask" | "end";

export type EngineState = {
  phase: Phase;
  sceneId: string;
  label: string;
  line: { words: string[]; shown: number; key: boolean } | null;
  lantern: number; // 0..1
  lanternMs: number; // durata della transizione della luce
  white: boolean;
  paused: boolean;
  progress: number; // 0..1
  glitchAt: number;
  ask: Ask | null;
  ending: Ending | null;
  voiceFailed: boolean;
  loading: boolean;
};

export type Answers = Partial<Record<AnswerField, string>>;

const LANTERN_BASE = 0.55;

export class Engine {
  state: EngineState;
  ctx: Ctx;
  answers: Answers = {};
  drawing: Stroke[] | null = null;
  opened = false;
  private script: Script;
  private key: ScriptKey;
  private settings: Settings;
  private cloud: CloudNarrator | null;
  private onChange: (s: EngineState) => void;
  private token = 0;
  private sceneIdx = 0;
  private beatIdx = 0;
  private voiceErrors = 0;
  private mainPath: string[];

  constructor(
    script: Script,
    key: ScriptKey,
    ctx: Ctx,
    settings: Settings,
    cloud: CloudNarrator | null,
    onChange: (s: EngineState) => void
  ) {
    this.script = script;
    this.key = key;
    this.ctx = ctx;
    this.settings = settings;
    this.cloud = cloud;
    this.onChange = onChange;
    this.mainPath = script.scenes.filter((s) => !s.branch).map((s) => s.id);
    this.state = {
      phase: "idle",
      sceneId: script.scenes[0].id,
      label: script.title,
      line: null,
      lantern: LANTERN_BASE,
      lanternMs: 2000,
      white: false,
      paused: false,
      progress: 0,
      glitchAt: 0,
      ask: null,
      ending: null,
      voiceFailed: false,
      loading: false,
    };
  }

  private set(p: Partial<EngineState>) {
    this.state = { ...this.state, ...p };
    this.onChange(this.state);
  }

  /** L'ultimo ambiente sonoro richiesto (le scene senza "amb" tengono quello di prima). */
  private lastAmb: Amb[] = [];

  private get scene(): Scene {
    return this.script.scenes[this.sceneIdx];
  }

  private indexOf(id: string) {
    const i = this.script.scenes.findIndex((s) => s.id === id);
    return i < 0 ? 0 : i;
  }

  private progressFor(idx: number, beat: number) {
    const sc = this.script.scenes[idx];
    const frac = sc.beats.length ? beat / sc.beats.length : 1;
    let pos = this.mainPath.indexOf(sc.id);
    if (pos < 0) {
      // rami: si usa la scena principale più vicina che li precede
      for (let i = idx; i >= 0 && pos < 0; i--) pos = this.mainPath.indexOf(this.script.scenes[i].id);
      pos = Math.max(0, pos) + 0.5;
    }
    return Math.min(1, (pos + frac) / this.mainPath.length);
  }

  get usingCloud() {
    return !!this.cloud && !this.state.voiceFailed && this.settings.voiceOn;
  }

  updateSettings(s: Settings) {
    const musicChanged = s.music !== this.settings.music;
    this.settings = s;
    if (musicChanged && this.state.phase !== "idle") setAmbience(s.music ? this.lastAmb : []);
  }

  start(sceneId?: string) {
    this.goScene(sceneId ? this.indexOf(sceneId) : 0, true);
  }

  stop() {
    this.token++;
    stopVoice();
    this.cloud?.cancel();
    setAmbience([]);
    this.set({ phase: "idle", line: null, ask: null, paused: false, white: false });
  }

  pause() {
    if (this.state.phase !== "beats" || this.state.paused) return;
    this.set({ paused: true });
    if (this.usingCloud) this.cloud!.pause();
    else stopVoice();
  }

  resume() {
    if (!this.state.paused) return;
    this.set({ paused: false });
    if (this.usingCloud) this.cloud!.resume();
  }

  togglePause() {
    if (this.state.paused) this.resume();
    else this.pause();
  }

  /** Salta al termine della scena corrente (interazione o scena dopo). */
  skip() {
    if (this.state.phase !== "beats") return;
    this.token++;
    stopVoice();
    this.cloud?.cancel();
    let lantern = this.state.lantern;
    let white = this.state.white;
    for (const b of this.scene.beats.slice(this.beatIdx)) {
      if ("fx" in b) {
        if (b.fx === "brighten") lantern = 0.85;
        if (b.fx === "dim") lantern = 0.3;
        if (b.fx === "inhale" || b.fx === "exhale") lantern = LANTERN_BASE;
        if (b.fx === "white") (white = true), (lantern = 1);
        if (b.fx === "unwhite") (white = false), (lantern = LANTERN_BASE);
      }
    }
    this.set({ lantern, lanternMs: 800, white, paused: false });
    this.finishScene(this.token);
  }

  jumpTo(id: string) {
    this.goScene(this.indexOf(id), true);
  }

  /** Risposta all'interazione corrente. */
  answer(value?: string, data?: unknown) {
    const ask = this.state.ask;
    if (!ask || this.state.phase !== "ask") return;
    switch (ask.type) {
      case "name":
        this.ctx = { ...this.ctx, nome: value || this.ctx.nome };
        return this.goNext();
      case "door":
        this.opened = value === "yes";
        return this.goScene(this.indexOf(value === "yes" ? ask.yes : ask.no), true);
      case "question":
        if (value && value.trim()) this.answers[ask.field] = value.trim();
        return this.goNext();
      case "choice": {
        const opt = ask.options.find((o) => o.value === value) ?? ask.options[0];
        this.ctx = { ...this.ctx, [ask.key]: opt.value };
        return this.goScene(this.indexOf(opt.goto), true);
      }
      case "draw":
        if (Array.isArray(data) && data.length) this.drawing = data as Stroke[];
        return this.goNext();
      case "knob":
        this.opened = true;
        return this.goNext();
      case "blow":
        this.set({ lantern: 1, lanternMs: 1200 });
        return this.goNext();
      default:
        return this.goNext();
    }
  }

  private nextIndex(from: number): number {
    const sc = this.script.scenes[from];
    if (sc.next) return this.indexOf(sc.next);
    let i = from + 1;
    while (i < this.script.scenes.length && this.script.scenes[i].branch) i++;
    return i;
  }

  private goNext() {
    const i = this.nextIndex(this.sceneIdx);
    if (i >= this.script.scenes.length) return this.set({ phase: "end", ending: "card", ask: null });
    this.goScene(i, true);
  }

  private req(sceneIdx: number, beatIdx: number): LineReq | null {
    const sc = this.script.scenes[sceneIdx];
    const b = sc?.beats[beatIdx];
    if (!b || !("say" in b)) return null;
    const n = needs(b.say);
    if ((n.nome && !this.ctx.nome) || (n.luogo && !this.ctx.luogo) || (n.figura && !this.ctx.figura)) return null;
    return {
      id: lineId(this.key, sc.id, beatIdx),
      text: render(b.say, this.ctx),
      vars: { nome: this.ctx.nome, chiave: this.ctx.chiave, da: this.ctx.da, luogo: this.ctx.luogo, figura: this.ctx.figura },
    };
  }

  /** Prepara la voce della scena e delle prime battute delle scene dopo. */
  private prefetchFrom(idx: number) {
    if (!this.usingCloud) return;
    const out: LineReq[] = [];
    const sc = this.script.scenes[idx];
    sc.beats.forEach((_, j) => {
      const r = this.req(idx, j);
      if (r) out.push(r);
    });
    const nexts = new Set<number>();
    if (sc.ask?.type === "door") {
      nexts.add(this.indexOf(sc.ask.yes));
      nexts.add(this.indexOf(sc.ask.no));
    } else if (sc.ask?.type === "choice") {
      for (const o of sc.ask.options) nexts.add(this.indexOf(o.goto));
    } else nexts.add(this.nextIndex(idx));
    for (const n of nexts) {
      const ns = this.script.scenes[n];
      if (!ns) continue;
      let k = 0;
      ns.beats.forEach((_, j) => {
        const r = k < 3 ? this.req(n, j) : null;
        if (r) {
          out.push(r);
          k++;
        }
      });
    }
    this.cloud!.prefetch(out);
  }

  private async goScene(idx: number, withGlitch: boolean) {
    const my = ++this.token;
    stopVoice();
    this.cloud?.cancel();
    this.sceneIdx = idx;
    this.beatIdx = 0;
    const sc = this.scene;
    const first = this.state.phase === "idle";
    if (sc.amb) {
      this.lastAmb = sc.amb;
      if (this.settings.music) setAmbience(sc.amb);
    }
    setReverb(sc.reverb ?? 0.15);
    this.prefetchFrom(idx);
    this.set({
      phase: "beats",
      sceneId: sc.id,
      label: sc.title,
      line: null,
      ask: null,
      ending: null,
      paused: false,
      progress: this.progressFor(idx, 0),
      glitchAt: withGlitch && !first ? Date.now() : this.state.glitchAt,
    });
    if (withGlitch && !first) glitch();
    await this.sleep(first ? 1400 : 1100, my);

    for (let b = 0; b < sc.beats.length; b++) {
      if (my !== this.token) return;
      this.beatIdx = b;
      this.set({ progress: this.progressFor(idx, b) });
      const beat = sc.beats[b];
      if ("say" in beat) {
        await this.say(render(beat.say, this.ctx), !!beat.key, my, idx, b);
        await this.sleep(beat.hold ?? 650, my);
      } else if ("pause" in beat) {
        await this.sleep(beat.pause, my);
      } else if ("fx" in beat) {
        await this.fx(beat.fx, beat.ms, my);
      }
    }
    if (my !== this.token) return;
    this.beatIdx = sc.beats.length;
    this.finishScene(my);
  }

  private async fx(fx: string, ms: number | undefined, my: number) {
    switch (fx) {
      case "brighten":
        return this.set({ lantern: 0.85, lanternMs: 2500 });
      case "dim":
        return this.set({ lantern: 0.3, lanternMs: 2500 });
      case "white":
        swell(7);
        return this.set({ lantern: 1, lanternMs: 1500, white: true });
      case "unwhite":
        return this.set({ white: false, lantern: LANTERN_BASE, lanternMs: 2000 });
      case "inhale":
      case "exhale": {
        const d = ms ?? 4000;
        breath(fx === "inhale", d);
        this.set({ lantern: fx === "inhale" ? 1 : 0.3, lanternMs: d });
        await this.sleep(d, my);
        if (fx === "exhale") this.set({ lantern: LANTERN_BASE, lanternMs: 1500 });
        return;
      }
      case "steps":
        return steps(6);
      case "whoosh":
        return whoosh();
    }
  }

  private finishScene(my: number) {
    if (my !== this.token) return;
    const sc = this.scene;
    if (sc.ask) {
      chime();
      this.set({ phase: "ask", ask: sc.ask, label: sc.ask.label, line: null, progress: this.progressFor(this.sceneIdx, sc.beats.length) });
      return;
    }
    if (sc.end) {
      this.set({ phase: "end", ending: sc.end, ask: null, progress: 1 });
      return;
    }
    this.goNext();
  }

  private async waitWhilePaused(my: number) {
    while (this.state.paused && my === this.token) await new Promise((r) => setTimeout(r, 120));
  }

  /** Attesa che si ferma in pausa e si annulla se si cambia scena. */
  private async sleep(ms: number, my: number) {
    let left = ms;
    while (left > 0 && my === this.token) {
      const step = Math.min(100, left);
      await new Promise((r) => setTimeout(r, step));
      if (!this.state.paused) left -= step;
    }
  }

  private readingMs(words: string[]) {
    return words.reduce((t, w) => t + wordMs(w, this.settings.rate || 1), 0) + 200;
  }

  /** Sottotitoli a tempo stimato, per quando non c'è voce o la voce si inceppa. */
  private async revealByTime(words: string[], key: boolean, my: number) {
    let shown = 0;
    for (const w of words) {
      if (my !== this.token) return;
      await this.waitWhilePaused(my);
      shown++;
      this.set({ line: { words, shown, key } });
      await this.sleep(wordMs(w, this.settings.rate || 1), my);
    }
  }

  private async say(text: string, key: boolean, my: number, sceneIdx: number, beatIdx: number) {
    const words = text.split(/\s+/).filter(Boolean);
    await this.waitWhilePaused(my);
    if (my !== this.token) return;
    this.set({ line: { words, shown: 0, key } });

    // 1. voce "vera" dal server
    if (this.usingCloud) {
      const req = this.req(sceneIdx, beatIdx) ?? { id: lineId(this.key, this.scene.id, beatIdx), text, vars: {} };
      let shown = 0;
      this.set({ loading: true });
      const r = await this.cloud!.speak(req, (n) => {
        if (my !== this.token || n <= shown) return;
        shown = Math.min(words.length, n);
        if (this.state.loading) this.set({ loading: false });
        this.set({ line: { words, shown, key } });
      });
      this.set({ loading: false });
      if (my !== this.token || r === "cancel") return;
      if (r === "error") {
        this.voiceErrors++;
        if (this.voiceErrors >= 3) this.set({ voiceFailed: true });
        await this.revealByTime(words, key, my);
      } else this.voiceErrors = 0;
      if (my === this.token) this.set({ line: { words, shown: words.length, key } });
      return;
    }

    // 2. voce del dispositivo (o solo sottotitoli)
    const offsets: number[] = [];
    {
      let pos = 0;
      for (const w of words) {
        const at = text.indexOf(w, pos);
        offsets.push(at);
        pos = at + w.length;
      }
    }
    const rate = this.settings.rate || 1;
    for (;;) {
      if (my !== this.token) return;
      await this.waitWhilePaused(my);
      if (my !== this.token) return;
      this.set({ line: { words, shown: 0, key } });
      let boundary = false;
      let shown = 0;
      const show = (n: number) => {
        if (my !== this.token || this.state.paused || n <= shown) return;
        shown = Math.min(words.length, n);
        this.set({ line: { words, shown, key } });
      };
      let timer: ReturnType<typeof setTimeout> | null = null;
      const tick = (i: number) => {
        if (boundary || i >= words.length || my !== this.token) return;
        if (this.state.paused) {
          timer = setTimeout(() => tick(i), 150);
          return;
        }
        show(i + 1);
        timer = setTimeout(() => tick(i + 1), wordMs(words[i], rate));
      };
      timer = setTimeout(() => tick(0), 120);

      const deviceVoice = this.settings.voiceOn && !this.state.voiceFailed;
      if (deviceVoice) {
        const r = await speak(text, {
          voiceURI: this.settings.voiceURI,
          rate,
          onBoundary: (ci) => {
            boundary = true;
            let idx = 0;
            for (let i = 0; i < offsets.length; i++) if (offsets[i] <= ci) idx = i;
            show(idx + 1);
          },
        });
        if (this.state.paused) {
          if (timer) clearTimeout(timer);
          continue; // ripete la frase dopo la pausa
        }
        if (my !== this.token) {
          if (timer) clearTimeout(timer);
          return;
        }
        if (r === "error") {
          this.voiceErrors++;
          if (this.voiceErrors >= 3) this.set({ voiceFailed: true });
          await this.sleep(this.readingMs(words), my);
        } else this.voiceErrors = 0;
        if (timer) clearTimeout(timer);
        show(words.length);
        return;
      }
      await this.sleep(this.readingMs(words), my);
      if (timer) clearTimeout(timer);
      if (my !== this.token) return;
      show(words.length);
      return;
    }
  }
}

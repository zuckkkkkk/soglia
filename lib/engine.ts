// Motore del passaggio: legge il copione scena per scena, fa parlare la voce,
// scopre i sottotitoli parola per parola, gestisce pause, salti e domande.

import type { AnswerField, Ask, Ctx, Ending, Scene, Script } from "./types";
import { render } from "./types";
import { speak, stopVoice, wordMs } from "./voice";
import { chime, glitch, swell } from "./sound";
import type { Settings } from "./storage";

export type Phase = "idle" | "beats" | "ask" | "end";

export type EngineState = {
  phase: Phase;
  sceneId: string;
  label: string;
  line: { words: string[]; shown: number; key: boolean } | null;
  lantern: number; // 0..1
  white: boolean;
  paused: boolean;
  progress: number; // 0..1
  glitchAt: number;
  ask: Ask | null;
  ending: Ending | null;
  voiceFailed: boolean;
};

export type Answers = Partial<Record<AnswerField, string>>;

const LANTERN_BASE = 0.55;

export class Engine {
  state: EngineState;
  ctx: Ctx;
  answers: Answers = {};
  opened = false;
  private script: Script;
  private settings: Settings;
  private onChange: (s: EngineState) => void;
  private token = 0;
  private sceneIdx = 0;
  private beatIdx = 0;
  private voiceErrors = 0;
  private mainPath: string[];

  constructor(script: Script, ctx: Ctx, settings: Settings, onChange: (s: EngineState) => void) {
    this.script = script;
    this.ctx = ctx;
    this.settings = settings;
    this.onChange = onChange;
    this.mainPath = script.scenes.filter((s) => !s.branch).map((s) => s.id);
    this.state = {
      phase: "idle",
      sceneId: script.scenes[0].id,
      label: script.title,
      line: null,
      lantern: LANTERN_BASE,
      white: false,
      paused: false,
      progress: 0,
      glitchAt: 0,
      ask: null,
      ending: null,
      voiceFailed: false,
    };
  }

  private set(p: Partial<EngineState>) {
    this.state = { ...this.state, ...p };
    this.onChange(this.state);
  }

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
    if (pos < 0) pos = this.mainPath.indexOf("porta") + 1; // ramo "non oggi"
    return Math.min(1, (pos + frac) / this.mainPath.length);
  }

  updateSettings(s: Settings) {
    this.settings = s;
  }

  start(sceneId?: string) {
    this.goScene(sceneId ? this.indexOf(sceneId) : 0, true);
  }

  stop() {
    this.token++;
    stopVoice();
    this.set({ phase: "idle", line: null, ask: null, paused: false, white: false });
  }

  pause() {
    if (this.state.phase !== "beats" || this.state.paused) return;
    this.set({ paused: true });
    stopVoice();
  }

  resume() {
    if (!this.state.paused) return;
    this.set({ paused: false });
  }

  togglePause() {
    if (this.state.paused) this.resume();
    else this.pause();
  }

  /** Salta al termine della scena corrente (domanda o scena dopo). */
  skip() {
    if (this.state.phase !== "beats") return;
    this.token++;
    stopVoice();
    // applica gli effetti rimasti, così lo stato visivo resta coerente
    let lantern = this.state.lantern;
    let white = this.state.white;
    for (const b of this.scene.beats.slice(this.beatIdx)) {
      if ("fx" in b) {
        if (b.fx === "brighten") lantern = 0.85;
        if (b.fx === "dim") lantern = 0.3;
        if (b.fx === "white") (white = true), (lantern = 1);
        if (b.fx === "unwhite") (white = false), (lantern = LANTERN_BASE);
      }
    }
    this.set({ lantern, white, paused: false });
    this.finishScene(this.token);
  }

  jumpTo(id: string) {
    this.goScene(this.indexOf(id), true);
  }

  /** Risposta alla domanda corrente. */
  answer(value?: string) {
    const ask = this.state.ask;
    if (!ask || this.state.phase !== "ask") return;
    if (ask.type === "name") {
      this.ctx = { ...this.ctx, nome: value || this.ctx.nome };
      return this.goNext();
    }
    if (ask.type === "door") {
      this.opened = value === "yes";
      return this.goScene(this.indexOf(value === "yes" ? ask.yes : ask.no), true);
    }
    if (ask.type === "touch") {
      this.opened = true;
      return this.goNext();
    }
    if (ask.type === "question") {
      if (value && value.trim()) this.answers[ask.field] = value.trim();
      return this.goNext();
    }
  }

  private goNext() {
    const sc = this.scene;
    if (sc.next) return this.goScene(this.indexOf(sc.next), true);
    let i = this.sceneIdx + 1;
    while (i < this.script.scenes.length && this.script.scenes[i].branch) i++;
    if (i >= this.script.scenes.length) return this.set({ phase: "end", ending: "card", ask: null });
    this.goScene(i, true);
  }

  private async goScene(idx: number, withGlitch: boolean) {
    const my = ++this.token;
    stopVoice();
    this.sceneIdx = idx;
    this.beatIdx = 0;
    const sc = this.scene;
    const first = this.state.phase === "idle";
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
    await this.sleep(first ? 1200 : 1100, my);

    for (let b = 0; b < sc.beats.length; b++) {
      if (my !== this.token) return;
      this.beatIdx = b;
      this.set({ progress: this.progressFor(idx, b) });
      const beat = sc.beats[b];
      if ("say" in beat) {
        await this.say(render(beat.say, this.ctx), !!beat.key, my);
        await this.sleep(beat.hold ?? 650, my);
      } else if ("pause" in beat) {
        await this.sleep(beat.pause, my);
      } else if ("fx" in beat) {
        if (beat.fx === "brighten") this.set({ lantern: 0.85 });
        if (beat.fx === "dim") this.set({ lantern: 0.3 });
        if (beat.fx === "white") {
          swell(7);
          this.set({ lantern: 1, white: true });
        }
        if (beat.fx === "unwhite") this.set({ white: false, lantern: LANTERN_BASE });
      }
    }
    if (my !== this.token) return;
    this.beatIdx = sc.beats.length;
    this.finishScene(my);
  }

  private finishScene(my: number) {
    if (my !== this.token) return;
    const sc = this.scene;
    if (sc.ask) {
      chime();
      this.set({ phase: "ask", ask: sc.ask, label: sc.ask.label, progress: this.progressFor(this.sceneIdx, sc.beats.length) });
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

  private async say(text: string, key: boolean, my: number) {
    const words = text.split(/\s+/).filter(Boolean);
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
        if (my !== this.token || this.state.paused) return;
        if (n <= shown) return;
        shown = Math.min(words.length, n);
        this.set({ line: { words, shown, key } });
      };

      // Sottotitoli a tempo stimato (riserva se la voce non manda gli eventi di parola).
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

      const useVoice = this.settings.voiceOn && !this.state.voiceFailed;
      if (useVoice) {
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
          // la voce non è partita: i sottotitoli vanno avanti a tempo di lettura
          await this.sleep(words.reduce((t, w) => t + wordMs(w, rate), 0) + 200, my);
        } else {
          this.voiceErrors = 0;
        }
        if (timer) clearTimeout(timer);
        show(words.length);
        return;
      } else {
        const total = words.reduce((t, w) => t + wordMs(w, rate), 0) + 200;
        await this.sleep(total, my);
        if (timer) clearTimeout(timer);
        if (my !== this.token) return;
        show(words.length);
        return;
      }
    }
  }
}

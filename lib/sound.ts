// Tutto l'audio del gioco, sintetizzato al volo con Web Audio: nessun file da scaricare.
// - una catena per la voce, con riverbero regolabile per scena
// - ambienti sonori binaurali (HRTF): stanza, vento, orologio, battito, fiamma, pad
// - effetti: rintocco, glitch, passi, bussate, scricchiolio, folata, respiro, luce

import type { Amb } from "./types";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let voiceIn: GainNode | null = null;
let wet: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;

export function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    master.connect(comp).connect(ctx.destination);

    // catena voce: secca + riverbero
    voiceIn = ctx.createGain();
    voiceIn.gain.value = 1;
    const dry = ctx.createGain();
    dry.gain.value = 1;
    const conv = ctx.createConvolver();
    conv.buffer = impulse(ctx, 2.6, 2.4);
    wet = ctx.createGain();
    wet.gain.value = 0.15;
    voiceIn.connect(dry).connect(master);
    voiceIn.connect(conv).connect(wet).connect(master);
  }
  return ctx;
}

/** Uscita su cui suona la voce narrante. */
export function voiceOut(): AudioNode | null {
  audio();
  return voiceIn;
}

export function setReverb(amount: number) {
  const c = audio();
  if (!c || !wet) return;
  wet.gain.setTargetAtTime(Math.max(0, Math.min(0.8, amount)), c.currentTime, 0.8);
}

function impulse(c: AudioContext, seconds: number, decay: number) {
  const len = Math.floor(c.sampleRate * seconds);
  const b = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return b;
}

function noise(): AudioBuffer | null {
  const c = audio();
  if (!c) return null;
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.04 * w) / 1.04; // un po' più "rosa"
      d[i] = w * 0.6 + last * 3;
    }
  }
  return noiseBuf;
}

/** Va chiamata dentro un tocco dell'utente (iOS). */
export async function unlockAudio() {
  // iOS: con questa impostazione l'audio suona anche col tasto silenzioso attivo
  try {
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) nav.audioSession.type = "playback";
  } catch {
    /* niente */
  }
  const c = audio();
  if (c && c.state !== "running") {
    try {
      await c.resume();
    } catch {
      /* niente */
    }
  }
  // un buffer muto sblocca l'uscita su Safari
  if (c) {
    const s = c.createBufferSource();
    s.buffer = c.createBuffer(1, 1, c.sampleRate);
    s.connect(c.destination);
    s.start();
  }
}

export function buzz(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* niente */
  }
}

function panner(c: AudioContext, x: number, y: number, z: number) {
  const p = c.createPanner();
  p.panningModel = "HRTF";
  p.distanceModel = "inverse";
  p.refDistance = 1;
  p.rolloffFactor = 0.8;
  if (p.positionX) {
    p.positionX.value = x;
    p.positionY.value = y;
    p.positionZ.value = z;
  } else {
    (p as unknown as { setPosition: (a: number, b: number, c: number) => void }).setPosition(x, y, z);
  }
  return p;
}

function env(g: GainNode, t: number, peak: number, attack: number, release: number) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);
}

function noiseBurst(c: AudioContext, dest: AudioNode, t: number, dur: number, type: BiquadFilterType, freq: number, q: number, peak: number) {
  const src = c.createBufferSource();
  src.buffer = noise();
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  env(g, t, peak, Math.min(0.005, dur / 3), dur);
  src.connect(f).connect(g).connect(dest);
  src.start(t, Math.random() * 1.5);
  src.stop(t + dur + 0.05);
}

function thump(c: AudioContext, dest: AudioNode, t: number, f0: number, f1: number, dur: number, peak: number) {
  const o = c.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = c.createGain();
  env(g, t, peak, 0.006, dur);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + dur + 0.05);
}

/* ================= ambienti ================= */

type Layer = { out: GainNode; stop: () => void };
const layers = new Map<Amb, Layer>();

function makeLayer(kind: Amb): Layer | null {
  const c = audio();
  if (!c || !master) return null;
  const out = c.createGain();
  out.gain.value = 0.0001;
  out.connect(master);
  const stops: (() => void)[] = [];
  const timers: ReturnType<typeof setTimeout>[] = [];
  const loopNoise = () => {
    const s = c.createBufferSource();
    s.buffer = noise();
    s.loop = true;
    s.start(0, Math.random() * 1.5);
    stops.push(() => s.stop());
    return s;
  };
  const every = (fn: () => number) => {
    let alive = true;
    const run = () => {
      if (!alive) return;
      const next = fn();
      timers.push(setTimeout(run, next));
    };
    run();
    stops.push(() => (alive = false));
  };

  let level = 0.5;
  switch (kind) {
    case "drone": {
      level = 0.06;
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 520;
      lp.connect(out);
      for (const [f, type, a] of [
        [73.42, "sine", 0.5],
        [110, "sine", 0.32],
        [146.83, "triangle", 0.16],
        [220.4, "sine", 0.06],
      ] as [number, OscillatorType, number][]) {
        const o = c.createOscillator();
        o.type = type;
        o.frequency.value = f;
        const g = c.createGain();
        g.gain.value = a;
        o.connect(g).connect(lp);
        o.start();
        stops.push(() => o.stop());
      }
      const lfo = c.createOscillator();
      lfo.frequency.value = 0.07;
      const lg = c.createGain();
      lg.gain.value = 160;
      lfo.connect(lg).connect(lp.frequency);
      lfo.start();
      stops.push(() => lfo.stop());
      break;
    }
    case "room": {
      level = 0.05;
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 300;
      loopNoise().connect(lp).connect(out);
      break;
    }
    case "wind": {
      level = 0.11;
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 650;
      bp.Q.value = 0.9;
      const lfo = c.createOscillator();
      lfo.frequency.value = 0.09;
      const lg = c.createGain();
      lg.gain.value = 320;
      lfo.connect(lg).connect(bp.frequency);
      const amp = c.createGain();
      amp.gain.value = 0.7;
      const lfo2 = c.createOscillator();
      lfo2.frequency.value = 0.05;
      const lg2 = c.createGain();
      lg2.gain.value = 0.35;
      lfo2.connect(lg2).connect(amp.gain);
      lfo.start();
      lfo2.start();
      stops.push(() => lfo.stop(), () => lfo2.stop());
      loopNoise().connect(bp).connect(amp).connect(panner(c, 3, 1.5, -1)).connect(out);
      break;
    }
    case "clock": {
      level = 0.5;
      const p = panner(c, -4, 0.5, 2.5);
      p.connect(out);
      let tick = true;
      every(() => {
        const t = c.currentTime + 0.02;
        noiseBurst(c, p, t, 0.018, "bandpass", tick ? 3200 : 2600, 6, 0.09);
        tick = !tick;
        return 1000;
      });
      break;
    }
    case "heart": {
      level = 0.55;
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 160;
      lp.connect(out);
      every(() => {
        const t = c.currentTime + 0.02;
        thump(c, lp, t, 70, 42, 0.16, 0.6);
        thump(c, lp, t + 0.27, 62, 40, 0.14, 0.42);
        buzz([28, 240, 22]);
        return 1150;
      });
      break;
    }
    case "crackle": {
      level = 0.5;
      const p = panner(c, -0.7, -0.2, -0.6);
      p.connect(out);
      const roar = c.createBiquadFilter();
      roar.type = "lowpass";
      roar.frequency.value = 220;
      const rg = c.createGain();
      rg.gain.value = 0.05;
      loopNoise().connect(roar).connect(rg).connect(p);
      every(() => {
        const t = c.currentTime + 0.01;
        const n = Math.random() < 0.2 ? 3 : 1;
        for (let i = 0; i < n; i++)
          noiseBurst(c, p, t + i * 0.012, 0.004 + Math.random() * 0.01, "highpass", 1800 + Math.random() * 2500, 0.7, 0.02 + Math.random() * 0.07);
        return 40 + Math.random() * 220;
      });
      break;
    }
    case "rain": {
      level = 0.5;
      // fruscio continuo della pioggia
      const hp = c.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 900;
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 7000;
      const hiss = c.createGain();
      hiss.gain.value = 0.11;
      loopNoise().connect(hp).connect(lp).connect(hiss).connect(out);
      // gocce intorno, da tutte le direzioni
      every(() => {
        const t = c.currentTime + 0.01;
        const p = panner(c, (Math.random() - 0.5) * 6, Math.random() * 2 - 0.5, (Math.random() - 0.5) * 6);
        p.connect(out);
        const o = c.createOscillator();
        o.type = "sine";
        const f = 1400 + Math.random() * 2600;
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.05);
        const g = c.createGain();
        env(g, t, 0.05 + Math.random() * 0.06, 0.002, 0.06);
        o.connect(g).connect(p);
        o.start(t);
        o.stop(t + 0.1);
        return 60 + Math.random() * 220;
      });
      // un pianoforte lontano, da una finestra aperta
      const win = panner(c, 2.5, 2.5, -3);
      const wlp = c.createBiquadFilter();
      wlp.type = "lowpass";
      wlp.frequency.value = 2200;
      wlp.connect(win).connect(out);
      const scale = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99];
      every(() => {
        const t = c.currentTime + 0.05;
        const notes = Math.random() < 0.4 ? 2 : 1;
        for (let k = 0; k < notes; k++) {
          const f = scale[Math.floor(Math.random() * scale.length)];
          for (const [m, a] of [
            [1, 0.16],
            [2, 0.05],
            [3, 0.02],
          ]) {
            const o = c.createOscillator();
            o.type = "triangle";
            o.frequency.value = f * m;
            const g = c.createGain();
            env(g, t + k * 0.18, a, 0.006, 2.4);
            o.connect(g).connect(wlp);
            o.start(t + k * 0.18);
            o.stop(t + k * 0.18 + 2.6);
          }
        }
        return 900 + Math.random() * 1800;
      });
      break;
    }
    case "forest": {
      level = 0.5;
      // foglie mosse dal vento, a folate
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 3200;
      bp.Q.value = 0.6;
      const amp = c.createGain();
      amp.gain.value = 0.05;
      const lfo = c.createOscillator();
      lfo.frequency.value = 0.11;
      const lg = c.createGain();
      lg.gain.value = 0.04;
      lfo.connect(lg).connect(amp.gain);
      lfo.start();
      stops.push(() => lfo.stop());
      loopNoise().connect(bp).connect(amp).connect(out);
      // grilli a destra e a sinistra
      for (const x of [-3, 3.5]) {
        const p = panner(c, x, -0.5, -1.5);
        p.connect(out);
        every(() => {
          const t = c.currentTime + 0.02;
          const f = 4300 + Math.random() * 400;
          for (let k = 0; k < 3; k++) {
            const o = c.createOscillator();
            o.type = "sine";
            o.frequency.value = f;
            const g = c.createGain();
            env(g, t + k * 0.055, 0.035, 0.004, 0.035);
            o.connect(g).connect(p);
            o.start(t + k * 0.055);
            o.stop(t + k * 0.055 + 0.06);
          }
          return 500 + Math.random() * 900;
        });
      }
      // un gufo, ogni tanto, lontano
      const owl = panner(c, -4, 3, -5);
      owl.connect(out);
      every(() => {
        const t = c.currentTime + 0.05;
        if (Math.random() < 0.5) {
          for (const [dt, f] of [
            [0, 392],
            [0.45, 370],
          ]) {
            const o = c.createOscillator();
            o.type = "sine";
            o.frequency.value = f;
            const g = c.createGain();
            env(g, t + dt, 0.06, 0.06, 0.32);
            o.connect(g).connect(owl);
            o.start(t + dt);
            o.stop(t + dt + 0.5);
          }
        }
        return 7000 + Math.random() * 6000;
      });
      break;
    }
    case "sea": {
      level = 0.55;
      // onde: rumore filtrato che sale e scende come un respiro
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 500;
      const swell = c.createGain();
      swell.gain.value = 0.02;
      loopNoise().connect(lp).connect(swell).connect(out);
      const foam = c.createBiquadFilter();
      foam.type = "highpass";
      foam.frequency.value = 2500;
      const fg = c.createGain();
      fg.gain.value = 0.0;
      loopNoise().connect(foam).connect(fg).connect(panner(c, 0, -1, -2)).connect(out);
      every(() => {
        const t = c.currentTime + 0.05;
        const len = 6 + Math.random() * 3;
        swell.gain.cancelScheduledValues(t);
        swell.gain.setValueAtTime(0.02, t);
        swell.gain.linearRampToValueAtTime(0.16, t + len * 0.45);
        swell.gain.linearRampToValueAtTime(0.02, t + len);
        lp.frequency.setValueAtTime(400, t);
        lp.frequency.linearRampToValueAtTime(1100, t + len * 0.45);
        lp.frequency.linearRampToValueAtTime(400, t + len);
        fg.gain.setValueAtTime(0, t + len * 0.35);
        fg.gain.linearRampToValueAtTime(0.03, t + len * 0.5);
        fg.gain.linearRampToValueAtTime(0, t + len * 0.85);
        return len * 1000;
      });
      // il piccolo fuoco sulla riva, a destra
      const fire = panner(c, 2.5, -0.5, -2.5);
      fire.connect(out);
      every(() => {
        const t = c.currentTime + 0.01;
        noiseBurst(c, fire, t, 0.004 + Math.random() * 0.01, "highpass", 2000 + Math.random() * 2500, 0.7, 0.02 + Math.random() * 0.05);
        return 60 + Math.random() * 300;
      });
      break;
    }
    case "pad": {
      level = 0.06;
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 1800;
      const delay = c.createDelay(2);
      delay.delayTime.value = 0.48;
      const fb = c.createGain();
      fb.gain.value = 0.38;
      lp.connect(out);
      lp.connect(delay);
      delay.connect(fb).connect(delay);
      delay.connect(out);
      const notes = [293.66, 369.99, 440, 493.88, 587.33, 659.25, 739.99];
      every(() => {
        const t = c.currentTime + 0.05;
        const f = notes[Math.floor(Math.random() * notes.length)];
        for (const [m, a] of [
          [1, 0.5],
          [2, 0.08],
        ]) {
          const o = c.createOscillator();
          o.type = "sine";
          o.frequency.value = f * m;
          const g = c.createGain();
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(a, t + 2.2);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 7);
          o.connect(g).connect(lp);
          o.start(t);
          o.stop(t + 7.2);
        }
        return 2600 + Math.random() * 3200;
      });
      break;
    }
  }
  out.gain.exponentialRampToValueAtTime(level, c.currentTime + 2.5);
  return {
    out,
    stop: () => {
      const t = c.currentTime;
      out.gain.cancelScheduledValues(t);
      out.gain.setValueAtTime(Math.max(out.gain.value, 0.0001), t);
      out.gain.exponentialRampToValueAtTime(0.0001, t + 2);
      timers.forEach(clearTimeout);
      setTimeout(() => {
        stops.forEach((s) => {
          try {
            s();
          } catch {
            /* già fermo */
          }
        });
        out.disconnect();
      }, 2200);
    },
  };
}

/** Accende gli ambienti richiesti e spegne gli altri, con dissolvenza. */
export function setAmbience(list: Amb[]) {
  for (const [k, l] of layers) {
    if (!list.includes(k)) {
      l.stop();
      layers.delete(k);
    }
  }
  for (const k of list) {
    if (layers.has(k)) continue;
    const l = makeLayer(k);
    if (l) layers.set(k, l);
  }
}

export function stopAmbience() {
  setAmbience([]);
}

/* ================= effetti ================= */

/** Rintocco di campana in Re. */
export function chime() {
  const c = audio();
  if (!c || !master) return;
  const t = c.currentTime + 0.02;
  const strike = (f: number, at: number, vol: number) => {
    for (const [m, a] of [
      [1, 1],
      [2.01, 0.45],
      [2.76, 0.32],
      [5.4, 0.12],
      [8.93, 0.05],
    ]) {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sine";
      osc.frequency.value = f * m;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(vol * a, at + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 2.8 / Math.sqrt(m));
      osc.connect(g).connect(master!);
      osc.start(at);
      osc.stop(at + 3);
    }
  };
  strike(1174.66, t, 0.16);
  strike(880, t + 0.16, 0.09);
  buzz(18);
}

/** Breve disturbo da cambio scena. */
export function glitch() {
  const c = audio();
  if (!c || !master) return;
  const t = c.currentTime;
  for (let i = 0; i < 9; i++) noiseBurst(c, master, t + i * 0.035 + Math.random() * 0.02, 0.02 + Math.random() * 0.03, "bandpass", 900 + Math.random() * 2600, 1.2, 0.05);
}

/** Luce che cresce: un respiro acuto. */
export function swell(seconds = 6) {
  const c = audio();
  if (!c || !master) return;
  const t = c.currentTime;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.07, t + seconds * 0.7);
  g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  g.connect(master);
  for (const f of [587.33, 880, 1174.66, 1760]) {
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.value = f * (1 + (Math.random() - 0.5) * 0.004);
    const og = c.createGain();
    og.gain.value = 0.25;
    osc.connect(og).connect(g);
    osc.start(t);
    osc.stop(t + seconds + 0.1);
  }
  const src = c.createBufferSource();
  src.buffer = noise();
  src.loop = true;
  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.setValueAtTime(800, t);
  hp.frequency.exponentialRampToValueAtTime(6000, t + seconds);
  const ng = c.createGain();
  ng.gain.value = 0.15;
  src.connect(hp).connect(ng).connect(g);
  src.start(t);
  src.stop(t + seconds + 0.1);
}

/** Respiro guidato: dentro (sale) o fuori (scende). */
export function breath(inhale: boolean, ms: number) {
  const c = audio();
  if (!c || !master) return;
  const t = c.currentTime;
  const s = ms / 1000;
  const src = c.createBufferSource();
  src.buffer = noise();
  src.loop = true;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(inhale ? 350 : 1500, t);
  lp.frequency.exponentialRampToValueAtTime(inhale ? 1500 : 300, t + s);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(inhale ? 0.06 : 0.05, t + s * 0.55);
  g.gain.exponentialRampToValueAtTime(0.0001, t + s);
  src.connect(lp).connect(g).connect(master);
  src.start(t);
  src.stop(t + s + 0.1);
  // una nota che sale o scende, come la lanterna
  const o = c.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(inhale ? 220 : 330, t);
  o.frequency.exponentialRampToValueAtTime(inhale ? 330 : 220, t + s);
  const og = c.createGain();
  env(og, t, 0.035, s * 0.5, s * 0.5);
  o.connect(og).connect(master);
  o.start(t);
  o.stop(t + s + 0.1);
}

/** I tuoi passi sul pavimento di legno. */
export function steps(n = 6) {
  const c = audio();
  if (!c || !master) return;
  const t0 = c.currentTime + 0.05;
  for (let i = 0; i < n; i++) {
    const t = t0 + i * 0.58 + Math.random() * 0.05;
    const p = panner(c, i % 2 ? 0.25 : -0.25, -1.3, -0.2);
    p.connect(master);
    thump(c, p, t, 95, 55, 0.09, 0.35);
    noiseBurst(c, p, t, 0.07, "lowpass", 900, 0.8, 0.18);
    if (i === 3) noiseBurst(c, p, t + 0.12, 0.35, "bandpass", 420, 9, 0.06); // scricchiolio
    setTimeout(() => buzz(12), (t - c.currentTime) * 1000);
  }
}

/** Un colpo sulla porta. Da dietro la porta: attutito e lontano. */
export function knock(fromBehind = false) {
  const c = audio();
  if (!c || !master) return;
  const t = c.currentTime + 0.01;
  const p = fromBehind ? panner(c, 0.4, 0, -3.5) : panner(c, 0, 0, -0.8);
  let dest: AudioNode = p;
  p.connect(master);
  if (fromBehind) {
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 650;
    lp.connect(p);
    dest = lp;
  }
  thump(c, dest, t, 140, 70, 0.11, fromBehind ? 0.9 : 0.8);
  noiseBurst(c, dest, t, 0.035, "bandpass", 1100, 1.5, fromBehind ? 0.25 : 0.4);
  buzz(fromBehind ? 40 : 22);
}

/** Folata quando la porta si apre. */
export function whoosh() {
  const c = audio();
  if (!c || !master) return;
  const t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noise();
  src.loop = true;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 0.8;
  bp.frequency.setValueAtTime(250, t);
  bp.frequency.exponentialRampToValueAtTime(3200, t + 1.3);
  const g = c.createGain();
  env(g, t, 0.22, 0.5, 1.2);
  src.connect(bp).connect(g).connect(master);
  src.start(t);
  src.stop(t + 1.9);
}

/** Scricchiolio continuo della maniglia: set(velocità 0..1, posizione 0..1). */
export function creaker() {
  const c = audio();
  if (!c || !master) return { set: (_v: number, _p: number) => {}, stop: () => {} };
  const o = c.createOscillator();
  o.type = "sawtooth";
  o.frequency.value = 140;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 900;
  bp.Q.value = 7;
  const g = c.createGain();
  g.gain.value = 0.0001;
  const jitter = c.createBufferSource();
  jitter.buffer = noise();
  jitter.loop = true;
  const jg = c.createGain();
  jg.gain.value = 40;
  jitter.connect(jg).connect(o.frequency);
  o.connect(bp).connect(g).connect(master);
  o.start();
  jitter.start();
  return {
    set: (v: number, pos: number) => {
      const t = c.currentTime;
      g.gain.setTargetAtTime(Math.min(0.12, v * 0.12) + 0.0001, t, 0.03);
      o.frequency.setTargetAtTime(120 + pos * 160, t, 0.05);
      bp.frequency.setTargetAtTime(700 + pos * 900, t, 0.05);
    },
    stop: () => {
      g.gain.setTargetAtTime(0.0001, c.currentTime, 0.05);
      setTimeout(() => {
        o.stop();
        jitter.stop();
      }, 300);
    },
  };
}

/** Il "canto" della porta giusta mentre la cerchi: set(pan -1..1, vicinanza 0..1). */
export function humFinder() {
  const c = audio();
  if (!c || !master) return { set: (_p: number, _c: number) => {}, stop: () => {} };
  const g = c.createGain();
  g.gain.value = 0.0001;
  const pan = c.createStereoPanner();
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 600;
  const oscs = [196, 293.66, 392.5].map((f, i) => {
    const o = c.createOscillator();
    o.type = i === 1 ? "triangle" : "sine";
    o.frequency.value = f;
    const og = c.createGain();
    og.gain.value = i === 0 ? 0.5 : 0.22;
    o.connect(og).connect(lp);
    o.start();
    return o;
  });
  const trem = c.createOscillator();
  trem.frequency.value = 4.5;
  const tg = c.createGain();
  tg.gain.value = 0.25;
  const amp = c.createGain();
  amp.gain.value = 0.75;
  trem.connect(tg).connect(amp.gain);
  trem.start();
  lp.connect(amp).connect(pan).connect(g).connect(master);
  return {
    set: (p: number, close: number) => {
      const t = c.currentTime;
      pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, p)), t, 0.08);
      g.gain.setTargetAtTime(0.015 + close * close * 0.2, t, 0.1);
      lp.frequency.setTargetAtTime(400 + close * 2200, t, 0.1);
      trem.frequency.setTargetAtTime(3 + close * 5, t, 0.1);
    },
    stop: () => {
      g.gain.setTargetAtTime(0.0001, c.currentTime, 0.1);
      setTimeout(() => {
        oscs.forEach((o) => o.stop());
        trem.stop();
      }, 600);
    },
  };
}

/** Compatibilità: il vecchio "sottofondo". */
export function startDrone() {
  if (!layers.has("drone")) {
    const l = makeLayer("drone");
    if (l) layers.set("drone", l);
  }
}

export function stopDrone() {
  stopAmbience();
}

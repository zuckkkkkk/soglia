// Suoni sintetizzati al volo con Web Audio: rintocco, sottofondo, glitch e luce.
// Nessun file audio da scaricare.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let drone: { stop: () => void; gain: GainNode } | null = null;

export function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
  }
  return ctx;
}

/** Va chiamata dentro un tocco dell'utente (iOS). */
export async function unlockAudio() {
  const c = audio();
  if (c && c.state !== "running") {
    try {
      await c.resume();
    } catch {
      /* niente */
    }
  }
}

function out(): AudioNode | null {
  audio();
  return master;
}

/** Rintocco di campana in Re. */
export function chime() {
  const c = audio();
  const o = out();
  if (!c || !o) return;
  const t = c.currentTime + 0.02;
  const strike = (f: number, at: number, vol: number) => {
    const partials = [
      [1, 1],
      [2.01, 0.45],
      [2.76, 0.32],
      [5.4, 0.12],
      [8.93, 0.05],
    ];
    for (const [m, a] of partials) {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sine";
      osc.frequency.value = f * m;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(vol * a, at + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 2.8 / Math.sqrt(m));
      osc.connect(g).connect(o);
      osc.start(at);
      osc.stop(at + 3);
    }
  };
  strike(1174.66, t, 0.16); // Re6
  strike(880, t + 0.16, 0.09); // La5
}

/** Breve disturbo da cambio scena. */
export function glitch() {
  const c = audio();
  const o = out();
  if (!c || !o) return;
  const dur = 0.42;
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  let hold = 0;
  let val = 0;
  for (let i = 0; i < d.length; i++) {
    if (hold-- <= 0) {
      val = Math.random() * 2 - 1;
      hold = Math.floor(Math.random() * 60);
    }
    d[i] = val * (Math.random() < 0.97 ? 1 : 0);
  }
  const src = c.createBufferSource();
  src.buffer = buf;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1800;
  bp.Q.value = 0.8;
  const g = c.createGain();
  const t = c.currentTime;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.05, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(bp).connect(g).connect(o);
  src.start();
}

/** Luce che cresce: un respiro acuto. */
export function swell(seconds = 6) {
  const c = audio();
  const o = out();
  if (!c || !o) return;
  const t = c.currentTime;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.06, t + seconds * 0.7);
  g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  g.connect(o);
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
}

/** Tappeto sonoro leggerissimo, in Re. */
export function startDrone() {
  const c = audio();
  const o = out();
  if (!c || !o || drone) return;
  const g = c.createGain();
  g.gain.value = 0.0001;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 520;
  lp.connect(g).connect(o);
  const oscs: OscillatorNode[] = [];
  const voices: [number, OscillatorType, number][] = [
    [73.42, "sine", 0.5],
    [110, "sine", 0.32],
    [146.83, "triangle", 0.16],
    [220.4, "sine", 0.06],
  ];
  for (const [f, type, a] of voices) {
    const osc = c.createOscillator();
    osc.type = type;
    osc.frequency.value = f;
    const og = c.createGain();
    og.gain.value = a;
    osc.connect(og).connect(lp);
    osc.start();
    oscs.push(osc);
  }
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = c.createGain();
  lfoGain.gain.value = 160;
  lfo.connect(lfoGain).connect(lp.frequency);
  lfo.start();
  oscs.push(lfo);
  g.gain.exponentialRampToValueAtTime(0.06, c.currentTime + 4);
  drone = {
    gain: g,
    stop: () => {
      const t = c.currentTime;
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(Math.max(g.gain.value, 0.0001), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
      oscs.forEach((x) => x.stop(t + 1.6));
    },
  };
}

export function stopDrone() {
  drone?.stop();
  drone = null;
}

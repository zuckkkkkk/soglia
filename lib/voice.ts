// Voce narrante con la sintesi vocale del dispositivo (Web Speech API), in italiano.
// Se non c'è una voce italiana o la voce è spenta, il gioco va avanti coi sottotitoli.

export type VoiceInfo = { uri: string; name: string; local: boolean };

const synth = (): SpeechSynthesis | null =>
  typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;

export function voiceSupported(): boolean {
  return !!synth();
}

function score(v: SpeechSynthesisVoice): number {
  const n = v.name.toLowerCase();
  let s = 0;
  if (v.lang.toLowerCase() === "it-it") s += 20;
  if (/premium|enhanced|neural|natural|migliorat/.test(n)) s += 30;
  if (/google/.test(n)) s += 15;
  if (/alice|federica|emma|isabella|elsa|paola|diego|luca|giorgio|cosimo/.test(n)) s += 8;
  if (/compact|eloquence|grandma|grandpa|nonna|nonno|rocko|shelley|reed|sandy|flo/.test(n)) s -= 25;
  if (v.localService) s += 2;
  return s;
}

export function italianVoices(): SpeechSynthesisVoice[] {
  const s = synth();
  if (!s) return [];
  return s
    .getVoices()
    .filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith("it"))
    .sort((a, b) => score(b) - score(a));
}

/** Le voci arrivano in ritardo su molti browser: aspetta un attimo. */
export function loadVoices(timeout = 1500): Promise<SpeechSynthesisVoice[]> {
  const s = synth();
  if (!s) return Promise.resolve([]);
  const now = italianVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      s.removeEventListener?.("voiceschanged", finish);
      resolve(italianVoices());
    };
    s.addEventListener?.("voiceschanged", finish);
    setTimeout(finish, timeout);
  });
}

export function findVoice(uri?: string): SpeechSynthesisVoice | null {
  const list = italianVoices();
  if (!list.length) return null;
  return list.find((v) => v.voiceURI === uri) ?? list[0];
}

/** Sblocca la sintesi su iOS: va chiamata dentro un tocco dell'utente. */
export function unlockVoice() {
  const s = synth();
  if (!s) return;
  try {
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    u.lang = "it-IT";
    s.speak(u);
  } catch {
    /* niente */
  }
}

export function stopVoice() {
  try {
    synth()?.cancel();
  } catch {
    /* niente */
  }
}

/** Stima della durata di una parola, per i sottotitoli quando la voce tace. */
export function wordMs(word: string, rate: number) {
  const clean = word.replace(/[^\p{L}\p{N}]/gu, "");
  const pausePunct = /[.,:;?!…]$/.test(word) ? 220 : 0;
  return (150 + clean.length * 52 + pausePunct) / rate;
}

export type SpeakOpts = {
  voiceURI?: string;
  rate: number;
  onBoundary?: (charIndex: number) => void;
};

/**
 * Pronuncia una frase. Si risolve alla fine della frase, o dopo un tempo massimo
 * (alcuni browser non mandano l'evento di fine).
 */
export function speak(text: string, opts: SpeakOpts): Promise<"ended" | "timeout" | "error"> {
  const s = synth();
  if (!s) return Promise.resolve("error");
  return new Promise((resolve) => {
    let settled = false;
    const words = text.split(/\s+/).filter(Boolean);
    const est = words.reduce((t, w) => t + wordMs(w, opts.rate), 0);
    const settle = (r: "ended" | "timeout" | "error") => {
      if (settled) return;
      settled = true;
      clearTimeout(guard);
      resolve(r);
    };
    const guard = setTimeout(() => settle("timeout"), est * 2.2 + 4000);
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "it-IT";
      const v = findVoice(opts.voiceURI);
      if (v) u.voice = v;
      u.rate = opts.rate;
      u.pitch = 0.98;
      u.volume = 1;
      u.onend = () => settle("ended");
      u.onerror = () => settle("error");
      u.onboundary = (e) => {
        if (e.name === "word" || e.name === undefined) opts.onBoundary?.(e.charIndex);
      };
      s.speak(u);
      // Chrome a volte resta in pausa dopo un cancel: lo sblocchiamo.
      if (s.paused) s.resume();
    } catch {
      settle("error");
    }
  });
}

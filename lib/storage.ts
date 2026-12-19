// Tutto resta nel browser di chi gioca (localStorage). Niente server, niente account.

export type Settings = {
  voiceOn: boolean;
  /** voce del dispositivo (Web Speech) */
  voiceURI?: string;
  rate: number;
  music: boolean;
  /** usa la voce generata dal server, se disponibile */
  cloud: boolean;
  cloudVoice?: string;
};

export type Journey = {
  n: number;
  porta: "prima" | "seconda";
  data: string;
  mode: "solo" | "gruppo";
  nome: string;
  aperta: boolean;
  sorpresa?: string;
  trovato?: string;
  lasciato?: string;
  disegno?: string;
  luogo?: string;
  figura?: string;
  incontro?: string;
  ricevuta?: { chiave: string; da?: string };
};

const KEY_SETTINGS = "soglia.settings";
const KEY_COUNT = "soglia.count";
const KEY_HISTORY = "soglia.history";
const KEY_LASTNAME = "soglia.lastname";

function read<T>(k: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(k);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(k: string, v: unknown) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* niente */
  }
}

export const defaultSettings: Settings = { voiceOn: true, rate: 0.95, music: true, cloud: true };

export function getSettings(): Settings {
  return { ...defaultSettings, ...read<Partial<Settings>>(KEY_SETTINGS, {}) };
}

export function saveSettings(s: Settings) {
  write(KEY_SETTINGS, s);
}

export function peekCount(): number {
  return read<number>(KEY_COUNT, 0) + 1;
}

export function nextCount(): number {
  const n = read<number>(KEY_COUNT, 0) + 1;
  write(KEY_COUNT, n);
  return n;
}

export function getHistory(): Journey[] {
  return read<Journey[]>(KEY_HISTORY, []);
}

export function saveJourney(j: Journey) {
  const h = getHistory().filter((x) => x.n !== j.n);
  h.unshift(j);
  write(KEY_HISTORY, h.slice(0, 50));
}

export function getLastName(): string {
  return read<string>(KEY_LASTNAME, "");
}

export function setLastName(n: string) {
  write(KEY_LASTNAME, n);
}

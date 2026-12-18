// Dettatura vocale (Web Speech API, riconoscimento). Funziona su Chrome, Edge e Safari recenti.

type Rec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

function Ctor(): (new () => Rec) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function canListen() {
  return !!Ctor();
}

export type Listener = { stop: () => void };

/**
 * Ascolta fino a `maxMs`. onText riceve il testo trascritto finora (finale + provvisorio).
 */
export function listen(opts: {
  maxMs?: number;
  onText: (text: string) => void;
  onEnd: (error?: string) => void;
}): Listener | null {
  const C = Ctor();
  if (!C) return null;
  const rec = new C();
  rec.lang = "it-IT";
  rec.continuous = true;
  rec.interimResults = true;
  let finalText = "";
  let stopped = false;
  rec.onresult = (e) => {
    let interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) finalText += r[0].transcript + " ";
      else interim += r[0].transcript;
    }
    opts.onText((finalText + interim).replace(/\s+/g, " ").trim());
  };
  let err: string | undefined;
  rec.onerror = (e) => {
    err = e.error;
  };
  rec.onend = () => {
    clearTimeout(timer);
    opts.onEnd(err);
  };
  const timer = setTimeout(() => {
    if (!stopped) rec.stop();
  }, opts.maxMs ?? 60000);
  try {
    rec.start();
  } catch {
    return null;
  }
  return {
    stop: () => {
      stopped = true;
      try {
        rec.stop();
      } catch {
        /* niente */
      }
    },
  };
}

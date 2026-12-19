"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import AsciiField from "./AsciiField";
import Header from "./Header";
import Scramble from "./Scramble";
import { chiaviDiRiserva, primaPorta, secondaPorta } from "@/lib/script";
import { breath, chime, knock, setAmbience, stopAmbience, steps as playSteps, swell, unlockAudio, whoosh } from "@/lib/sound";
import { joinNames, pick, render, type Beat, type Ctx, type Line, type Mode, type Scene, type Script } from "@/lib/types";

// Modalità Custode: un amico legge il copione ad alta voce, gli altri chiudono gli occhi.
// Il telefono fa da gobbo: una battuta alla volta, con pause e indicazioni di regia.

const sp = (s: string, p: string): Line => ({ s, p });

const introLive: Beat[] = [
  { say: "Ciao." },
  { say: sp("Stavolta la voce sono io, ma il grosso del lavoro tocca a te.", "Stavolta la voce sono io, ma il grosso del lavoro tocca a voi.") },
  { say: sp("C'è una regola sola: quello che immagini va bene così com'è.", "C'è una regola sola: quello che immaginate va bene così com'è.") },
  { say: sp("Se ti va di raccontare, racconta. Se no, tienilo per te.", "E vale anche per quello che immaginano gli altri. Niente correzioni.") },
  { say: sp("Puoi fermarti quando vuoi.", "Potete fermarvi quando volete.") },
  {
    say: sp(
      "Ogni tanto ti farò una domanda: rispondi ad alta voce, senza aprire gli occhi.",
      "Ogni tanto vi farò una domanda: rispondete ad alta voce, a turno, senza aprire gli occhi."
    ),
  },
];

function liveScript(s: Script): Script {
  return { ...s, scenes: s.scenes.map((sc) => (sc.id === "messaggio" ? { ...sc, beats: introLive } : sc)) };
}

type Step =
  | { k: "say"; line: Line; key?: boolean }
  | { k: "pause"; ms: number }
  | { k: "fx"; fx: string }
  | { k: "ask"; scene: Scene }
  | { k: "end"; ending: "card" | "notToday" }
  | { k: "next"; scene: Scene };

function stepsOf(sc: Scene): Step[] {
  const out: Step[] = sc.beats.map((b) =>
    "say" in b ? { k: "say", line: b.say, key: b.key } : "pause" in b ? { k: "pause", ms: b.pause } : { k: "fx", fx: b.fx }
  );
  if (sc.ask) out.push({ k: "ask", scene: sc });
  else if (sc.end) out.push({ k: "end", ending: sc.end });
  else out.push({ k: "next", scene: sc });
  return out;
}

const fxCue: Record<string, string> = {
  inhale: "Respirate dentro, insieme, contando fino a quattro.",
  exhale: "E fuori, piano, contando fino a cinque.",
  steps: "Lascia che si sentano i passi. Un attimo di silenzio.",
  whoosh: "Un soffio d'aria.",
  brighten: "La lanterna si accende di più. Rallenta un po'.",
  dim: "La luce cala. Voce più bassa.",
  white: "Luce bianca. Parla piano, lascia spazio tra le frasi.",
  unwhite: "La luce torna normale.",
};

export default function Custode() {
  const [porta, setPorta] = useState<"prima" | "seconda">("prima");
  const [mode, setMode] = useState<Mode>("gruppo");
  const [chiave, setChiave] = useState("");
  const [da, setDa] = useState("");
  const [music, setMusic] = useState(true);
  const [on, setOn] = useState(false);
  const [names, setNames] = useState("");
  const [si, setSi] = useState(0); // scena
  const [ki, setKi] = useState(0); // passo nella scena
  const [left, setLeft] = useState(0);
  const historyRef = useRef<[number, number][]>([]);

  const script = useMemo(() => liveScript(porta === "prima" ? primaPorta : secondaPorta(!!da.trim())), [porta, da]);
  const scene = script.scenes[si];
  const steps = useMemo(() => stepsOf(scene), [scene]);
  const step = steps[Math.min(ki, steps.length - 1)];
  const [scelte, setScelte] = useState<{ luogo?: string; figura?: string }>({});
  const ctx: Ctx = { mode, nome: joinNames(names) || "[nome]", chiave: chiave || "[la chiave]", da: da || "qualcuno", ...scelte };

  // conto alla rovescia delle pause
  useEffect(() => {
    if (!on || step?.k !== "pause") return;
    setLeft(Math.round(step.ms / 1000));
    const id = setInterval(() => setLeft((x) => Math.max(0, x - 1)), 1000);
    return () => clearInterval(id);
  }, [on, si, ki, step]);

  // dal telefono del Custode: ambienti della scena ed effetti
  // le scene senza ambiente tengono quello della scena prima
  const amb = useMemo(() => {
    for (let i = si; i >= 0; i--) if (script.scenes[i].amb) return script.scenes[i].amb!;
    return [];
  }, [script, si]);
  useEffect(() => {
    if (on && music) setAmbience(amb);
  }, [on, music, amb]);

  useEffect(() => {
    if (!on || !music || step?.k !== "fx") return;
    if (step.fx === "inhale") breath(true, 4000);
    if (step.fx === "exhale") breath(false, 5000);
    if (step.fx === "steps") playSteps(6);
    if (step.fx === "white") swell(7);
    if (step.fx === "whoosh") whoosh();
  }, [on, music, step]);

  useEffect(() => {
    document.documentElement.classList.toggle("white", on && step?.k === "fx" && step.fx === "white");
  }, [on, step]);

  useEffect(
    () => () => {
      stopAmbience();
      document.documentElement.classList.remove("white");
    },
    []
  );

  const goScene = (idx: number) => {
    historyRef.current.push([si, ki]);
    setSi(idx);
    setKi(0);
  };

  const next = () => {
    if (!step) return;
    if (step.k === "next") {
      let i = step.scene.next ? script.scenes.findIndex((x) => x.id === step.scene.next) : si + 1;
      while (i < script.scenes.length && script.scenes[i].branch) i++;
      return goScene(i);
    }
    if (step.k === "ask" && step.scene.ask?.type !== "door" && step.scene.ask?.type !== "choice") {
      const sc = step.scene;
      let i = sc.next ? script.scenes.findIndex((x) => x.id === sc.next) : si + 1;
      while (i < script.scenes.length && script.scenes[i].branch) i++;
      return goScene(i);
    }
    if (step.k === "end") return;
    historyRef.current.push([si, ki]);
    setKi(ki + 1);
  };

  const back = () => {
    const prev = historyRef.current.pop();
    if (prev) {
      setSi(prev[0]);
      setKi(prev[1]);
    }
  };

  const begin = () => {
    unlockAudio();
    if (porta === "seconda" && !chiave.trim()) setChiave(chiaviDiRiserva[Math.floor(Math.random() * chiaviDiRiserva.length)]);
    historyRef.current = [];
    setScelte({});
    setSi(0);
    setKi(0);
    setOn(true);
    (navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<unknown> } }).wakeLock
      ?.request("screen")
      .catch(() => {});
  };

  const end = () => {
    stopAmbience();
    setOn(false);
  };

  useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        next();
      }
      if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // anteprima della prossima battuta
  const preview = (() => {
    for (let j = ki + 1; j < steps.length; j++) {
      const s = steps[j];
      if (s.k === "say") return render(s.line, ctx);
      if (s.k === "ask" || s.k === "end") return "";
    }
    return "";
  })();

  const pl = (s: string, p: string) => (mode === "gruppo" ? p : s);

  if (!on)
    return (
      <>
        <AsciiField calm />
        <Header />
        <main className="stage">
          <div className="col">
            <div className="label">FAI TU IL CUSTODE</div>
            <p className="lead" style={{ marginTop: 24 }}>
              Tu leggi, gli altri chiudono gli occhi. Il telefono ti mostra una battuta alla volta, le pause e quando fare le domande.
            </p>
            <p className="soft">Leggi piano, con la voce bassa. Nelle pause stai zitto davvero: è lì che succede tutto.</p>

            <div className="small" style={{ marginTop: 8 }}>quale porta</div>
            <div className="seg">
              <button type="button" className={porta === "prima" ? "on" : ""} onClick={() => setPorta("prima")}>
                la prima
              </button>
              <button type="button" className={porta === "seconda" ? "on" : ""} onClick={() => setPorta("seconda")}>
                la seconda
              </button>
            </div>

            <div className="small">chi ascolta</div>
            <div className="seg">
              <button type="button" className={mode === "solo" ? "on" : ""} onClick={() => setMode("solo")}>
                una persona
              </button>
              <button type="button" className={mode === "gruppo" ? "on" : ""} onClick={() => setMode("gruppo")}>
                più persone
              </button>
            </div>

            {porta === "seconda" && (
              <>
                <div className="field">
                  <label htmlFor="chiave">la chiave da lasciare</label>
                  <input id="chiave" value={chiave} onChange={(e) => setChiave(e.target.value)} placeholder="vuoto = una a caso" />
                </div>
                <div className="field">
                  <label htmlFor="da">chi l&apos;ha lasciata (facoltativo)</label>
                  <input id="da" value={da} onChange={(e) => setDa(e.target.value)} placeholder="es. Marta" />
                </div>
              </>
            )}

            <div className="settings" style={{ marginBottom: 18 }}>
              <div className="row">
                <span>musica di sottofondo da questo telefono</span>
                <button type="button" className={"toggle" + (music ? " on" : "")} onClick={() => setMusic(!music)}>
                  {music ? "accesa" : "spenta"}
                </button>
              </div>
            </div>

            <button type="button" className="btn boxed" onClick={begin}>
              Inizia a leggere
            </button>
          </div>
        </main>
      </>
    );

  return (
    <>
      <AsciiField calm glitchAt={0} white={step?.k === "fx" && step.fx === "white"} />
      <Header />
      <main className="stage" style={{ paddingTop: "calc(96px + env(safe-area-inset-top))" }}>
        <div className="col">
          <Scramble className="label" text={`CUSTODE · ${scene.title}`} />

          {step?.k === "say" && (
            <p className={"prompter" + (step.key ? " cue" : "")} style={step.key ? { fontStyle: "italic", fontSize: "clamp(24px,6.8vw,32px)" } : undefined}>
              {step.key ? `«${render(step.line, ctx)}»` : render(step.line, ctx)}
            </p>
          )}

          {step?.k === "pause" && (
            <p className="prompter cue">
              — pausa —
              <br />
              <span style={{ fontSize: "0.8em", color: "var(--dim)" }}>{left > 0 ? `${left} secondi di silenzio` : "quando vuoi, vai avanti"}</span>
            </p>
          )}

          {step?.k === "fx" && <p className="prompter cue">({fxCue[step.fx] ?? step.fx})</p>}

          {step?.k === "next" && <p className="prompter cue">(Prendi fiato. Scena successiva.)</p>}

          {step?.k === "ask" && step.scene.ask?.type === "name" && (
            <>
              <p className="prompter cue">
                {pl("Aspetta il nome che ti dice.", "Aspetta i nomi, uno a testa.")} Se vuoi, scrivilo qui: comparirà nel copione.
              </p>
              <div className="field">
                <label htmlFor="nomi">{pl("nome di viaggio", "nomi di viaggio")}</label>
                <input id="nomi" value={names} onChange={(e) => setNames(e.target.value)} placeholder="es. Luna, Remo, Gufo" autoComplete="off" />
              </div>
            </>
          )}

          {step?.k === "ask" && step.scene.ask?.type === "door" && (
            <>
              <p className="prompter cue">Aspetta la risposta. {pl("La apre?", "La aprono?")}</p>
              <div style={{ display: "flex", gap: 30 }}>
                <button type="button" className="btn big" onClick={() => goScene(script.scenes.findIndex((x) => x.id === "maniglia" || x.id === "oltre"))}>
                  Sì
                </button>
                <button type="button" className="btn big" onClick={() => goScene(script.scenes.findIndex((x) => x.id === "calma"))}>
                  No
                </button>
              </div>
            </>
          )}

          {step?.k === "ask" && step.scene.ask?.type === "choice" && (() => {
            const a = step.scene.ask;
            return (
              <>
                <p className="prompter cue">
                  {pick(a.title, mode)} {pl("Aspetta che scelga.", "Lascia che decidano insieme.")} Poi tocca la scelta: il copione prende quella strada.
                </p>
                <div className="choices">
                  {a.options.map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      className="choice"
                      onClick={() => {
                        setScelte((x) => ({ ...x, [a.key]: o.value }));
                        goScene(script.scenes.findIndex((x) => x.id === o.goto));
                      }}
                    >
                      {pick(o.label, mode)}
                    </button>
                  ))}
                </div>
              </>
            );
          })()}

          {step?.k === "ask" && step.scene.ask?.type === "seek" && (
            <p className="prompter cue">
              {pl(
                "Chiedi di cercare la porta a occhi chiusi e di indicarla con la mano. Quando la indica, vai avanti.",
                "Chiedi a tutti di cercare la porta a occhi chiusi e di indicarla con la mano. Quando tutti indicano, vai avanti."
              )}
            </p>
          )}

          {step?.k === "ask" && step.scene.ask?.type === "draw" && (
            <p className="prompter cue">
              {pl("Chiedi di disegnarla col dito sul tavolo, a occhi chiusi.", "Chiedi a tutti di disegnarla col dito sul tavolo, a occhi chiusi.")}{" "}
              Lascia una decina di secondi.
            </p>
          )}

          {step?.k === "ask" && step.scene.ask?.type === "knock" && (
            <>
              <p className="prompter cue">
                {pl("Fagli bussare tre volte sul tavolo.", "Falli bussare tre volte sul tavolo, uno alla volta o tutti insieme.")} Poi
                fai rispondere la porta da questo telefono.
              </p>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  knock(true);
                  setTimeout(() => knock(true), 420);
                }}
              >
                ♪ la porta risponde
              </button>
            </>
          )}

          {step?.k === "ask" && step.scene.ask?.type === "knob" && (
            <>
              <p className="prompter cue">{pl("Lascia che giri la maniglia nell'aria, con la mano.", "Lasciate che girino la maniglia nell'aria, con la mano.")}</p>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  knock(false);
                  whoosh();
                }}
              >
                ♪ la porta si apre
              </button>
            </>
          )}

          {step?.k === "ask" && step.scene.ask?.type === "blow" && (
            <>
              <p className="prompter cue">{pl("Chiedi di soffiare piano verso la lanterna.", "Chiedi a tutti di soffiare piano verso la lanterna.")}</p>
              <button type="button" className="btn" onClick={() => swell(6)}>
                ♪ la luce cresce
              </button>
            </>
          )}

          {step?.k === "ask" && step.scene.ask?.type === "touch" && (
            <p className="prompter cue">
              Silenzio. Lascia tutto il tempo che serve, anche qualche minuto. Se raccontano, ascolta senza commentare. Quando hanno finito, vai
              avanti.
            </p>
          )}

          {step?.k === "ask" && step.scene.ask?.type === "question" && (
            <p className="prompter cue">
              Ascolta {pl("la risposta", "le risposte, una alla volta")}. Niente commenti: solo «grazie».
              <br />
              <span style={{ color: "var(--dim)", fontSize: "0.85em" }}>{pick(step.scene.ask.title, mode)}</span>
            </p>
          )}

          {step?.k === "end" && step.ending === "card" && (
            <>
              <p className="prompter cue">Fine del viaggio. Lascia qualche secondo di silenzio prima di accendere le luci.</p>
              <div className="actions">
                <button type="button" className="btn" onClick={begin}>
                  Da capo
                </button>
                <Link href="/" className="btn ghost" onClick={end}>
                  torna alla home
                </Link>
              </div>
            </>
          )}

          {step?.k === "end" && step.ending === "notToday" && (
            <>
              <p className="prompter cue">La porta resta chiusa, e va bene così. Potete riprovare quando volete.</p>
              <div className="actions">
                <button type="button" className="btn" onClick={() => goScene(script.scenes.findIndex((x) => x.id === "maniglia"))}>
                  {pl("Ha cambiato idea: la apre", "Hanno cambiato idea: la aprono")}
                </button>
                <button type="button" className="btn ghost" onClick={end}>
                  chiudi
                </button>
              </div>
            </>
          )}

          <p className="prompter-next">{preview}</p>
        </div>
      </main>

      <div className="dock">
        <div className="ctrl">
          <button type="button" className="btn" onClick={back} disabled={!historyRef.current.length}>
            ← indietro
          </button>
          <button type="button" className="btn" onClick={() => chime()} title="Suona il rintocco">
            ♪ rintocco
          </button>
          {step?.k !== "end" && !(step?.k === "ask" && (step.scene.ask?.type === "door" || step.scene.ask?.type === "choice")) && (
            <button type="button" className="btn mark" onClick={next} style={{ color: "var(--amber)", fontSize: 18 }}>
              avanti →
            </button>
          )}
        </div>
        <button type="button" className="btn ghost" onClick={end} style={{ fontSize: 14, minHeight: 36, padding: "4px 10px" }}>
          esci dal copione
        </button>
      </div>
    </>
  );
}

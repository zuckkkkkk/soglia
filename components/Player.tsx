"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import AsciiField from "./AsciiField";
import Header from "./Header";
import Lantern from "./Lantern";
import Scramble from "./Scramble";
import Subtitle from "./Subtitle";
import SettingsBox from "./Settings";
import EndCard from "./EndCard";
import { ChoiceStep, DoorStep, NameStep, NotToday, QuestionStep, TouchStep } from "./Steps";
import { BlowStep, DrawStep, KnobStep, KnockStep, SeekStep } from "./Interactions";
import { Engine, type EngineState } from "@/lib/engine";
import { chiaviDiRiserva, primaPorta, secondaPorta } from "@/lib/script";
import {
  defaultSettings,
  getLastName,
  getSettings,
  nextCount,
  peekCount,
  saveJourney,
  saveSettings,
  setLastName,
  type Settings,
} from "@/lib/storage";
import { setAmbience, stopAmbience, unlockAudio } from "@/lib/sound";
import { stopVoice, unlockVoice } from "@/lib/voice";
import { CloudNarrator, prepareOnServer, voiceStatus, type VoiceStatus } from "@/lib/narrator";
import { decodeDrawing, encodeDrawing, svgPath } from "@/lib/drawing";
import { scriptKeyOf } from "@/lib/voce/lines";
import { joinNames, pick, render, type Mode } from "@/lib/types";
import type { KeyGift } from "@/lib/key";

type Props = { porta: "prima" | "seconda"; gift?: KeyGift | null };

type WakeLock = { release: () => Promise<void> };

// interazioni che hanno una scena propria: la lanterna grande si nasconde
const OWN_STAGE = new Set(["seek", "draw", "knock", "knob", "blow"]);

export default function Player({ porta, gift = null }: Props) {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [mode, setMode] = useState<Mode>("solo");
  const [n, setN] = useState(0);
  const [st, setSt] = useState<EngineState | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [received, setReceived] = useState<KeyGift | null>(gift);
  const [vs, setVs] = useState<VoiceStatus>({ provider: null });
  const eng = useRef<Engine | null>(null);
  const saved = useRef(false);
  const autoPaused = useRef(false);
  const panelPaused = useRef(false);
  const wake = useRef<WakeLock | null>(null);

  useEffect(() => {
    setSettings(getSettings());
    setN(peekCount());
    voiceStatus().then(setVs);
  }, []);

  useEffect(() => setReceived(gift), [gift]);

  const cloudOn = !!vs.provider && settings.cloud && settings.voiceOn;
  const scriptKey = scriptKeyOf(porta, porta === "seconda" ? !!gift?.da : false);

  // appena si sa la modalità, il server prepara in anticipo le battute fisse
  useEffect(() => {
    if (cloudOn) prepareOnServer(scriptKey, mode, settings.cloudVoice);
  }, [cloudOn, scriptKey, mode, settings.cloudVoice]);

  const updateSettings = (s: Settings) => {
    setSettings(s);
    saveSettings(s);
    eng.current?.updateSettings(s);
  };

  const white = !!st?.white;
  useEffect(() => {
    document.documentElement.classList.toggle("white", white);
    return () => document.documentElement.classList.remove("white");
  }, [white]);

  const requestWake = async () => {
    try {
      const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<WakeLock> } };
      wake.current = (await nav.wakeLock?.request("screen")) ?? null;
    } catch {
      /* niente */
    }
  };

  const start = () => {
    unlockAudio();
    if (!cloudOn) unlockVoice();
    const num = nextCount();
    setN(num);
    saved.current = false;
    let key: KeyGift | null = null;
    if (porta === "seconda") {
      key = gift ?? { chiave: chiaviDiRiserva[Math.floor(Math.random() * chiaviDiRiserva.length)] };
      setReceived(key);
    }
    const sk = scriptKeyOf(porta, !!key?.da);
    const script = porta === "prima" ? primaPorta : secondaPorta(!!key?.da);
    const cloud = cloudOn ? new CloudNarrator(mode, settings.cloudVoice) : null;
    const e = new Engine(script, sk, { mode, nome: "", chiave: key?.chiave, da: key?.da }, settings, cloud, (s) => setSt(s));
    eng.current = e;
    e.start();
    requestWake();
  };

  const stopAll = useCallback(() => {
    eng.current?.stop();
    eng.current = null;
    stopVoice();
    stopAmbience();
    wake.current?.release().catch(() => {});
    wake.current = null;
    setSt(null);
    setN(peekCount());
  }, []);

  useEffect(() => () => stopAll(), [stopAll]);

  // telefono bloccato o app in secondo piano: pausa e ripresa automatiche
  useEffect(() => {
    const onVis = () => {
      const e = eng.current;
      if (!e) return;
      if (document.hidden) {
        if (e.state.phase === "beats" && !e.state.paused) {
          autoPaused.current = true;
          e.pause();
        }
      } else {
        unlockAudio();
        if (autoPaused.current) {
          autoPaused.current = false;
          e.resume();
        }
        if (e.state.phase !== "idle") requestWake();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // tastiera: spazio = pausa, freccia destra = salta
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const e = eng.current;
      if (!e || e.state.phase !== "beats") return;
      const tag = (ev.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (ev.key === " ") {
        ev.preventDefault();
        e.togglePause();
      }
      if (ev.key === "ArrowRight") e.skip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // fine partita: salva il passaggio nel diario
  useEffect(() => {
    const e = eng.current;
    if (!e || !st || st.phase !== "end" || saved.current) return;
    saved.current = true;
    saveJourney({
      n,
      porta,
      data: new Date().toISOString(),
      mode: e.ctx.mode,
      nome: e.ctx.nome,
      aperta: e.opened,
      sorpresa: e.answers.sorpresa,
      trovato: e.answers.trovato,
      lasciato: e.answers.lasciato,
      disegno: e.drawing ? encodeDrawing(e.drawing) : undefined,
      luogo: e.ctx.luogo,
      figura: e.ctx.figura,
      incontro: e.answers.incontro,
      ricevuta: porta === "seconda" && received ? { chiave: received.chiave, da: received.da } : undefined,
    });
    setAmbience(st.ending === "card" ? ["pad"] : ["room", "crackle"]);
    const t = setTimeout(() => stopAmbience(), 9000);
    wake.current?.release().catch(() => {});
    wake.current = null;
    return () => clearTimeout(t);
  }, [st, n, porta, received]);

  const onPanel = useCallback((open: boolean) => {
    const e = eng.current;
    if (!e) return;
    if (open && e.state.phase === "beats" && !e.state.paused) {
      panelPaused.current = true;
      e.pause();
    } else if (!open && panelPaused.current) {
      panelPaused.current = false;
      e.resume();
    }
  }, []);

  const e = eng.current;
  const playing = !!st && st.phase !== "idle";
  const ctxMode = e?.ctx.mode ?? mode;
  const askType = st?.phase === "ask" ? st.ask?.type : undefined;
  const ownStage = !!askType && OWN_STAGE.has(askType);
  const giftDrawing = porta === "seconda" ? decodeDrawing(received?.disegno) : null;

  return (
    <>
      <AsciiField white={white} glitchAt={st?.glitchAt ?? 0} calm={ownStage} />
      <Header onOpenChange={onPanel} />
      <main className="stage" data-scene={st?.sceneId ?? ""}>
        <div className="col">
          {!playing && (
            <Intro
              porta={porta}
              n={n}
              mode={mode}
              setMode={setMode}
              gift={gift}
              onStart={start}
              showSettings={showSettings}
              setShowSettings={setShowSettings}
              settings={settings}
              updateSettings={updateSettings}
              vs={vs}
            />
          )}

          {playing && st && e && st.phase !== "end" && (
            <>
              <Scramble className="label" text={`PASSAGGIO № ${n} · ${st.label}`} />
              {!ownStage && (
                <Lantern
                  level={st.lantern}
                  ms={st.lanternMs}
                  ring={st.phase === "ask"}
                  onPress={askType === "touch" ? () => e.answer() : undefined}
                  label="Tocca la lanterna per tornare"
                />
              )}
              {st.phase === "beats" && st.line && <Subtitle words={st.line.words} shown={st.line.shown} keyLine={st.line.key} />}
              {st.phase === "beats" && st.line?.key && giftDrawing && (
                <svg className="drawing" viewBox="0 0 100 100" style={{ width: "min(38vw, 150px)" }} aria-label="Il disegno che ti hanno lasciato">
                  <path d={svgPath(giftDrawing, 100)} />
                </svg>
              )}
              {st.phase === "beats" && !st.line && <p className="sub" />}
              {st.phase === "beats" && <div className="voiceload">{st.loading ? "la voce sta arrivando…" : ""}</div>}

              {st.phase === "ask" && st.ask?.type === "name" && (
                <NameStep
                  mode={ctxMode}
                  initial={porta === "seconda" ? getLastName() : ""}
                  onDone={(raw) => {
                    setLastName(raw);
                    e.answer(joinNames(raw));
                  }}
                />
              )}
              {st.phase === "ask" && st.ask?.type === "door" && <DoorStep mode={ctxMode} onChoose={(y) => e.answer(y ? "yes" : "no")} />}
              {st.phase === "ask" && st.ask?.type === "touch" && (
                <TouchStep title={render(st.ask.title, e.ctx)} button={st.ask.button} onTouch={() => e.answer()} />
              )}
              {st.phase === "ask" && st.ask?.type === "question" && (
                <QuestionStep key={st.ask.field} mode={ctxMode} title={pick(st.ask.title, ctxMode)} onDone={(t) => e.answer(t)} />
              )}
              {st.phase === "ask" && st.ask?.type === "choice" && (
                <ChoiceStep
                  key={st.sceneId}
                  mode={ctxMode}
                  title={pick(st.ask.title, ctxMode)}
                  options={st.ask.options.map((o) => ({ value: o.value, label: pick(o.label, ctxMode) }))}
                  onChoose={(v) => e.answer(v)}
                />
              )}
              {st.phase === "ask" && st.ask?.type === "seek" && <SeekStep key={st.sceneId} title={pick(st.ask.title, ctxMode)} onDone={() => e.answer()} />}
              {st.phase === "ask" && st.ask?.type === "draw" && (
                <DrawStep key={st.sceneId} title={pick(st.ask.title, ctxMode)} onDone={(s) => e.answer(undefined, s)} />
              )}
              {st.phase === "ask" && st.ask?.type === "knock" && <KnockStep key={st.sceneId} title={pick(st.ask.title, ctxMode)} onDone={() => e.answer()} />}
              {st.phase === "ask" && st.ask?.type === "knob" && <KnobStep key={st.sceneId} title={pick(st.ask.title, ctxMode)} onDone={() => e.answer()} />}
              {st.phase === "ask" && st.ask?.type === "blow" && <BlowStep key={st.sceneId} title={pick(st.ask.title, ctxMode)} onDone={() => e.answer()} />}

              {st.voiceFailed && st.phase === "beats" && <p className="small">La voce non risponde: continuo con i sottotitoli.</p>}
            </>
          )}

          {playing && st && e && st.phase === "end" && st.ending === "notToday" && (
            <>
              <Scramble className="label" text={`PASSAGGIO № ${n} · NON OGGI`} />
              <div style={{ height: 40 }} />
              <NotToday
                mode={ctxMode}
                nome={e.ctx.nome}
                onOpen={() => {
                  saved.current = false;
                  e.jumpTo("maniglia");
                }}
                onRestart={stopAll}
              />
            </>
          )}

          {playing && st && e && st.phase === "end" && st.ending === "card" && (
            <>
              <div style={{ height: 30 }} />
              <EndCard
                n={n}
                porta={porta}
                mode={ctxMode}
                nome={e.ctx.nome}
                answers={e.answers}
                drawing={e.drawing}
                luogo={e.ctx.luogo}
                figura={e.ctx.figura}
                received={porta === "seconda" ? received : null}
                onAgain={stopAll}
              />
            </>
          )}
        </div>
      </main>

      {playing && st && st.phase === "beats" && e && (
        <div className="dock">
          <div className="bar" aria-hidden="true">
            <i style={{ width: `${Math.round(st.progress * 100)}%` }} />
          </div>
          <div className="ctrl">
            <button type="button" className="btn" onClick={stopAll}>
              ← ferma
            </button>
            <button type="button" className={"btn" + (st.paused ? " on mark" : "")} onClick={() => e.togglePause()}>
              {st.paused ? "riprendi" : "pausa"}
            </button>
            <button type="button" className="btn" onClick={() => e.skip()}>
              salta →
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function Intro(p: {
  porta: "prima" | "seconda";
  n: number;
  mode: Mode;
  setMode: (m: Mode) => void;
  gift: KeyGift | null;
  onStart: () => void;
  showSettings: boolean;
  setShowSettings: (b: boolean) => void;
  settings: Settings;
  updateSettings: (s: Settings) => void;
  vs: VoiceStatus;
}) {
  const pl = (s: string, g: string) => (p.mode === "gruppo" ? g : s);
  return (
    <>
      <div className="label">
        {p.porta === "prima" ? "LA PRIMA PORTA" : "LA SECONDA PORTA"} · PASSAGGIO № {p.n || "…"}
      </div>
      <Lantern ring />
      {p.porta === "prima" ? (
        <p className="lead">Una porta. Da soli o in compagnia.</p>
      ) : p.gift ? (
        <p className="lead">
          {p.gift.da ? `C'è una chiave per te, da ${p.gift.da}.` : "Qualcuno ti ha lasciato una chiave."} Ti aspetta davanti a una porta:
          stavolta la apri con quella.
        </p>
      ) : (
        <p className="lead">
          Nessuno ti ha ancora mandato una chiave, quindi ne prendo una dal corridoio. Per riceverne una vera, chiedi a un amico di giocare la
          prima porta e di mandarti la sua.
        </p>
      )}
      <div className="seg" role="group" aria-label="Quanti siete">
        <button type="button" className={p.mode === "solo" ? "on" : ""} onClick={() => p.setMode("solo")} aria-pressed={p.mode === "solo"}>
          da solo
        </button>
        <button type="button" className={p.mode === "gruppo" ? "on" : ""} onClick={() => p.setMode("gruppo")} aria-pressed={p.mode === "gruppo"}>
          in compagnia
        </button>
      </div>
      <p className="soft">
        {pl(
          "Cuffie, volume alto, luce bassa. Premi avvia, chiudi gli occhi e lasciati guidare: i suoni ti gireranno intorno.",
          "Telefono in mezzo a voi, volume alto, luce bassa. Premete avvia, chiudete gli occhi e lasciatevi guidare."
        )}
      </p>
      <p className="lead">
        {pl(
          "Al rintocco apri gli occhi: la porta ti chiederà di cercare, disegnare, bussare, scegliere. Dall'altra parte c'è qualcuno che ti aspetta.",
          "Al rintocco aprite gli occhi: chi tiene il telefono cerca, disegna, bussa per tutti. Le scelte le fate insieme."
        )}
      </p>
      <button type="button" className="btn boxed" onClick={p.onStart} style={{ marginTop: 10 }}>
        Avvia
      </button>
      <p className="small" style={{ marginTop: 18 }}>
        Gratis · circa {p.porta === "prima" ? "20" : "10"} minuti · {p.vs.provider && p.settings.cloud ? "voce narrante vera" : "voce del dispositivo"}
      </p>
      <button type="button" className="btn ghost" onClick={() => p.setShowSettings(!p.showSettings)}>
        {p.showSettings ? "chiudi impostazioni" : "voce e suoni"}
      </button>
      {p.showSettings && <SettingsBox value={p.settings} onChange={p.updateSettings} vs={p.vs} />}
    </>
  );
}

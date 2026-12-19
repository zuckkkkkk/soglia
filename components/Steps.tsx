"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { canListen, listen, type Listener } from "@/lib/listen";
import type { Mode } from "@/lib/types";

const pl = (mode: Mode, s: string, p: string) => (mode === "gruppo" ? p : s);

/* ---------- nome di viaggio ---------- */

export function NameStep({ mode, initial, onDone }: { mode: Mode; initial?: string; onDone: (name: string) => void }) {
  const [v, setV] = useState(initial ?? "");
  const [warn, setWarn] = useState(false);
  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!v.trim()) return setWarn(true);
    onDone(v.trim());
  };
  return (
    <form className="col" onSubmit={submit}>
      <p className="lead">{pl(mode, "Come posso chiamarti?", "Come posso chiamarvi?")}</p>
      <p className="soft">{pl(mode, "Il primo nome che ti viene in mente.", "Il primo nome che vi viene in mente, uno a testa.")}</p>
      <div className="field">
        <label htmlFor="nome">{pl(mode, "Il tuo nome di viaggio", "I vostri nomi di viaggio")}</label>
        <input
          id="nome"
          value={v}
          maxLength={80}
          autoComplete="off"
          autoCapitalize="words"
          enterKeyHint="go"
          placeholder={pl(mode, "tocca per scrivere", "es. Luna, Remo, Gufo")}
          onChange={(e) => (setV(e.target.value), setWarn(false))}
        />
      </div>
      <button type="submit" className="btn">
        {pl(mode, "È il mio nome", "Sono i nostri nomi")}
      </button>
      <div className="hint">{warn ? pl(mode, "il primo nome che ti viene in mente", "il primo nome che vi viene in mente") : ""}</div>
    </form>
  );
}

/* ---------- sì o no ---------- */

export function DoorStep({ mode, onChoose }: { mode: Mode; onChoose: (yes: boolean) => void }) {
  return (
    <div className="col">
      <p className="lead">{pl(mode, "La apri?", "La aprite?")}</p>
      <p className="soft">Sì, o no.</p>
      <div style={{ display: "flex", gap: "clamp(20px, 10vw, 70px)", justifyContent: "center" }}>
        <button type="button" className="btn big" onClick={() => onChoose(true)}>
          Sì
        </button>
        <button type="button" className="btn big" onClick={() => onChoose(false)}>
          No
        </button>
      </div>
    </div>
  );
}

/* ---------- tocca la lanterna ---------- */

export function TouchStep({ title, button, onTouch }: { title: string; button: string; onTouch: () => void }) {
  return (
    <div className="col">
      <p className="lead">{title}</p>
      <button type="button" className="btn ink" onClick={onTouch} style={{ marginTop: 18 }}>
        {button}
      </button>
    </div>
  );
}

/* ---------- domande ---------- */

export function QuestionStep({ mode, title, onDone }: { mode: Mode; title: string; onDone: (text: string) => void }) {
  const [text, setText] = useState("");
  const [rec, setRec] = useState(false);
  const [secs, setSecs] = useState(60);
  const [err, setErr] = useState("");
  const listener = useRef<Listener | null>(null);
  const base = useRef("");
  const [hasMic, setHasMic] = useState(false);

  useEffect(() => {
    setHasMic(canListen());
    return () => listener.current?.stop();
  }, []);

  useEffect(() => {
    if (!rec) return;
    setSecs(60);
    const id = setInterval(() => setSecs((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [rec]);

  const toggleMic = () => {
    if (rec) {
      listener.current?.stop();
      return;
    }
    setErr("");
    base.current = text ? text.trim() + " " : "";
    const l = listen({
      maxMs: 60000,
      onText: (t) => setText(base.current + t),
      onEnd: (e) => {
        setRec(false);
        listener.current = null;
        if (e === "not-allowed" || e === "service-not-allowed") setErr("Il microfono non è permesso: scrivilo qui sotto.");
        else if (e && e !== "no-speech" && e !== "aborted") setErr("La dettatura non ha funzionato: puoi scriverlo.");
      },
    });
    if (!l) {
      setErr("La dettatura non è disponibile qui: scrivilo qui sotto.");
      return;
    }
    listener.current = l;
    setRec(true);
  };

  const done = () => {
    listener.current?.stop();
    onDone(text.trim());
  };

  return (
    <div className="col">
      <p className="lead">{title}</p>
      <p className="soft">
        {hasMic
          ? pl(
              mode,
              "Dillo ad alta voce, fino a un minuto: le parole compaiono qui sotto. Oppure scrivilo. Resta tutto sul tuo telefono.",
              "Ditelo ad alta voce, fino a un minuto: le parole compaiono qui sotto. Oppure scrivetelo. Resta tutto su questo telefono."
            )
          : pl(
              mode,
              "Scrivilo qui sotto, oppure salta. Resta tutto sul tuo telefono.",
              "Scrivetelo qui sotto, oppure saltate. Resta tutto su questo telefono."
            )}
      </p>
      {hasMic && (
        <button type="button" className={"btn" + (rec ? " mark" : "")} onClick={toggleMic}>
          {rec ? "Ho finito di parlare" : "Parla"}
        </button>
      )}
      <div className="rec">
        {rec ? (
          <>
            <span className="dot" />
            ti ascolto · {secs}s
          </>
        ) : (
          err
        )}
      </div>
      <div className="box">
        <textarea
          id="risposta"
          aria-label={title}
          placeholder="oppure tocca qui e scrivi"
          value={text}
          maxLength={600}
          onChange={(e) => setText(e.target.value)}
        />
      </div>
      <button type="button" className="btn" onClick={done}>
        {text.trim() ? "Fatto" : "Salta"}
      </button>
    </div>
  );
}

/* ---------- non oggi ---------- */

export function NotToday({
  mode,
  nome,
  onOpen,
  onRestart,
}: {
  mode: Mode;
  nome: string;
  onOpen: () => void;
  onRestart: () => void;
}) {
  return (
    <div className="col">
      <p className="lead">Grazie per il viaggio fin qui, {nome}.</p>
      <p className="lead">
        {pl(mode, "Non hai aperto la porta, e va benissimo.", "Non avete aperto la porta, e va benissimo.")} Non scappa.
      </p>
      <p className="soft">
        {pl(
          mode,
          "Quando vorrai, torna qui: la troverai esattamente dove l'hai lasciata.",
          "Quando vorrete, tornate qui: la troverete esattamente dove l'avete lasciata."
        )}
      </p>
      <div className="actions">
        <button type="button" className="btn" onClick={onOpen}>
          {pl(mode, "La apro adesso", "La apriamo adesso")}
        </button>
        <Link href="/seconda-porta/" className="btn ink">
          La seconda porta →
        </Link>
        <button type="button" className="btn ghost" onClick={onRestart}>
          torna all&apos;inizio
        </button>
      </div>
    </div>
  );
}

/* ---------- scelte della storia ---------- */

export function ChoiceStep({
  mode,
  title,
  options,
  onChoose,
}: {
  mode: Mode;
  title: string;
  options: { value: string; label: string }[];
  onChoose: (value: string) => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="col">
      <p className="lead">{title}</p>
      {mode === "gruppo" && <p className="soft">Decidete insieme: chi tiene il telefono tocca la scelta.</p>}
      <div className="choices">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            className={"choice" + (picked === o.value ? " on" : "")}
            disabled={!!picked}
            onClick={() => {
              setPicked(o.value);
              setTimeout(() => onChoose(o.value), 500);
            }}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type PanelId = "come" | "info" | null;

export default function Header({ onOpenChange }: { onOpenChange?: (open: boolean) => void }) {
  const [panel, setPanel] = useState<PanelId>(null);

  useEffect(() => {
    onOpenChange?.(panel !== null);
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPanel(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel, onOpenChange]);

  return (
    <>
      <header className="top">
        <Link href="/" className="brand">
          SOGLIA
        </Link>
        <nav className="nav" aria-label="Menu">
          <Link href="/">gioca</Link>
          <button type="button" className={panel === "come" ? "on" : ""} onClick={() => setPanel(panel === "come" ? null : "come")}>
            come
          </button>
          <button type="button" className={panel === "info" ? "on" : ""} onClick={() => setPanel(panel === "info" ? null : "info")}>
            info
          </button>
        </nav>
      </header>
      {panel && (
        <div className="panel" role="dialog" aria-modal="true" aria-label={panel === "come" ? "Come si gioca" : "Informazioni"}>
          <button type="button" className="btn ghost close" onClick={() => setPanel(null)}>
            × chiudi
          </button>
          <div className="inner">{panel === "come" ? <Come /> : <Info />}</div>
        </div>
      )}
    </>
  );
}

function Come() {
  return (
    <>
      <h2>Come si gioca</h2>
      <p>
        Soglia si gioca tutto nell&apos;immaginazione. Non c&apos;è niente da vincere e niente di sbagliato: quello che vedi a occhi chiusi
        è la partita.
      </p>
      <ol>
        <li>Volume su. Cuffie se giochi da solo; se siete in più, telefono in mezzo al tavolo in vivavoce.</li>
        <li>Scegli &quot;da solo&quot; o &quot;in compagnia&quot;, premi avvia e chiudi gli occhi. La voce ti guida.</li>
        <li>Quando senti il rintocco apri gli occhi un momento: la pagina ti chiede un nome, un sì o un no, o di toccare la lanterna.</li>
        <li>Alla fine ci sono due domande. Puoi rispondere a voce (se il telefono lo permette), scrivere o saltare.</li>
      </ol>

      <h3>Con gli amici</h3>
      <p>Ci sono tre modi, in ordine di intensità:</p>
      <ul>
        <li>
          <b>Tutti insieme, una voce sola.</b> Scegliete &quot;in compagnia&quot;: la voce parla al plurale e vi invita a raccontare ad alta
          voce, a turno, quello che vedete.
        </li>
        <li>
          <b>Uno fa il Custode.</b> Apri &quot;Fai tu il Custode&quot;: il tuo telefono diventa un gobbo con il copione, le pause e le domande.
          Leggi tu ad alta voce, gli altri chiudono gli occhi. È il modo più bello: la voce è una persona vera.
        </li>
        <li>
          <b>A distanza, con la chiave.</b> Alla fine della prima porta lasci una &quot;chiave&quot;. Mandala a un amico: per lui si apre la
          seconda porta, che parte proprio da quello che hai lasciato. Poi lui ne lascia una a qualcun altro.
        </li>
      </ul>

      <h3>Consigli</h3>
      <ul>
        <li>Seduti comodi, luce bassa. Dieci minuti senza interruzioni.</li>
        <li>Non correggete quello che immaginano gli altri. Se uno dice che la porta è di gelatina, è di gelatina.</li>
        <li>Puoi mettere in pausa, saltare una scena o fermarti quando vuoi con i comandi in basso.</li>
      </ul>
    </>
  );
}

function Info() {
  return (
    <>
      <h2>Informazioni</h2>
      <p>
        Soglia è una versione italiana, fatta per giocare con gli amici, di{" "}
        <a href="https://sleepyplanet.studio/play/passage" target="_blank" rel="noreferrer">
          The First Door
        </a>{" "}
        di Sleepy Planet, il gioco a occhi chiusi di Mike Marrotte. Se ti piace, gioca anche l&apos;originale (in inglese) e
        sostienilo.
      </p>
      <p>
        La struttura del viaggio è la stessa; i testi sono riscritti in italiano da zero, e la voce è quella del tuo dispositivo
        (sintesi vocale), quindi cambia da telefono a telefono. Nelle impostazioni puoi scegliere la voce italiana che preferisci.
      </p>
      <h3>Privacy</h3>
      <p>
        Non c&apos;è nessun server. Nomi, risposte e passaggi restano nel tuo browser. La dettatura usa il riconoscimento vocale del
        sistema (su alcuni browser passa dai servizi di Google o Apple). Le chiavi che mandi agli amici viaggiano dentro il link.
      </p>
    </>
  );
}

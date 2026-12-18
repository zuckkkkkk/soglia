"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AsciiField from "@/components/AsciiField";
import Header from "@/components/Header";
import { getHistory, type Journey } from "@/lib/storage";

export default function Home() {
  const [history, setHistory] = useState<Journey[]>([]);
  useEffect(() => setHistory(getHistory()), []);

  return (
    <>
      <AsciiField />
      <Header />
      <main className="stage">
        <div className="col">
          <div className="kicker">un gioco a occhi chiusi</div>
          <h1 className="title">SOGLIA</h1>
          <div className="meta">1–4 persone · 10 minuti</div>
          <p className="lead" style={{ marginTop: 10 }}>
            Ti siedi, chiudi gli occhi e attraversi una porta. Quello che trovi dall&apos;altra parte lo decidi tu.
          </p>
          <p className="soft">Si gioca da soli con le cuffie, o in compagnia con il telefono in mezzo al tavolo.</p>

          <div className="actions" style={{ marginTop: 14, gap: 10 }}>
            <Link href="/passaggio/" className="btn boxed">
              Apri la prima porta
            </Link>
            <Link href="/seconda-porta/" className="btn ink">
              La seconda porta
            </Link>
            <Link href="/custode/" className="btn ink">
              Fai tu il Custode
            </Link>
          </div>
          <p className="small" style={{ maxWidth: "36ch", marginTop: 10 }}>
            Il Custode è per giocare con gli amici: tu leggi il copione dal telefono, loro chiudono gli occhi.
          </p>

          {history.length > 0 && (
            <div className="history">
              <div className="k label" style={{ textAlign: "left" }}>
                I tuoi passaggi
              </div>
              <ul>
                {history.slice(0, 8).map((j) => (
                  <li key={j.n + j.data}>
                    <span style={{ color: "var(--amber)" }}>№ {j.n}</span> · {j.nome || "senza nome"} ·{" "}
                    <span style={{ color: "var(--dim)" }}>
                      {j.porta === "prima" ? (j.aperta ? "porta aperta" : "porta chiusa") : "seconda porta"} ·{" "}
                      {new Date(j.data).toLocaleDateString("it-IT", { day: "numeric", month: "short" })}
                    </span>
                    {(j.sorpresa || j.trovato) && (
                      <div style={{ color: "var(--dim)", marginTop: 4 }}>“{j.sorpresa || j.trovato}”</div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

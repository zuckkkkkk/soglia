"use client";

import { useEffect, useState } from "react";
import type { Settings } from "@/lib/storage";
import { loadVoices, speak, stopVoice, unlockVoice, voiceSupported } from "@/lib/voice";

export function useItalianVoices() {
  const [voices, setVoices] = useState<{ uri: string; name: string }[] | null>(null);
  useEffect(() => {
    let alive = true;
    loadVoices(2000).then((v) => alive && setVoices(v.map((x) => ({ uri: x.voiceURI, name: x.name }))));
    return () => {
      alive = false;
    };
  }, []);
  return voices;
}

export default function SettingsBox({ value, onChange }: { value: Settings; onChange: (s: Settings) => void }) {
  const voices = useItalianVoices();
  const supported = typeof window !== "undefined" && voiceSupported();

  const test = () => {
    unlockVoice();
    stopVoice();
    speak("Ciao. Sono la voce che ti accompagnerà oltre la porta.", { voiceURI: value.voiceURI, rate: value.rate });
  };

  return (
    <div className="settings">
      <div className="row">
        <span>voce narrante</span>
        <button type="button" className={"toggle" + (value.voiceOn ? " on" : "")} onClick={() => onChange({ ...value, voiceOn: !value.voiceOn })}>
          {value.voiceOn ? "accesa" : "spenta"}
        </button>
      </div>
      {value.voiceOn && supported && voices && voices.length > 0 && (
        <>
          <div className="row">
            <label htmlFor="voce">voce</label>
            <select id="voce" value={value.voiceURI ?? voices[0].uri} onChange={(e) => onChange({ ...value, voiceURI: e.target.value })}>
              {voices.map((v) => (
                <option key={v.uri} value={v.uri}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>
          <div className="row">
            <label htmlFor="velocita">velocità</label>
            <input
              id="velocita"
              type="range"
              min={0.75}
              max={1.15}
              step={0.05}
              value={value.rate}
              onChange={(e) => onChange({ ...value, rate: Number(e.target.value) })}
            />
          </div>
          <div className="row">
            <span />
            <button type="button" className="toggle" onClick={test}>
              prova la voce
            </button>
          </div>
        </>
      )}
      {value.voiceOn && (!supported || (voices && voices.length === 0)) && (
        <p className="small">
          Questo browser non ha una voce italiana. Puoi giocare leggendo i sottotitoli, oppure far fare il Custode a un amico. Su
          iPhone: Impostazioni › Accessibilità › Contenuto letto ad alta voce › Voci › Italiano.
        </p>
      )}
      <div className="row">
        <span>musica di sottofondo</span>
        <button type="button" className={"toggle" + (value.music ? " on" : "")} onClick={() => onChange({ ...value, music: !value.music })}>
          {value.music ? "accesa" : "spenta"}
        </button>
      </div>
    </div>
  );
}

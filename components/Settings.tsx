"use client";

import { useEffect, useRef, useState } from "react";
import type { Settings } from "@/lib/storage";
import { loadVoices, speak, stopVoice, unlockVoice, voiceSupported } from "@/lib/voice";
import { CloudNarrator, type VoiceStatus } from "@/lib/narrator";
import { SAMPLE_ID } from "@/lib/voce/lines";
import { unlockAudio } from "@/lib/sound";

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

export default function SettingsBox({ value, onChange, vs }: { value: Settings; onChange: (s: Settings) => void; vs?: VoiceStatus }) {
  const voices = useItalianVoices();
  const supported = typeof window !== "undefined" && voiceSupported();
  const cloudAvailable = !!vs?.provider;
  const useCloud = cloudAvailable && value.cloud;
  const tester = useRef<CloudNarrator | null>(null);
  const [testing, setTesting] = useState("");

  useEffect(() => () => tester.current?.cancel(), []);

  const testDevice = () => {
    unlockVoice();
    stopVoice();
    speak("Ciao. Sono la voce che ti accompagnerà oltre la porta.", { voiceURI: value.voiceURI, rate: value.rate });
  };

  const testCloud = async () => {
    await unlockAudio();
    tester.current?.cancel();
    const t = new CloudNarrator("solo", value.cloudVoice ?? vs?.default);
    tester.current = t;
    setTesting("la voce sta arrivando…");
    const r = await t.speak({ id: SAMPLE_ID, text: "", vars: {} }, () => setTesting(""));
    setTesting(r === "error" ? "non riesco a generare la voce: controlla la chiave sul server" : "");
  };

  return (
    <div className="settings">
      <div className="row">
        <span>voce narrante</span>
        <button type="button" className={"toggle" + (value.voiceOn ? " on" : "")} onClick={() => onChange({ ...value, voiceOn: !value.voiceOn })}>
          {value.voiceOn ? "accesa" : "spenta"}
        </button>
      </div>

      {value.voiceOn && cloudAvailable && (
        <div className="row">
          <span>tipo di voce</span>
          <button type="button" className={"toggle" + (value.cloud ? " on" : "")} onClick={() => onChange({ ...value, cloud: !value.cloud })}>
            {value.cloud ? "vera" : "del telefono"}
          </button>
        </div>
      )}

      {value.voiceOn && useCloud && (
        <>
          {vs?.voices && vs.voices.length > 1 && (
            <div className="row">
              <label htmlFor="vocecloud">voce</label>
              <select id="vocecloud" value={value.cloudVoice ?? vs.default} onChange={(e) => onChange({ ...value, cloudVoice: e.target.value })}>
                {vs.voices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                    {v.note ? ` · ${v.note}` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="row">
            <span className="small">{testing}</span>
            <button type="button" className="toggle" onClick={testCloud}>
              prova la voce
            </button>
          </div>
        </>
      )}

      {value.voiceOn && !useCloud && supported && voices && voices.length > 0 && (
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
            <button type="button" className="toggle" onClick={testDevice}>
              prova la voce
            </button>
          </div>
        </>
      )}
      {value.voiceOn && !useCloud && (!supported || (voices && voices.length === 0)) && (
        <p className="small">
          Questo browser non ha una voce italiana. Puoi giocare leggendo i sottotitoli, oppure far fare il Custode a un amico.
        </p>
      )}
      <div className="row">
        <span>suoni e ambienti</span>
        <button type="button" className={"toggle" + (value.music ? " on" : "")} onClick={() => onChange({ ...value, music: !value.music })}>
          {value.music ? "accesi" : "spenti"}
        </button>
      </div>
    </div>
  );
}

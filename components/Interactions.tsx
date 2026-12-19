"use client";

// Le interazioni "fisiche" del viaggio: cercare la porta con la lanterna, disegnarla,
// bussare, girare la maniglia, soffiare sulla lanterna.

import { useEffect, useRef, useState } from "react";
import Lantern from "./Lantern";
import { audio, buzz, chime, creaker, humFinder, knock, whoosh } from "@/lib/sound";
import { simplify, type Stroke } from "@/lib/drawing";

/* ================= cerca la porta ================= */

const DOOR = [" _____ ", "|  _  |", "| | | |", "| |_| |", "|     |", "|   o |", "|     |", "|_____|"];
const TARGET = ["  ___  ", " /   \\ ", "|     |", "|  *  |", "|     |", "|   o |", "|     |", "|_____|"];

export function SeekStep({ title, onDone }: { title: string; onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [found, setFound] = useState(false);
  const [canTilt, setCanTilt] = useState(false);
  const [tilt, setTilt] = useState(false);
  const [giveUp, setGiveUp] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    setCanTilt(typeof window !== "undefined" && "DeviceOrientationEvent" in window);
    const t = setTimeout(() => setGiveUp(true), 25000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const g = cv.getContext("2d");
    if (!g) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = cv.clientWidth;
    const H = cv.clientHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const font = 14;
    g.font = `${font}px "JetBrains Mono", ui-monospace, monospace`;
    g.textBaseline = "top";
    const cw = g.measureText("M").width || 8.4;
    const ch = 19;
    const rows = Math.floor(H / ch);
    const worldCols = Math.ceil((W * 3.4) / cw);
    const viewCols = W / cw;

    // il corridoio: soffitto, pavimento, porte una dopo l'altra
    const grid: string[][] = Array.from({ length: rows }, () => Array(worldCols).fill(" "));
    const amber: boolean[][] = Array.from({ length: rows }, () => Array(worldCols).fill(false));
    for (let c = 0; c < worldCols; c++) {
      grid[0][c] = "‾";
      grid[rows - 1][c] = "_";
      for (let r = 1; r < rows - 1; r++) if (Math.random() < 0.035) grid[r][c] = Math.random() < 0.5 ? "." : ":";
    }
    const top = Math.max(1, rows - 1 - DOOR.length);
    const doors: number[] = [];
    for (let c = 4; c < worldCols - 9; c += 11 + Math.floor(Math.random() * 4)) doors.push(c);
    const ti = Math.floor(doors.length * (0.35 + Math.random() * 0.5));
    doors.forEach((c, i) => {
      const art = i === ti ? TARGET : DOOR;
      art.forEach((line, r) => {
        for (let k = 0; k < line.length; k++) {
          if (line[k] === " " || top + r >= rows) continue;
          grid[top + r][c + k] = line[k];
          amber[top + r][c + k] = i === ti;
        }
      });
    });
    const targetCol = doors[ti] + 3.5;
    const maxView = worldCols - viewCols;
    // si parte lontano dalla porta giusta
    let view = targetCol > worldCols / 2 ? 0 : maxView;
    let goal = view;
    let near = 0;
    let lastDoor = -1;

    const hum = humFinder();
    let lastX: number | null = null;
    const onDown = (e: PointerEvent) => {
      cv.setPointerCapture(e.pointerId);
      lastX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (lastX === null || !(e.buttons || e.pointerType === "touch")) return;
      goal = Math.max(0, Math.min(maxView, goal - ((e.clientX - lastX) / cw) * 1.3));
      lastX = e.clientX;
    };
    const onUp = () => (lastX = null);
    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointercancel", onUp);
    const onTilt = (e: DeviceOrientationEvent) => {
      if (!tiltRef.current || e.gamma == null) return;
      const k = Math.max(-1, Math.min(1, e.gamma / 40));
      goal = ((k + 1) / 2) * maxView;
    };
    window.addEventListener("deviceorientation", onTilt);

    let raf = 0;
    let lastT = performance.now();
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      view += (goal - view) * Math.min(1, dt * 8);
      const center = view + viewCols / 2;
      const d = targetCol - center;
      const close = Math.max(0, 1 - Math.abs(d) / (viewCols * 1.1));
      hum.set(d / (viewCols * 0.7), close);
      const dr = String(Math.round(d));
      if (cv.dataset.d !== dr) cv.dataset.d = dr; // distanza dalla porta, utile ai test

      // un piccolo tocco quando la luce passa su una porta
      const onDoor = doors.findIndex((c) => Math.abs(c + 3.5 - center) < 2);
      if (onDoor >= 0 && onDoor !== lastDoor) buzz(6);
      lastDoor = onDoor;

      if (!done.current && Math.abs(d) < 2.2) {
        near += dt;
        if (near > 0.9) {
          done.current = true;
          setFound(true);
          chime();
          buzz([30, 60, 30]);
          setTimeout(() => onDoneRef.current(), 1300);
        }
      } else near = 0;

      g.clearRect(0, 0, W, H);
      const R = Math.min(W, H) * (done.current ? 0.75 : 0.42);
      const flick = 1 + Math.sin(now / 90) * 0.02 + Math.sin(now / 37) * 0.015;
      const grd = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.min(R * 1.15, Math.min(W, H) / 2));
      grd.addColorStop(0, done.current ? "rgba(255,200,120,0.3)" : "rgba(233,151,63,0.16)");
      grd.addColorStop(1, "rgba(233,151,63,0)");
      g.fillStyle = grd;
      g.fillRect(0, 0, W, H);
      const c0 = Math.floor(view);
      for (let r = 0; r < rows; r++) {
        for (let c = c0; c < Math.min(worldCols, c0 + viewCols + 2); c++) {
          const chr = grid[r][c];
          if (chr === " ") continue;
          const x = (c - view) * cw;
          const y = r * ch;
          const dist = Math.hypot(x + cw / 2 - W / 2, y + ch / 2 - H / 2) / (R * flick);
          const a = Math.max(0.035, Math.pow(Math.max(0, 1 - dist), 1.4));
          g.fillStyle = amber[r][c] ? `rgba(233,151,63,${Math.min(1, a * 1.3)})` : `rgba(205,214,226,${a})`;
          g.fillText(chr, x, y);
        }
      }
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      hum.stop();
      window.removeEventListener("deviceorientation", onTilt);
      cv.removeEventListener("pointerdown", onDown);
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerup", onUp);
      cv.removeEventListener("pointercancel", onUp);
    };
  }, []);

  const tiltRef = useRef(false);
  tiltRef.current = tilt;
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const enableTilt = async () => {
    const D = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    try {
      if (D.requestPermission) {
        const r = await D.requestPermission();
        if (r !== "granted") return;
      }
      setTilt(true);
    } catch {
      /* niente */
    }
  };

  return (
    <div className="col">
      <p className="lead">{found ? "Eccola." : title}</p>
      <canvas ref={ref} className="seek" aria-label="Il corridoio buio: trascina per muovere la lanterna" />
      <div className="actions" style={{ marginTop: 6 }}>
        {canTilt && !tilt && !found && (
          <button type="button" className="btn ghost" onClick={enableTilt}>
            usa il movimento del telefono
          </button>
        )}
        {tilt && !found && <p className="small">gira piano il telefono a destra e a sinistra</p>}
        {giveUp && !found && (
          <button type="button" className="btn ghost" onClick={onDone}>
            non la trovo, vai avanti
          </button>
        )}
      </div>
    </div>
  );
}

/* ================= disegna ================= */

export function DrawStep({ title, onDone }: { title: string; onDone: (s: Stroke[]) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Stroke[]>([]);
  const [count, setCount] = useState(0);

  const redraw = () => {
    const cv = ref.current;
    const g = cv?.getContext("2d");
    if (!cv || !g) return;
    const S = cv.clientWidth;
    g.clearRect(0, 0, S, S);
    g.strokeStyle = "#e9973f";
    g.lineWidth = 3.5;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.shadowColor = "rgba(233,151,63,0.6)";
    g.shadowBlur = 8;
    for (const t of strokes.current) {
      g.beginPath();
      t.forEach(([x, y], i) => (i ? g.lineTo(x * S, y * S) : g.moveTo(x * S, y * S)));
      g.stroke();
    }
  };

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const S = cv.clientWidth;
    cv.width = S * dpr;
    cv.height = S * dpr;
    cv.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
    let drawing = false;
    const pt = (e: PointerEvent): [number, number] => {
      const r = cv.getBoundingClientRect();
      return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))];
    };
    const down = (e: PointerEvent) => {
      e.preventDefault();
      cv.setPointerCapture(e.pointerId);
      drawing = true;
      strokes.current.push([pt(e)]);
      setCount(strokes.current.length);
    };
    const move = (e: PointerEvent) => {
      if (!drawing) return;
      strokes.current[strokes.current.length - 1].push(pt(e));
      redraw();
    };
    const up = () => {
      drawing = false;
      redraw();
    };
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    return () => {
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div className="col">
      <p className="lead">{title}</p>
      <p className="soft">Con il dito. Non serve che sia bella.</p>
      <div className="box drawbox">
        <canvas ref={ref} className="draw" aria-label="Spazio per disegnare" />
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
        {count > 0 && (
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              strokes.current = [];
              setCount(0);
              redraw();
            }}
          >
            cancella
          </button>
        )}
        <button type="button" className="btn" onClick={() => onDone(simplify(strokes.current))}>
          {count > 0 ? "Fatto" : "Salta"}
        </button>
      </div>
    </div>
  );
}

/* ================= bussa ================= */

const BIG_DOOR = ["  _________  ", " |  _____  | ", " | |     | | ", " | |     | | ", " | |_____| | ", " |       o | ", " |  _____  | ", " | |     | | ", " | |_____| | ", " |_________| "];

export function KnockStep({ title, onDone }: { title: string; onDone: () => void }) {
  const [n, setN] = useState(0);
  const [shake, setShake] = useState(0);
  const [reply, setReply] = useState(false);

  const hit = () => {
    if (n >= 3) return;
    knock(false);
    setShake((s) => s + 1);
    const next = n + 1;
    setN(next);
    if (next === 3) {
      setTimeout(() => {
        knock(true);
        setReply(true);
        setTimeout(() => knock(true), 420);
        setTimeout(onDone, 2200);
      }, 1200);
    }
  };

  return (
    <div className="col">
      <p className="lead">{reply ? "…" : title}</p>
      <button type="button" className={"knockdoor" + (reply ? " lit" : "")} onClick={hit} aria-label="Bussa sulla porta">
        <pre key={shake} className={shake ? "shake" : ""}>
          {BIG_DOOR.join("\n")}
        </pre>
      </button>
      <div className="dots" aria-label={`${n} colpi su 3`}>
        {[0, 1, 2].map((i) => (
          <span key={i} className={i < n ? "on" : ""} />
        ))}
      </div>
    </div>
  );
}

/* ================= gira la maniglia ================= */

export function KnobStep({ title, onDone }: { title: string; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [angle, setAngle] = useState(0);
  const [open, setOpen] = useState(false);
  const total = useRef(0);
  const doneRef = useRef(false);
  const cr = useRef<ReturnType<typeof creaker> | null>(null);

  useEffect(() => {
    cr.current = creaker();
    return () => cr.current?.stop();
  }, []);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    cr.current?.set(0, 1);
    knock(false);
    whoosh();
    buzz([20, 40, 70]);
    setOpen(true);
    setTimeout(onDone, 1400);
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let last: number | null = null;
    let lastT = 0;
    const ang = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
    };
    const down = (e: PointerEvent) => {
      el.setPointerCapture(e.pointerId);
      last = ang(e);
      lastT = performance.now();
    };
    const move = (e: PointerEvent) => {
      if (last === null || doneRef.current) return;
      const a = ang(e);
      let d = a - last;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      last = a;
      total.current += d;
      const now = performance.now();
      const speed = Math.min(1, Math.abs(d) / Math.max(0.001, (now - lastT) / 1000) / 6);
      lastT = now;
      const prog = Math.min(1, Math.abs(total.current) / Math.PI);
      cr.current?.set(speed, prog);
      setAngle(total.current);
      if (prog >= 1) finish();
    };
    const up = () => {
      last = null;
      cr.current?.set(0, Math.min(1, Math.abs(total.current) / Math.PI));
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  const prog = Math.min(1, Math.abs(angle) / Math.PI);
  return (
    <div className="col">
      <p className="lead">{open ? "La porta si apre." : title}</p>
      <div ref={ref} className={"knob" + (open ? " open" : "")} role="slider" aria-label="Maniglia" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(prog * 100)}>
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="86" className="track" />
          <circle cx="100" cy="100" r="86" className="fill" style={{ strokeDasharray: `${prog * 540} 540` }} />
          <g style={{ transform: `rotate(${(angle * 180) / Math.PI}deg)`, transformOrigin: "100px 100px" }}>
            <circle cx="100" cy="100" r="30" className="knobbody" />
            <rect x="100" y="92" width="70" height="16" rx="8" className="handle" />
            <circle cx="100" cy="100" r="6" className="pin" />
          </g>
        </svg>
      </div>
      {!open && (
        <button type="button" className="btn ghost" onClick={finish}>
          apri senza girare
        </button>
      )}
    </div>
  );
}

/* ================= soffia sulla lanterna ================= */

export function BlowStep({ title, onDone }: { title: string; onDone: () => void }) {
  const [level, setLevel] = useState(0);
  const [mic, setMic] = useState<"wait" | "on" | "off">("wait");
  const [skip, setSkip] = useState(false);
  const pressing = useRef(false);
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    let stream: MediaStream | null = null;
    let raf = 0;
    let energy = 0;
    let floor = 0.01;
    let calib = 0;
    let analyser: AnalyserNode | null = null;
    const buf = new Float32Array(1024);
    const c = audio();
    const t = setTimeout(() => setSkip(true), 14000);

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false } });
        if (!c) throw new Error("audio");
        const src = c.createMediaStreamSource(stream);
        analyser = c.createAnalyser();
        analyser.fftSize = 1024;
        src.connect(analyser);
        setMic("on");
      } catch {
        setMic("off");
      }
    })();

    let lastT = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      if (analyser) {
        analyser.getFloatTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
        const rms = Math.sqrt(sum / buf.length);
        if (calib < 0.4) {
          floor = Math.max(floor, rms * 1.6);
          calib += dt;
        } else if (rms > floor) energy += Math.min(0.6, (rms - floor) * 9) * dt;
      }
      if (pressing.current) energy += dt * 0.33;
      energy = Math.max(0, energy - dt * 0.03);
      const lv = Math.min(1, energy);
      setLevel(lv);
      if (lv >= 1 && !doneRef.current) {
        doneRef.current = true;
        buzz([20, 30, 80]);
        setTimeout(() => onDoneRef.current(), 600);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((tr) => tr.stop());
    };
  }, []);

  return (
    <div className="col">
      <div
        className="blowzone"
        onPointerDown={() => (pressing.current = true)}
        onPointerUp={() => (pressing.current = false)}
        onPointerLeave={() => (pressing.current = false)}
        onPointerCancel={() => (pressing.current = false)}
        onContextMenu={(e) => e.preventDefault()}
      >
        <Lantern level={0.55 + level * 0.45} ms={250} ring />
      </div>
      <p className="lead">{title}</p>
      <div className="bar" style={{ width: "min(240px, 60vw)", margin: "6px auto 10px" }} aria-hidden="true">
        <i style={{ width: `${Math.round(level * 100)}%`, transition: "none" }} />
      </div>
      <p className="small">
        {mic === "wait" ? "il telefono potrebbe chiederti il microfono" : mic === "on" ? "ti sento: soffia piano" : "niente microfono: tieni premuta la lanterna"}
      </p>
      {skip && (
        <button type="button" className="btn ghost" onClick={() => !doneRef.current && ((doneRef.current = true), onDone())}>
          vai avanti
        </button>
      )}
    </div>
  );
}

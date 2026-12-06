import { AppWindowIcon, CursorClickIcon, MicrophoneIcon, MicrophoneSlashIcon, MonitorIcon, SelectionIcon } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Bar, BarAction, BarDivider, BarHandle, BarItem } from "./controls";
import { Flow } from "./flow";


// A screen recorder's dock: white paper in light, graphite ink in dark. Light falls from above: a hairline on top, a
// wide soft drop below. The grip tucked behind its start is unlit, so it stays out of
// focus until you reach for it. Dashed seams split it into zones (what to capture, what to
// include, the commit) and each end's radius says what it holds: the start is the start,
// so it's a cap; the end holds the Record pill, so it's round.

const MODES = [
  { id: "region", label: "Region", Icon: SelectionIcon },
  { id: "window", label: "Window", Icon: AppWindowIcon },
  { id: "screen", label: "Screen", Icon: MonitorIcon },
] as const;

/** lg items: 40px, 2px apart, inside 1px border + 3px padding. */
const STEP = 42;
const spring = { type: "spring", stiffness: 260, damping: 32, mass: 1 } as const;

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function Dock() {
  const [mode, setMode] = useState(0);
  const [mic, setMic] = useState(true);
  const [clicks, setClicks] = useState(false);
  const [rec, setRec] = useState<number | null>(null);
  const [at, setAt] = useState({ x: 0, y: 0 });
  const root = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  const reduce = useReducedMotion();

  const live = rec !== null;
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => setRec((s) => (s === null ? s : s + 1)), 1000);
    return () => clearInterval(id);
  }, [live]);

  // The canvas zooms with a transform, so pointer deltas are divided by the frame's scale.
  const scale = () => {
    const el = root.current;
    return el ? el.getBoundingClientRect().width / el.offsetWidth || 1 : 1;
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { px: e.clientX, py: e.clientY, ...at };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = root.current;
    const box = dock.current;
    if (!d || !el || !box) return;
    const k = scale();
    const mx = (el.offsetWidth - box.offsetWidth) / 2 - 16;
    const my = (el.offsetHeight - box.offsetHeight) / 2 - 16;
    const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
    setAt({ x: clamp(d.x + (e.clientX - d.px) / k, mx), y: clamp(d.y + (e.clientY - d.py) / k, my) });
  };
  const up = () => (drag.current = null);

  return (
    <div ref={root} className="relative flex size-full items-center justify-center font-sans">
      <div ref={dock} className="flex items-center" style={{ transform: `translate(${at.x}px, ${at.y}px)` }}>
        <BarHandle size="lg" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
        <Bar material="ink" size="lg" start="cap" end="open" aria-label="Recorder">
          <div role="radiogroup" aria-label="Capture" className="relative flex gap-0.5">
            <motion.span aria-hidden className="ctl-selected pointer-events-none absolute top-0 left-0 size-10 rounded-ctl-12" initial={false} animate={{ x: mode * STEP }} transition={reduce ? { duration: 0 } : spring} />
            {MODES.map(({ id, label, Icon }, i) => (
              <BarItem
                key={id}
                size="lg"
                icon
                role="radio"
                aria-checked={mode === i}
                aria-label={label}
                onClick={() => setMode(i)}
                className={mode === i ? "relative text-white hover:bg-transparent" : "relative text-(--ctl-ink-icon)"}
              >
                <Icon size={21} />
              </BarItem>
            ))}
          </div>
          <BarDivider dashed size="lg" />
          <BarItem size="lg" icon aria-pressed={!mic} aria-label={mic ? "Mute microphone" : "Unmute microphone"} onClick={() => setMic((m) => !m)} className="text-(--ctl-ink-icon)">
            {mic ? <MicrophoneIcon size={21} /> : <MicrophoneSlashIcon size={21} />}
          </BarItem>
          <BarItem size="lg" icon aria-pressed={clicks} aria-label="Show clicks" onClick={() => setClicks((c) => !c)} className="text-(--ctl-ink-icon)">
            <CursorClickIcon size={21} />
          </BarItem>
          <BarDivider dashed size="lg" />
          <BarAction size="lg" onClick={() => setRec((r) => (r === null ? 0 : null))} className="min-w-28 tabular-nums">
            <span className={rec === null ? "size-2 rounded-full bg-rec" : "size-2 rounded-ctl-2 bg-current"} />
            {rec === null ? "Record" : <Flow value={rec} format={clock} />}
          </BarAction>
        </Bar>
      </div>
    </div>
  );
}

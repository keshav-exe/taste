"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Board, StyleSlider, useScore, type Cell } from "@/components/landing";
import { Alert, Empty, Hero, Install, Settings } from "@/components/morph/cells";
import { STEP } from "@/components/morph/parts";
import { INSTALL } from "@/lib/install";

// The same page built three ways: 2024 slop, today's agent default, and with taste. The slider
// rides the bottom of the viewport while the board is on screen. On Taste the inspection scan
// crosses, redlines measure the real elements, and every section changes on each beat.

const X = [32, 392, 752];
const WIDE: Cell[] = [
  { node: <Hero />, x: X[0], y: 24, w: 1056, h: 420, col: 0, row: 0 },
  { node: <Settings />, x: X[0], y: 476, w: 336, h: 200, col: 0, row: 1 },
  { node: <Empty />, x: X[1], y: 476, w: 336, h: 200, col: 1, row: 1 },
  { node: <Alert />, x: X[2], y: 476, w: 336, h: 200, col: 2, row: 1 },
];
const WIDE_H = 700;

const narrowCells = (taste: boolean): { cells: Cell[]; H: number } => {
  const rows = [
    { node: <Hero />, h: taste ? 566 : 640 },
    { node: <Settings />, h: 200 },
    { node: <Alert />, h: 200 },
  ];
  let y = 16;
  const cells = rows.map((r, row) => {
    const c = { node: r.node, x: 16, y, w: 336, h: r.h, col: 0, row };
    y += r.h + 16;
    return c;
  });
  return { cells, H: y };
};

export function TasteDemo() {
  const { mode, stage, era, pass, go, dur } = useScore();
  const [narrow, setNarrow] = useState<boolean | null>(null);
  useEffect(() => {
    const m = matchMedia("(max-width: 899px)");
    const read = () => setNarrow(m.matches);
    read();
    m.addEventListener("change", read);
    return () => m.removeEventListener("change", read);
  }, []);

  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(INSTALL);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {}
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  const install = useMemo(() => ({ copy, copied }), [copy, copied]);
  const phone = useMemo(() => narrowCells(stage >= STEP.blob), [stage]);

  return (
    <Install.Provider value={install}>
      <div className="shell rounded-[20px] p-1.5">
        <div className="panel overflow-hidden rounded-[14px]">
          {narrow !== true && (
            <div className={narrow === null ? "max-[899px]:hidden" : undefined}>
              <Board stage={stage} era={era} pass={pass} dur={dur} cells={WIDE} size={{ W: 1120, H: WIDE_H }} narrow={false} />
            </div>
          )}
          {narrow !== false && (
            <div className={narrow === null ? "min-[900px]:hidden" : undefined}>
              <Board stage={stage} era={era} pass={pass} dur={dur} cells={phone.cells} size={{ W: 368, H: phone.H }} narrow />
            </div>
          )}
        </div>
      </div>
      <div className="pointer-events-none sticky bottom-4 z-30 mt-5 flex justify-center sm:bottom-6">
        <div className="ft pointer-events-auto rounded-[16px] bg-(--panel) p-1 shadow-(--lift-shadow)">
          <StyleSlider key={narrow ? "n" : "w"} mode={mode} onMode={go} kw={narrow ? 80 : 104} />
        </div>
      </div>
    </Install.Provider>
  );
}

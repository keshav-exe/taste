"use client";

import { useState, type PointerEvent } from "react";

// A payment card with the details people notice: an EMV chip with its contact pads, the
// contactless mark, a network logo, embossed digits, and a back with a magnetic stripe and a
// signature panel. It tilts toward the pointer with a light that follows it, flips on press,
// and frosts over when the card is frozen. Its material is entirely the preset's: the
// markup is the same everywhere, and each style decides what a card is made of.

/** The plate is HTML so each style can metal it; the contact pads are lines drawn over it. */
function Chip() {
  return (
    <span data-slot="pay-chip" aria-hidden>
      <svg viewBox="0 0 40 30" fill="none" strokeWidth="0.9">
        <path d="M0 10H13M0 20H13M27 10H40M27 20H40M13 0V30M27 0V30M13 15H27" />
        <rect x="15.5" y="6" width="9" height="18" rx="3" />
      </svg>
    </span>
  );
}

function Contactless() {
  return (
    <svg data-slot="pay-contactless" viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <path d="M7 8.5a6 6 0 0 1 0 7" />
      <path d="M10.5 6a10 10 0 0 1 0 12" />
      <path d="M14 3.5a14 14 0 0 1 0 17" />
    </svg>
  );
}

function Mastercard() {
  return (
    <svg data-network="mastercard" viewBox="0 0 38 24" aria-label="Mastercard" role="img">
      <circle cx="13" cy="12" r="10" fill="#eb001b" />
      <circle cx="25" cy="12" r="10" fill="#f79e1b" />
      <path d="M19 4a10 10 0 0 1 0 16a10 10 0 0 1 0-16Z" fill="#ff5f00" />
    </svg>
  );
}

function Visa() {
  return (
    <svg data-network="visa" viewBox="0 0 60 20" aria-label="Visa" role="img">
      <text x="30" y="16.5" textAnchor="middle" fontSize="19" fontWeight="800" fontStyle="italic" letterSpacing="-0.5" fill="currentColor" style={{ fontFamily: "Arial Black, Helvetica, Arial, sans-serif" }}>
        VISA
      </text>
    </svg>
  );
}

export function PayCard({ frozen }: { frozen: boolean }) {
  const [flipped, setFlipped] = useState(false);

  // Tilt and light live in CSS variables, set straight on the element: no render per move.
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    el.style.setProperty("--ry", `${((px - 0.5) * 14).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${((0.5 - py) * 10).toFixed(2)}deg`);
    el.dataset.tracking = "";
  };
  const leave = (e: PointerEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    for (const v of ["--mx", "--my", "--rx", "--ry"]) el.style.removeProperty(v);
    delete el.dataset.tracking;
  };

  return (
    <button
      type="button"
      data-slot="pay-card"
      data-flipped={flipped || undefined}
      data-frozen={frozen || undefined}
      aria-pressed={flipped}
      aria-label={flipped ? "Show the front of the card" : "Show the back of the card"}
      onClick={() => setFlipped((f) => !f)}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      <span data-slot="pay-card-inner">
        <span data-face="front">
          <span data-part="top">
            <span data-part="bank">
              <svg viewBox="0 0 16 16" aria-hidden data-part="bank-mark">
                <path d="M8 1.5 14.5 8 8 14.5 1.5 8Z" />
              </svg>
              Northwind
            </span>
            <Contactless />
          </span>
          <span data-part="middle">
            <Chip />
            <span data-part="balance">
              <span data-part="caption">Available</span>
              <span data-part="amount">$6,412.50</span>
            </span>
          </span>
          <span data-part="number">
            <span>••••</span>
            <span>••••</span>
            <span>••••</span>
            <span>4821</span>
          </span>
          <span data-part="bottom">
            <span data-part="holder">
              <span data-part="caption">Card holder</span>
              <span>Maya Okafor</span>
            </span>
            <span data-part="holder">
              <span data-part="caption">Expires</span>
              <span>09/29</span>
            </span>
            <span data-part="network">
              <Mastercard />
              <Visa />
            </span>
          </span>
          {frozen && (
            <span data-part="frost">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                <path d="M12 2v20M4.5 6.5l15 11M19.5 6.5l-15 11M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5" />
              </svg>
              Frozen
            </span>
          )}
        </span>
        <span data-face="back" aria-hidden>
          <span data-part="stripe" />
          <span data-part="signature">
            <span data-part="scrawl">Maya Okafor</span>
            <span data-part="cvv">381</span>
          </span>
          <span data-part="fine">
            Issued by Northwind Bank under licence. If found, please return to any Northwind branch. Not transferable.
          </span>
          <span data-part="back-row">
            <span data-part="hologram" />
            <span data-part="network">
              <Mastercard />
              <Visa />
            </span>
          </span>
        </span>
      </span>
    </button>
  );
}

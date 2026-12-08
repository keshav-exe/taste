import type { SVGProps } from "react";

/** Nucleo's essential set has no ellipsis, so this one stands in for it in every style. */
export const Dots = ({ size = 16, ...p }: SVGProps<SVGSVGElement> & { size?: number | string }) => (
  <svg viewBox="0 0 18 18" width={size} height={size} fill="currentColor" {...p}>
    <circle cx="3.5" cy="9" r="1.6" />
    <circle cx="9" cy="9" r="1.6" />
    <circle cx="14.5" cy="9" r="1.6" />
  </svg>
);

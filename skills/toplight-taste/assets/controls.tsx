import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "./cn";

// Buttons, triggers and toolbars for designs. The materials live in globals.css
// (ctl-primary, ctl-secondary, ctl-ghost); this file owns size and shape so every control
// lines up with every other one.
//
// Radii are concentric: anything nested inside a surface takes the surface's radius minus
// the gap between them, so the two curves run parallel. A 32px item in a toolbar with 4px
// padding has radius 10, and the toolbar has 14. A 32px button on its own has radius 10
// too, so a control reads the same alone or in a bar.

export type Size = "sm" | "md" | "lg";
export type Variant = "primary" | "secondary" | "ghost";

/** Height and radius per size. Radius is about a third of the height. */
export const SIZES = {
  sm: { h: 28, r: 8, text: "text-ctl-sm", px: "px-2.5", gap: "gap-1.5", icon: 14 },
  md: { h: 32, r: 10, text: "text-ctl", px: "px-3", gap: "gap-1.5", icon: 16 },
  lg: { h: 40, r: 12, text: "text-ctl-lg", px: "px-4", gap: "gap-2", icon: 18 },
} as const;

/** The padding a bar keeps around its items, per item size. */
export const BAR_PAD = { sm: 3, md: 4, lg: 4 } as const;

/** The radius for something sitting `gap` px inside a shape with radius `outer`. */
export const inner = (outer: number, gap: number) => Math.max(0, outer - gap);
/** The radius for a surface that holds items of radius `r` with `gap` px around them. */
export const outer = (r: number, gap: number) => r + gap;

const shape: Record<Size, string> = {
  sm: "h-7 rounded-ctl-8",
  md: "h-8 rounded-ctl-10",
  lg: "h-10 rounded-ctl-12",
};
const square: Record<Size, string> = {
  sm: "size-7 rounded-ctl-8",
  md: "size-8 rounded-ctl-10",
  lg: "size-10 rounded-ctl-12",
};

const material: Record<Variant, string> = {
  primary: "ctl-primary",
  secondary: "ctl-secondary",
  ghost: "ctl-ghost",
};

/**
 * Class names for a button or trigger. `icon` makes it square. `pill` rounds it fully, for
 * a control that sits inside a pill (a rounded-full input or bar) so the curves stay
 * concentric.
 */
export function button({ variant = "secondary", size = "md", icon = false, pill = false }: { variant?: Variant; size?: Size; icon?: boolean; pill?: boolean } = {}) {
  const s = SIZES[size];
  return cn(
    "ctl-base inline-flex shrink-0 cursor-pointer items-center justify-center font-sans font-medium tracking-ctl whitespace-nowrap",
    material[variant],
    icon ? square[size] : [shape[size], s.px, s.gap],
    pill && "rounded-full",
    s.text,
  );
}

/** What a bar is made of: `secondary` (white, graphite in dark designs) sits in a layout;
 * `ink` floats over content: white paper in light designs, graphite in dark, with an edge
 * lit from the top and a wide soft drop. */
export type BarMaterial = "secondary" | "ink";

/**
 * What one end of a bar holds, which picks its radius. `cap`: the component starts or
 * finishes here and nothing more comes, so it's semi-rounded (the end item's radius plus
 * the gap). `open`: more could be added here, or the end holds a pill, so it's fully round.
 */
export type BarEnd = "cap" | "open";

/** The cap radius per item size: item radius + 1px border + padding. */
export const BAR_CAP = { sm: 11, md: 14, lg: 16 } as const;
/** A bar's outer height per item size. */
export const BAR_H = { sm: 34, md: 40, lg: 48 } as const;

const ends = {
  h: { cap: { start: { sm: "rounded-s-ctl-11", md: "rounded-s-ctl-14", lg: "rounded-s-ctl-16" }, end: { sm: "rounded-e-ctl-11", md: "rounded-e-ctl-14", lg: "rounded-e-ctl-16" } }, open: { start: { sm: "rounded-s-ctl-17", md: "rounded-s-ctl-20", lg: "rounded-s-ctl-24" }, end: { sm: "rounded-e-ctl-17", md: "rounded-e-ctl-20", lg: "rounded-e-ctl-24" } } },
  v: { cap: { start: { sm: "rounded-t-ctl-11", md: "rounded-t-ctl-14", lg: "rounded-t-ctl-16" }, end: { sm: "rounded-b-ctl-11", md: "rounded-b-ctl-14", lg: "rounded-b-ctl-16" } }, open: { start: { sm: "rounded-t-ctl-17", md: "rounded-t-ctl-20", lg: "rounded-t-ctl-24" }, end: { sm: "rounded-b-ctl-17", md: "rounded-b-ctl-20", lg: "rounded-b-ctl-24" } } },
} as const;

function endRadius(side: "start" | "end", kind: BarEnd, size: Size, vertical: boolean) {
  // Open is exactly half the height, not rounded-full: a huge radius on one end makes the
  // browser scale every corner down, which flattens a cap on the other end.
  return ends[vertical ? "v" : "h"][kind][side][size];
}

/** Class names for a toolbar or segmented group holding `size` items. */
export function bar({ size = "md", vertical = false, material = "secondary", start = "cap", end = "cap" }: { size?: Size; vertical?: boolean; material?: BarMaterial; start?: BarEnd; end?: BarEnd } = {}) {
  const pad = BAR_PAD[size];
  return cn(
    material === "ink" ? "ctl-ink" : "ctl-secondary border border-transparent",
    "relative isolate inline-flex items-center gap-0.5",
    vertical && "flex-col",
    pad === 3 ? "p-0.5" : "p-0.75",
    // The border is 1px, so a cap clears padding + border. Each end picks its own radius.
    endRadius("start", start, size, vertical),
    endRadius("end", end, size, vertical),
  );
}

type ButtonProps = ComponentPropsWithoutRef<"button"> & { variant?: Variant; size?: Size; icon?: boolean; pill?: boolean };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant, size, icon, pill, className, type = "button", ...props }, ref) {
  return <button ref={ref} type={type} className={cn(button({ variant, size, icon, pill }), className)} {...props} />;
});

type BarProps = ComponentPropsWithoutRef<"div"> & { size?: Size; vertical?: boolean; material?: BarMaterial; start?: BarEnd; end?: BarEnd; children: ReactNode };

export function Bar({ size, vertical, material, start, end, className, children, ...props }: BarProps) {
  return (
    <div role="toolbar" aria-orientation={vertical ? "vertical" : undefined} className={cn(bar({ size, vertical, material, start, end }), className)} {...props}>
      {children}
    </div>
  );
}

/**
 * A ghost item for a Bar. Pass `aria-pressed` for toggles. `selected` marks the current
 * tool of a mode group on an ink bar: the bar's one coloured fill.
 */
export const BarItem = forwardRef<HTMLButtonElement, Omit<ButtonProps, "variant"> & { selected?: boolean }>(function BarItem({ size, icon, selected, className, type = "button", ...props }, ref) {
  return <button ref={ref} type={type} aria-pressed={selected} className={cn(button({ variant: "ghost", size, icon }), selected && "ctl-selected", className)} {...props} />;
});

/**
 * A zone boundary. Solid by default; `dashed` on an ink bar, where it is the only divider.
 * Put it between zones of different kinds (modes, actions, the commit), never between like
 * items or at an end.
 */
export function BarDivider({ vertical = false, dashed = false, size = "md", className }: { vertical?: boolean; dashed?: boolean; size?: Size; className?: string }) {
  // Dashed runs 60% of the bar's height, with 6px clear each side.
  const len = Math.round(BAR_H[size] * 0.6);
  if (dashed) return <div aria-hidden className={cn("ctl-divider-dashed mx-1.5", vertical && "mx-0 my-1.5 h-px ctl-divider-dashed-x", className)} style={vertical ? { width: len } : { height: len }} />;
  return <div aria-hidden className={cn("ctl-divider mx-1", vertical && "mx-0 my-1 h-px w-4", className)} />;
}

/**
 * The terminal action at an ink bar's open end: a recessed, lit pill, one text size up
 * from the bar's items. Give the bar `end="open"` so the curves stay concentric.
 */
export const BarAction = forwardRef<HTMLButtonElement, Omit<ButtonProps, "variant" | "icon" | "pill">>(function BarAction({ size = "md", className, type = "button", ...props }, ref) {
  const up = { sm: "text-ctl", md: "text-ctl-lg", lg: "text-base" }[size];
  return <button ref={ref} type={type} className={cn("ctl-base ctl-well inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full font-sans font-medium tracking-ctl-tight whitespace-nowrap", shape[size].split(" ")[0], SIZES[size].gap, { sm: "px-3.5", md: "px-4", lg: "px-5" }[size], up, className)} {...props} />;
});

/**
 * A drag handle tucked 12px behind the start of the bar that follows it. Unlit: no hairline,
 * no inner light, no shadow, so it stays out of focus. Place it right before the Bar in a
 * flex row and spread your drag handlers on it.
 */
export function BarHandle({ size = "md", className, ...props }: ComponentPropsWithoutRef<"div"> & { size?: Size }) {
  const h = BAR_H[size];
  return (
    <div
      aria-hidden
      className={cn("ctl-handle relative -mr-3 flex shrink-0 cursor-grab touch-none items-center justify-center pr-3 active:cursor-grabbing", className)}
      style={{ height: h, width: Math.round(h * 0.72) + 12, borderStartStartRadius: BAR_CAP[size], borderEndStartRadius: BAR_CAP[size] }}
      {...props}
    >
      <span className="grid grid-cols-2 gap-0.75">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className="size-0.75 rounded-full bg-current" />
        ))}
      </span>
    </div>
  );
}

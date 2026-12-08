import { Button } from "@ui-sdk/react/button";
import { Checkbox, CheckboxIndicator } from "@ui-sdk/react/checkbox";
import { Menu, MenuContent, MenuItem, MenuItemIcon, MenuSeparator, MenuTrigger } from "@ui-sdk/react/menu";
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
import { Select, SelectContent, SelectItem, SelectItemIndicator, SelectTrigger, SelectValue } from "@ui-sdk/react/select";
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from "@ui-sdk/react/slider";
import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import { Toggle } from "@ui-sdk/react/toggle";
import { Tooltip, TooltipContent, TooltipShortcut, TooltipTrigger } from "@ui-sdk/react/tooltip";
import { useLayoutEffect, useRef, useState, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { Flow } from "./flow";

// Chamfered controls on ui-sdk: it owns keyboard, focus, forms and ARIA; these parts only dress it.
// Render <style>{CSS}</style> from ./styles once near the root, inside an element with class "cf".

export const cx = (...c: unknown[]) => c.filter((x) => typeof x === "string" && x).join(" ");

type Trigger = ReactElement<Record<string, unknown>>;

type CfButtonProps = ComponentProps<typeof Button> & { variant?: "volt" | "metal"; icon?: boolean };

export function CfButton({ variant = "metal", icon, className, children, ...props }: CfButtonProps) {
  return (
    <Button className={cx("cf-btn", `cf-${variant}`, className)} data-icon={icon ? "" : undefined} {...props}>
      {children as ReactNode}
    </Button>
  );
}

export function CfToggle({ className, ...props }: ComponentProps<typeof Toggle>) {
  return <Toggle className={cx("cf-btn cf-tile", className)} data-icon="" {...props} />;
}

type CfTooltipProps = Omit<ComponentProps<typeof Tooltip>, "children"> & { content: ReactNode; side?: "top" | "bottom"; children: Trigger };

export function CfTooltip({ content, shortcut, side = "top", children, ...props }: CfTooltipProps) {
  return (
    <Tooltip shortcut={shortcut} delay={400} {...props}>
      <TooltipTrigger render={children} />
      <TooltipContent className="cf-tip" side={side} sideOffset={8}>
        {content}
        {shortcut && <TooltipShortcut className="cf-kbd" />}
      </TooltipContent>
    </Tooltip>
  );
}

// The tail kept whole: the extension plus the last words of the stem, up to `keep` characters,
// so the version or suffix that tells names with a shared prefix apart always shows.
function tailOf(text: string, keep: number) {
  const dot = text.lastIndexOf(".");
  const ext = dot > 0 ? text.slice(dot) : "";
  const words = text.slice(0, text.length - ext.length).split(/(?=[-_ ])/);
  let tail = words.pop() ?? "";
  while (words.length > 1 && (words.at(-1)! + tail).length <= keep + 1) tail = words.pop()! + tail;
  if (tail.length > keep + 1) tail = tail.slice(-keep);
  return tail.replace(/^[-_ ]/, "") + ext;
}

let ctx: CanvasRenderingContext2D | null = null;

export function Middle({ text, keep = 10, className, decorative }: { text: string; keep?: number; className?: string; decorative?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(text);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      ctx ??= document.createElement("canvas").getContext("2d");
      if (!ctx) return;
      const cs = getComputedStyle(el);
      ctx.font = cs.font;
      ctx.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
      const room = el.clientWidth + 0.5;
      const width = (s: string) => ctx!.measureText(s).width;
      if (width(text) <= room) return setShown(text);
      const tail = tailOf(text, keep);
      const head = text.slice(0, text.length - tail.length).replace(/[-_ ]+$/, "");
      let lo = 0;
      let hi = head.length;
      while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2);
        if (width(head.slice(0, mid) + "…" + tail) <= room) lo = mid;
        else hi = mid - 1;
      }
      setShown(head.slice(0, lo).replace(/[-_ ]+$/, "") + "…" + tail);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [text, keep]);

  return (
    <span ref={ref} className={cx("cf-mid", className)} data-truncated={shown !== text ? "" : undefined} aria-hidden={decorative || undefined}>
      <span aria-hidden>
        {shown}
      </span>
      {!decorative && <span className="cf-sr">{text}</span>}
    </span>
  );
}

export type File = { name: string; kind: "pdf" | "key" | "fig" | "zip"; date: string };

export function FileTile({ kind }: { kind: File["kind"] }) {
  return (
    <span className="cf-file" data-kind={kind} aria-hidden>
      {kind}
    </span>
  );
}

export function FileRow({ file }: { file: File }) {
  const row = useRef<HTMLButtonElement>(null);
  return (
    <li>
      <Tooltip
        type="label"
        delay={450}
        onOpenChange={(open, details) => {
          if (open && !row.current?.querySelector(".cf-mid[data-truncated]")) details.cancel();
        }}
      >
        <TooltipTrigger className="cf-row" ref={row}>
          <FileTile kind={file.kind} />
          <Middle text={file.name} className="cf-row-name" />
          <span className="cf-row-date">{file.date}</span>
        </TooltipTrigger>
        <TooltipContent className="cf-tip" side="top" sideOffset={6}>
          {file.name}
        </TooltipContent>
      </Tooltip>
    </li>
  );
}

const Chevron = () => (
  <svg className="cf-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M3.5 4.75 6 7.25l2.5-2.5" />
  </svg>
);

const Check = ({ className }: { className?: string }) => (
  <svg className={className} width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M2.6 6.3 4.9 8.6 9.4 3.6" pathLength={1} />
  </svg>
);

type CfSelectProps = { label: string; files: File[]; defaultValue: string };

export function CfSelect({ label, files, defaultValue }: CfSelectProps) {
  const [value, setValue] = useState<string | null>(defaultValue);
  const current = files.find((f) => f.name === value);
  return (
    <Select value={value} onValueChange={(v) => setValue(v as string | null)} aria-label={label}>
      <SelectTrigger className="cf-btn cf-metal cf-trigger">
        {current && <FileTile kind={current.kind} />}
        <SelectValue className="cf-sr" />
        {current && <Middle text={current.name} className="cf-trigger-name" decorative />}
        <Chevron />
      </SelectTrigger>
      <SelectContent className="cf-pop cf-list" sideOffset={6}>
        {files.map((f) => (
          <SelectItem key={f.name} value={f.name} label={f.name} className="cf-item" data-target={`file-${f.name.match(/v\d+|[a-z]+(?=\.)/)?.[0]}`}>
            <FileTile kind={f.kind} />
            <Middle text={f.name} className="cf-item-name" />
            <SelectItemIndicator className="cf-item-check">
              <Check />
            </SelectItemIndicator>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

type Action = { value: string; label: string; icon: ReactNode; shortcut?: string; danger?: boolean } | "separator";

export function CfMenu({ trigger, actions }: { trigger: Trigger; actions: Action[] }) {
  return (
    <Menu>
      <MenuTrigger render={trigger} />
      <MenuContent className="cf-pop cf-list" sideOffset={8} align="end">
        {actions.map((a, i) =>
          a === "separator" ? (
            <MenuSeparator key={`sep-${i}`} className="cf-sep" />
          ) : (
            <MenuItem key={a.value} value={a.value} shortcut={a.shortcut} className="cf-item" data-danger={a.danger ? "" : undefined}>
              <MenuItemIcon className="cf-item-icon">{a.icon}</MenuItemIcon>
              <span className="cf-item-label">{a.label}</span>
            </MenuItem>
          ),
        )}
      </MenuContent>
    </Menu>
  );
}

export function CfCheckbox({ label, className, ...props }: ComponentProps<typeof Checkbox> & { label: ReactNode }) {
  return (
    <label className="cf-field">
      <Checkbox className={cx("cf-box", className)} {...props}>
        <CheckboxIndicator keepMounted className="cf-box-fill">
          <Check className="cf-box-check" />
        </CheckboxIndicator>
      </Checkbox>
      <span className="cf-label">{label}</span>
    </label>
  );
}

export function CfSwitch({ label, className, ...props }: ComponentProps<typeof Switch> & { label: ReactNode }) {
  return (
    <label className="cf-field">
      <Switch className={cx("cf-switch", className)} {...props}>
        <SwitchThumb className="cf-knob" />
      </Switch>
      <span className="cf-label">{label}</span>
    </label>
  );
}

export function CfSegmented({ items, className, ...props }: ComponentProps<typeof SegmentedControl> & { items: { value: string; label: string }[] }) {
  return (
    <SegmentedControl className={cx("cf-seg", className)} {...props}>
      <SegmentedControlIndicator className="cf-seg-thumb" />
      {items.map((o) => (
        <SegmentedControlItem key={o.value} value={o.value} className="cf-seg-item">
          {o.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}

export function CfSlider({ label, defaultValue = 50, unit = "" }: { label: string; defaultValue?: number; unit?: string }) {
  const [value, setValue] = useState(defaultValue);
  return (
    <div className="cf-slider-field">
      <div className="cf-slider-head">
        <span className="cf-label">{label}</span>
        <Flow className="cf-slider-value" value={value} format={(n) => `${n}${unit}`} />
      </div>
      <Slider className="cf-slider" value={value} onValueChange={(v) => setValue(v as number)}>
        <SliderControl className="cf-slider-control">
          <SliderTrack className="cf-track">
            <SliderIndicator className="cf-track-fill" />
            <SliderThumb className="cf-thumb" aria-label={label} />
          </SliderTrack>
        </SliderControl>
      </Slider>
      <div className="cf-scale" aria-hidden>
        {Array.from({ length: 11 }, (_, i) => (
          <i key={i} data-major={i % 5 === 0 ? "" : undefined} data-on={i * 10 <= value ? "" : undefined} />
        ))}
      </div>
    </div>
  );
}

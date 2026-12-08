"use client";

import { IconClipboardCheckFillDuo18, IconClipboardFillDuo18 } from "nucleo-ui-essential-fill-duo-18";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// One command on one line, copied with one press. The icon turns to a check for a moment.

/** A copy button for any text: a clipboard that turns to a check for a moment. */
export function CopyButton({ text, label = "Copy", className }: { text: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked: the text stays selectable.
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Copied" : label}
      className={cn("grid size-8 shrink-0 place-items-center rounded-ctl-8 text-(--ink3) transition-colors duration-150 hover:bg-(--well) hover:text-(--ink)", className)}
    >
      <span className="duo" style={{ color: copied ? "var(--good)" : undefined }}>
        {copied ? <IconClipboardCheckFillDuo18 width={16} height={16} /> : <IconClipboardFillDuo18 width={16} height={16} />}
      </span>
    </button>
  );
}

export function CopyCommand({ command, className }: { command: string; className?: string }) {
  return (
    <div className={cn("panel flex h-10 min-w-0 items-center gap-1 rounded-ctl-12 pr-1 pl-3.5", className)}>
      <code className="min-w-0 flex-1 overflow-x-auto text-left font-mono text-[13px] whitespace-nowrap text-(--ink2) [scrollbar-width:none]">{command}</code>
      <CopyButton text={command} label="Copy command" />
    </div>
  );
}

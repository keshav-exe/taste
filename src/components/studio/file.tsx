"use client";

import { ChevronRight, Download } from "lucide-react";
import { useMemo } from "react";
import { CopyButton } from "@/components/store/copy-command";
import { cn } from "@/lib/utils";

// A file you install, collapsed until you ask to read it. Your picks are marked.

function save(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name.split("/").pop()! });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function FileView({ name, text, mark, note }: { name: string; text: string; /** Lines [from, to) to mark as yours. */ mark?: [number, number]; note?: string }) {
  const lines = useMemo(() => text.split("\n"), [text]);
  return (
    <details className="group overflow-hidden rounded-[12px] shadow-[inset_0_0_0_1px_var(--hair)]">
      <summary className="flex h-11 cursor-pointer list-none items-center gap-2 pr-1.5 pl-3 transition-colors hover:bg-(--well) [&::-webkit-details-marker]:hidden">
        <ChevronRight size={14} className="shrink-0 text-(--ink4) transition-transform duration-200 group-open:rotate-90 motion-reduce:transition-none" />
        <span className="font-mono text-[12.5px] text-(--ink)">{name}</span>
        <span className="min-w-0 flex-1 truncate text-[12px] text-(--ink4)">
          {lines.length} lines{note ? ` · ${note}` : ""}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            save(name, text, name.endsWith(".css") ? "text/css" : "text/markdown");
          }}
          aria-label={`Download ${name}`}
          className="grid size-8 place-items-center rounded-[8px] text-(--ink3) transition-colors hover:bg-(--card) hover:text-(--ink)"
        >
          <Download size={15} />
        </button>
        <span onClick={(e) => e.preventDefault()}>
          <CopyButton text={text} label={`Copy ${name}`} />
        </span>
      </summary>
      <div className="max-h-[360px] overflow-auto border-t border-(--hair) py-2 [scrollbar-width:thin]">
        <pre className="font-mono text-[11.5px] leading-[1.7] text-(--ink2)">
          {lines.map((l, i) => {
            const mine = mark && i >= mark[0] && i < mark[1];
            return (
              <div key={i} className={cn("flex min-h-[1.7em] pr-4", mine && "bg-[color-mix(in_oklab,var(--good)_11%,transparent)] text-(--ink)")}>
                <span aria-hidden className={cn("w-10 shrink-0 pr-3 text-right text-(--ink4) tabular-nums select-none", mine && "text-(--good)")}>
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1 whitespace-pre-wrap [overflow-wrap:anywhere]">{l}</span>
              </div>
            );
          })}
        </pre>
      </div>
    </details>
  );
}

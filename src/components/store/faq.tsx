"use client";

import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "@ui-sdk/react/accordion";
import { IconPlusFillDuo18 } from "nucleo-ui-essential-fill-duo-18";
import type { ReactNode } from "react";

// Questions as one list with hairlines between them. The plus turns to a cross when open.
// ui-sdk owns disclosure, keyboard and ARIA.

export function Faq({ items }: { items: { q: string; a: ReactNode }[] }) {
  return (
    <Accordion multiple className="border-t border-(--hair)">
      {items.map(({ q, a }) => (
        <AccordionItem key={q} value={q} className="border-b border-(--hair)">
          <AccordionHeader>
            <AccordionTrigger className="group flex w-full items-center gap-4 py-4.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-(--accent-ring)">
              <span className="min-w-0 flex-1 text-[16px] font-medium tracking-[-0.01em] text-(--ink)">{q}</span>
              <span className="duo shrink-0 text-(--ink4) transition-[rotate,color] duration-200 ease-out group-hover:text-(--ink2) group-data-open:rotate-45 group-data-open:text-(--ink) motion-reduce:transition-none">
                <IconPlusFillDuo18 width={16} height={16} />
              </span>
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel className="faq-panel overflow-clip">
            <div className="max-w-[620px] pb-5 text-[15px] leading-[1.65] text-pretty text-(--ink3)">{a}</div>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

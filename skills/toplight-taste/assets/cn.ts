import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind-merge can't see the ctl tokens in @theme. Without this it reads text-ctl as a text
// colour, so a control given a colour (className="text-white") silently loses its size.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["ctl-sm", "ctl", "ctl-lg"] }],
      tracking: [{ tracking: ["ctl", "ctl-tight"] }],
      rounded: [{ rounded: ["ctl-2", "ctl-8", "ctl-10", "ctl-11", "ctl-12", "ctl-14", "ctl-16", "ctl-17", "ctl-20", "ctl-24"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

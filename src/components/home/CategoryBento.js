"use client";

import Link from "next/link";
import { WobbleCard } from "@/components/ui/wobble-card";
import { styleFor } from "@/lib/categories";
import { cn } from "@/lib/utils";

// Colourful category tiles (Aceternity Wobble Card) linking into the filtered menu.
export function CategoryBento({ categories }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category, i) => {
        const style = styleFor(category);
        // lg: 2+1 / 1+2 / full-width rows; sm: an odd last tile spans both columns.
        const last = i === categories.length - 1;
        const lgSpan =
          last && i % 2 === 0 && i > 0 ? "lg:col-span-3" : i % 4 === 0 || i % 4 === 3 ? "lg:col-span-2" : "";
        return (
          <Link
            key={category}
            href={`/menu?category=${encodeURIComponent(category)}`}
            className={cn("block rounded-3xl", lgSpan, last && categories.length % 2 === 1 && "sm:col-span-2")}
          >
            <WobbleCard
              containerClassName={cn("h-full min-h-48 rounded-3xl", style.card)}
              className="relative flex h-full flex-col justify-end px-6 py-8 sm:px-8"
            >
              <span
                aria-hidden
                className={cn(
                  "pointer-events-none absolute -right-3 -top-5 select-none opacity-90 drop-shadow-xl",
                  lgSpan ? "text-[7rem] sm:text-[8rem]" : "text-[5.5rem]"
                )}
              >
                {style.emoji}
              </span>
              <h3 className="relative font-display text-3xl font-bold text-white">{category}</h3>
              <p className="relative mt-1 max-w-[16rem] pr-2 text-sm text-white/85">{style.blurb}</p>
              <span className="relative mt-4 inline-flex w-fit items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/30">
                Browse {category.toLowerCase()} →
              </span>
            </WobbleCard>
          </Link>
        );
      })}
    </div>
  );
}

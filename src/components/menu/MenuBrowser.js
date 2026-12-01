"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { PlaceholdersAndVanishInput } from "@/components/ui/placeholders-and-vanish-input";
import { ExpandableDishGrid } from "@/components/menu/ExpandableDishGrid";
import { cn } from "@/lib/utils";
import { styleFor } from "@/lib/categories";

export function MenuBrowser({ dishes, categories, initialCategory = "All" }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [vegOnly, setVegOnly] = useState(false);

  const placeholders = useMemo(() => {
    const names = dishes.slice(0, 5).map((d) => `Search "${d.name.toLowerCase()}"…`);
    return names.length ? names : ["Search the menu…"];
  }, [dishes]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dishes.filter(
      (d) =>
        (category === "All" || d.category === category) &&
        (!vegOnly || d.is_veg) &&
        (!q || d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q))
    );
  }, [dishes, query, category, vegOnly]);

  const tabs = ["All", ...categories];

  return (
    <>
      <div>
        <PlaceholdersAndVanishInput
          placeholders={placeholders}
          onChange={(e) => setQuery(e.target.value)}
          onSubmit={() => {
            /* The filter applies as you type; submit just plays the vanish animation. */
          }}
        />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <div className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-full bg-white p-1 ring-1 ring-ink/5">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setCategory(t)}
              className={cn(
                "relative shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                category === t ? "text-cream" : "text-ink/60 hover:text-ink"
              )}
              aria-pressed={category === t}
            >
              {category === t && (
                <motion.span
                  layoutId="category-pill"
                  className={cn(
                    "absolute inset-0 rounded-full transition-colors duration-300",
                    t === "All" ? "bg-ink" : styleFor(t).pill
                  )}
                  transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                />
              )}
              <span className="relative">
                {t !== "All" && <span aria-hidden className="mr-1">{styleFor(t).emoji}</span>}
                {t}
              </span>
            </button>
          ))}
        </div>
        <label className="flex cursor-pointer select-none items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium ring-1 ring-ink/5">
          <input
            type="checkbox"
            checked={vegOnly}
            onChange={(e) => setVegOnly(e.target.checked)}
            className="h-4 w-4 accent-leaf"
          />
          Veg only
        </label>
      </div>

      {query && (
        <p className="mt-6 text-center text-sm text-ink/60">
          {visible.length} result{visible.length === 1 ? "" : "s"} for “{query}”{" "}
          <button className="font-medium text-coral hover:underline" onClick={() => setQuery("")}>
            clear
          </button>
        </p>
      )}

      {visible.length === 0 ? (
        <div className="mt-16 text-center text-ink/60">
          <p className="text-4xl">🍽️</p>
          <p className="mt-2">Nothing matches that. Try another dish or category.</p>
        </div>
      ) : (
        <ExpandableDishGrid dishes={visible} />
      )}
    </>
  );
}

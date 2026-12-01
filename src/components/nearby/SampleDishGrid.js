"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { IconX } from "@tabler/icons-react";
import { useOutsideClick } from "@/components/ui/animated-modal";
import { DishImage, VegMark } from "@/components/menu/DishImage";
import { CategoryChip } from "@/components/menu/CategoryChip";
import { QuantityControl } from "@/components/menu/ExpandableDishGrid";
import { useCart } from "@/components/cart/CartProvider";
import { formatPrice } from "@/lib/format";

// Sample dishes for a real (non-Coconut) place. Each can be opened to inspect, and, when a
// Coconut kitchen serves the same dish, ordered from THAT kitchen, never from the real place.
export function SampleDishGrid({ placeName, dishes, orderable, preferredSlugs }) {
  const [active, setActive] = useState(null);
  const ref = useRef(null);
  const id = useId();
  const { quantityOf } = useCart();

  // Match each sample dish to a real Coconut dish with the same photo, preferring the
  // kitchens suggested for this cuisine.
  const matches = useMemo(() => {
    const rank = (slug) => {
      const i = preferredSlugs.indexOf(slug);
      return i === -1 ? 99 : i;
    };
    const map = {};
    for (const d of dishes) {
      const candidates = orderable
        .filter((o) => o.image_url === d.image_url)
        .sort((a, b) => rank(a.restaurants.slug) - rank(b.restaurants.slug) || a.price - b.price);
      const o = candidates[0];
      if (o) {
        const r = o.restaurants;
        map[d.id] = { ...o, restaurant: { id: r.id, name: r.name, slug: r.slug, accent: r.accent }, emoji: r.emoji };
      }
    }
    return map;
  }, [dishes, orderable, preferredSlugs]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setActive(null);
    document.body.style.overflow = active ? "hidden" : "auto";
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  useOutsideClick(ref, () => setActive(null));
  const match = active ? matches[active.id] : null;

  return (
    <>
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {active && (
          <div className="fixed inset-0 z-50 grid place-items-center p-4">
            <motion.div
              layoutId={`sample-${active.id}-${id}`}
              ref={ref}
              role="dialog"
              aria-modal="true"
              aria-label={active.name}
              className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white"
            >
              <button
                onClick={() => setActive(null)}
                className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow"
                aria-label="Close"
              >
                <IconX size={18} />
              </button>
              <motion.div layoutId={`sample-img-${active.id}-${id}`} className="relative h-56 shrink-0 sm:h-64">
                <DishImage dish={active} emojiClassName="text-8xl" />
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-ink/70">
                  Sample
                </span>
              </motion.div>
              <div className="overflow-y-auto p-6">
                <h3 className="flex items-center gap-2 font-display text-2xl font-bold">
                  <VegMark isVeg={active.is_veg} /> {active.name}
                </h3>
                <CategoryChip category={active.category} className="mt-2" />
                <p className="mt-4 rounded-2xl bg-amber-50 p-3 text-sm text-amber-950">
                  Typical price at places like {placeName}: <strong>≈ ₹{active.priceLow}–{active.priceHigh}</strong>.
                  This is an estimate. {placeName} isn&apos;t on Coconut, so you can&apos;t order from them here.
                </p>

                {match ? (
                  <div className="mt-5 rounded-3xl p-4 ring-2" style={{ "--tw-ring-color": match.restaurant.accent }}>
                    <p className="text-xs font-bold uppercase tracking-wider text-ink/50">Order this on Coconut</p>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <Link
                        href={match.restaurant.slug === "coconut" ? "/menu" : `/restaurants/${match.restaurant.slug}`}
                        className="min-w-0 hover:underline"
                      >
                        <p className="truncate font-semibold">{match.name}</p>
                        <p className="text-sm" style={{ color: match.restaurant.accent }}>
                          {match.emoji} {match.restaurant.name}
                        </p>
                      </Link>
                      <span className="shrink-0 font-display text-xl font-bold">{formatPrice(match.price)}</span>
                    </div>
                    <div className="mt-4">
                      <QuantityControl dish={match} large />
                    </div>
                  </div>
                ) : (
                  <p className="mt-5 rounded-2xl bg-cream p-4 text-sm text-ink/60">
                    No Coconut kitchen serves this dish yet.
                  </p>
                )}

                {active.image_credit && (
                  <p className="mt-4 text-[11px] text-ink/40">
                    <a href={active.image_credit_url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      {active.image_credit}
                    </a>
                  </p>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ul className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {dishes.map((d, i) => {
          const m = matches[d.id];
          const inBag = m ? quantityOf(m.id) : 0;
          return (
            <motion.li
              key={d.id}
              layoutId={`sample-${d.id}-${id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.04, 0.3) }}
              className="group overflow-hidden rounded-3xl bg-white ring-1 ring-ink/5 transition-shadow hover:shadow-xl hover:shadow-ink/5"
            >
              <button
                onClick={() => setActive(d)}
                className="block w-full text-left"
                aria-label={`View ${d.name}`}
              >
                <motion.div layoutId={`sample-img-${d.id}-${id}`} className="relative h-40 overflow-hidden">
                  <DishImage dish={d} className="transition duration-500 group-hover:scale-105" />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-ink/70 backdrop-blur">
                    Sample
                  </span>
                  {inBag > 0 && (
                    <span className="absolute right-3 top-3 rounded-full bg-coral px-2.5 py-1 text-[11px] font-bold text-white">
                      {inBag} in bag
                    </span>
                  )}
                </motion.div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="flex items-center gap-2 font-semibold">
                      <VegMark isVeg={d.is_veg} /> {d.name}
                    </p>
                    <span className="shrink-0 text-sm font-semibold text-ink/70" title="Estimated price range">
                      ≈ ₹{d.priceLow}–{d.priceHigh}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <CategoryChip category={d.category} />
                    {m ? (
                      <span className="truncate text-xs font-semibold text-coral">
                        Order on Coconut · {formatPrice(m.price)} →
                      </span>
                    ) : (
                      <span className="text-xs text-ink/40">Tap to see details</span>
                    )}
                  </div>
                </div>
              </button>
            </motion.li>
          );
        })}
      </ul>
    </>
  );
}

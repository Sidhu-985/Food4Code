"use client";

// Based on Aceternity UI's "Expandable Card" (grid variant), adapted for menu items.
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { IconMinus, IconPlus, IconX } from "@tabler/icons-react";
import { useOutsideClick } from "@/components/ui/animated-modal";
import { useCart } from "@/components/cart/CartProvider";
import { DishImage, VegMark } from "@/components/menu/DishImage";
import { formatPrice } from "@/lib/format";
import { CategoryChip } from "@/components/menu/CategoryChip";

export function ExpandableDishGrid({ dishes }) {
  const [active, setActive] = useState(null);
  const ref = useRef(null);
  const id = useId();

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setActive(null);
    document.body.style.overflow = active ? "hidden" : "auto";
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  useOutsideClick(ref, () => setActive(null));

  return (
    <>
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 h-full w-full bg-ink/30 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {active && (
          <div className="fixed inset-0 z-50 grid place-items-center p-4">
            <motion.div
              layoutId={`card-${active.id}-${id}`}
              ref={ref}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`title-${active.id}-${id}`}
              className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white"
            >
              <button
                onClick={() => setActive(null)}
                className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow"
                aria-label="Close"
              >
                <IconX size={18} />
              </button>
              <motion.div layoutId={`image-${active.id}-${id}`} className="h-64 shrink-0 sm:h-72">
                <DishImage dish={active} emojiClassName="text-8xl" />
              </motion.div>
              <div className="overflow-y-auto p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <motion.h3
                      layoutId={`title-${active.id}-${id}`}
                      id={`title-${active.id}-${id}`}
                      className="flex items-center gap-2 font-display text-2xl font-bold"
                    >
                      <VegMark isVeg={active.is_veg} />
                      {active.name}
                    </motion.h3>
                    <CategoryChip category={active.category} className="mt-2" />
                  </div>
                  <motion.span layoutId={`price-${active.id}-${id}`} className="text-xl font-bold">
                    {formatPrice(active.price)}
                  </motion.span>
                </div>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="mt-4 leading-relaxed text-ink/70"
                >
                  {active.description}
                </motion.p>
                <div className="mt-6">
                  <QuantityControl dish={active} large />
                </div>
                {active.image_credit && (
                  <p className="mt-4 text-[11px] leading-snug text-ink/40">
                    {active.image_credit_url ? (
                      <a href={active.image_credit_url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                        {active.image_credit}
                      </a>
                    ) : (
                      active.image_credit
                    )}
                  </p>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {dishes.map((dish) => (
          <motion.li
            layoutId={`card-${dish.id}-${id}`}
            key={dish.id}
            className="group flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-ink/5 transition-shadow hover:shadow-xl hover:shadow-ink/5"
          >
            <button
              onClick={() => setActive(dish)}
              className="text-left"
              aria-label={`View details for ${dish.name}`}
            >
              <motion.div layoutId={`image-${dish.id}-${id}`} className="h-44 overflow-hidden">
                <DishImage dish={dish} className="transition duration-500 group-hover:scale-105" />
              </motion.div>
            </button>
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <motion.h3
                  layoutId={`title-${dish.id}-${id}`}
                  className="flex items-center gap-2 font-semibold"
                >
                  <VegMark isVeg={dish.is_veg} />
                  <button onClick={() => setActive(dish)} className="text-left hover:underline">
                    {dish.name}
                  </button>
                </motion.h3>
                <motion.span layoutId={`price-${dish.id}-${id}`} className="shrink-0 font-semibold">
                  {formatPrice(dish.price)}
                </motion.span>
              </div>
              <CategoryChip category={dish.category} className="mt-2 w-fit" />
              <p className="mt-2 line-clamp-2 flex-1 text-sm text-ink/60">{dish.description}</p>
              <div className="mt-4">
                <QuantityControl dish={dish} />
              </div>
            </div>
          </motion.li>
        ))}
      </ul>
    </>
  );
}

export function QuantityControl({ dish, large }) {
  const { quantityOf, add, setQuantity } = useCart();
  const qty = quantityOf(dish.id);
  const size = large ? "h-12 text-base" : "h-10 text-sm";

  if (qty === 0) {
    return (
      <motion.button
        whileTap={{ scale: 0.96 }}
        onClick={() => add(dish)}
        className={`w-full rounded-full bg-ink font-semibold text-cream transition hover:bg-coral ${size}`}
      >
        Add to bag
      </motion.button>
    );
  }
  return (
    <div className={`flex w-full items-center justify-between rounded-full bg-coral/10 px-1 ${size}`}>
      <button
        onClick={() => setQuantity(dish.id, qty - 1)}
        className="grid h-8 w-8 place-items-center rounded-full bg-white text-coral shadow-sm"
        aria-label={`Remove one ${dish.name}`}
      >
        <IconMinus size={16} />
      </button>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={qty}
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -10, opacity: 0 }}
          className="font-bold text-coral"
          aria-live="polite"
        >
          {qty} in bag
        </motion.span>
      </AnimatePresence>
      <button
        onClick={() => add(dish)}
        className="grid h-8 w-8 place-items-center rounded-full bg-coral text-white shadow-sm"
        aria-label={`Add one more ${dish.name}`}
      >
        <IconPlus size={16} />
      </button>
    </div>
  );
}

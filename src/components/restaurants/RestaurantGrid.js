"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { DishImage } from "@/components/menu/DishImage";

export function RestaurantGrid({ restaurants, compact = false }) {
  return (
    <ul className={compact ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3" : "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"}>
      {restaurants.map((r, i) => (
        <motion.li
          key={r.id}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ delay: Math.min(i * 0.05, 0.3), duration: 0.4 }}
        >
          <Link
            href={r.slug === "coconut" ? "/menu" : `/restaurants/${r.slug}`}
            className="group block overflow-hidden rounded-3xl bg-white ring-1 ring-ink/5 transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-ink/10"
          >
            <div className="relative h-40 overflow-hidden">
              <DishImage
                dish={{ name: r.name, image_url: r.cover_url, category: "Meals" }}
                className="transition duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
              <span
                className="absolute -bottom-5 left-5 grid h-12 w-12 place-items-center rounded-2xl text-2xl shadow-lg ring-4 ring-white"
                style={{ background: r.accent }}
                aria-hidden
              >
                {r.emoji}
              </span>
              <div className="absolute right-3 top-3 flex gap-1.5">
                {r.slug === "coconut" && (
                  <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-ink">Campus canteen</span>
                )}
                {r.is_demo && (
                  <span
                    className="rounded-full bg-ink/70 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur"
                    title="A sample partner restaurant for demonstrating Coconut. Not a real business."
                  >
                    Demo partner
                  </span>
                )}
              </div>
            </div>
            <div className="px-5 pb-5 pt-7">
              <h3 className="font-display text-xl font-bold">{r.name}</h3>
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: r.accent }}>
                {r.cuisine}
              </p>
              {!compact && <p className="mt-2 line-clamp-2 text-sm text-ink/60">{r.tagline}</p>}
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-ink group-hover:text-coral">
                {r.accepts_orders ? "Order now" : "See menu"} →
              </span>
            </div>
          </Link>
        </motion.li>
      ))}
    </ul>
  );
}

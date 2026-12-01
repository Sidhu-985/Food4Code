"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  IconAlertTriangle,
  IconClock,
  IconExternalLink,
  IconMapPin,
  IconPhone,
  IconRoute,
  IconToolsKitchen2,
} from "@tabler/icons-react";
import { DishImage, VegMark } from "@/components/menu/DishImage";
import { CategoryChip } from "@/components/menu/CategoryChip";
import { RestaurantGrid } from "@/components/restaurants/RestaurantGrid";
import { KINDS, directionsUrl, lookupPlace } from "@/lib/osm";
import { POOL_LABELS, buildSampleMenu, poolsFor } from "@/lib/sampleMenus";

// Which Coconut kitchens to suggest for each kind of food.
const PARTNER_FOR_POOL = {
  kerala: "malabar-spice-house",
  south_indian: "coconut",
  north_indian: "tandoor-trail",
  chinese: "wok-and-roll",
  fastfood: "burger-bay",
  arabian: "burger-bay",
  cafe: "crust-and-crumb",
  bakery: "crust-and-crumb",
  dessert: "crust-and-crumb",
  street: "coconut",
};

export function SampleMenuView({ type, id, partners }) {
  const [place, setPlace] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    lookupPlace(type, id)
      .then((p) => !cancelled && setPlace(p))
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [type, id]);

  const menu = useMemo(() => (place ? buildSampleMenu(place) : []), [place]);
  const pools = useMemo(() => (place ? poolsFor(place) : []), [place]);
  const suggestions = useMemo(() => {
    const slugs = [...new Set(pools.map((p) => PARTNER_FOR_POOL[p]).filter(Boolean))];
    const picked = slugs.map((s) => partners.find((r) => r.slug === s)).filter(Boolean);
    return picked.length ? picked : partners.slice(0, 3);
  }, [pools, partners]);

  if (error) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <p className="text-5xl">🧭</p>
        <p className="mt-3 font-semibold">{error}</p>
        <Link href="/nearby" className="mt-4 inline-block text-sm font-semibold text-coral hover:underline">
          ← Back to Nearby
        </Link>
      </div>
    );
  }

  if (!place) return <SampleMenuSkeleton />;

  const kind = KINDS[place.kind];
  const styleLabel = pools.map((p) => POOL_LABELS[p]).join(" · ");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/nearby" className="text-sm font-medium text-ink/60 hover:text-ink">
        ← Back to Nearby
      </Link>

      <motion.header
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-4 flex flex-col gap-5 rounded-[2rem] bg-white p-6 ring-1 ring-ink/5 md:flex-row md:items-center"
      >
        <span
          className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl text-4xl shadow-lg"
          style={{ background: kind.color }}
          aria-hidden
        >
          {kind.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: kind.color }}>
            {kind.one}
            {place.cuisines.length ? ` · ${place.cuisines.join(", ")}` : ""}
          </p>
          <h1 className="font-display text-3xl font-bold leading-tight md:text-4xl">{place.name}</h1>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/60">
            {place.address && (
              <span className="flex items-center gap-1">
                <IconMapPin size={15} /> {place.address}
              </span>
            )}
            {place.hours && (
              <span className="flex items-center gap-1">
                <IconClock size={15} /> {place.hours}
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2 md:justify-end">
          <a
            href={directionsUrl(place)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-cream hover:bg-coral"
          >
            <IconRoute size={16} /> Directions
          </a>
          {place.phone && (
            <a
              href={`tel:${place.phone.split(";")[0].replace(/[^\d+]/g, "")}`}
              className="flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-ink/10 hover:bg-cream"
            >
              <IconPhone size={16} /> Call
            </a>
          )}
          {place.website && (
            <a
              href={place.website}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-ink/10 hover:bg-cream"
            >
              <IconExternalLink size={16} /> Website
            </a>
          )}
        </div>
      </motion.header>

      <div
        role="note"
        className="mt-5 flex gap-3 rounded-3xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950"
      >
        <IconAlertTriangle size={22} className="mt-0.5 shrink-0 text-amber-600" />
        <div>
          <p className="font-bold">This is a sample menu, not {place.name}&apos;s real menu.</p>
          <p className="mt-1">
            We don&apos;t have their menu, so these are typical {styleLabel.toLowerCase()} dishes with estimated
            prices to give you an idea. {place.name} isn&apos;t on Coconut, so you can&apos;t order from them here.
            Please check their actual menu and prices with them.
          </p>
          {place.menuUrl && (
            <a
              href={place.menuUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="mt-3 inline-flex items-center gap-1 rounded-full bg-coral px-4 py-2 text-xs font-bold text-white hover:bg-coral/90"
            >
              <IconToolsKitchen2 size={14} /> See their real menu online
            </a>
          )}
        </div>
      </div>

      <h2 className="mt-10 font-display text-2xl font-bold">
        Typical dishes <span className="text-base font-medium text-ink/40">(sample)</span>
      </h2>
      <ul className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {menu.map((d, i) => (
          <motion.li
            key={d.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i * 0.04, 0.3) }}
            className="overflow-hidden rounded-3xl bg-white ring-1 ring-ink/5"
          >
            <div className="relative h-40">
              <DishImage dish={d} />
              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-ink/70 backdrop-blur">
                Sample
              </span>
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="flex items-center gap-2 font-semibold">
                  <VegMark isVeg={d.is_veg} /> {d.name}
                </p>
                <span className="shrink-0 text-sm font-semibold text-ink/70" title="Estimated price range">
                  ≈ ₹{d.priceLow}–{d.priceHigh}
                </span>
              </div>
              <CategoryChip category={d.category} className="mt-2" />
            </div>
          </motion.li>
        ))}
      </ul>

      {suggestions.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold">
            Hungry now? <span className="text-coral">Order from a Coconut kitchen</span>
          </h2>
          <p className="mt-1 text-sm text-ink/60">Similar food you can order and pay for right here.</p>
          <div className="mt-5">
            <RestaurantGrid restaurants={suggestions} compact />
          </div>
        </section>
      )}

      <details className="mt-12 text-xs text-ink/50">
        <summary className="cursor-pointer font-medium hover:text-ink">Photo credits</summary>
        <ul className="mt-2 space-y-1">
          {menu.map((d) => (
            <li key={d.id}>
              {d.name}:{" "}
              <a href={d.image_credit_url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                {d.image_credit}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-2">Place details © OpenStreetMap contributors (ODbL).</p>
      </details>
    </div>
  );
}

function SampleMenuSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8" aria-busy="true" aria-label="Loading">
      <div className="h-4 w-28 rounded-full skeleton" />
      <div className="mt-4 h-32 rounded-[2rem] skeleton" />
      <div className="mt-5 h-24 rounded-3xl skeleton" />
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-60 rounded-3xl skeleton" />
        ))}
      </div>
    </div>
  );
}

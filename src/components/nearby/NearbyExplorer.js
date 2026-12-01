"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  IconClock,
  IconCurrentLocation,
  IconExternalLink,
  IconToolsKitchen2,
  IconMapPin,
  IconPhone,
  IconRoute,
  IconSearch,
} from "@tabler/icons-react";
import { HeroHighlight, Highlight } from "@/components/ui/hero-highlight";
import { KINDS, directionsUrl, findNearby, formatDistance, geocode } from "@/lib/osm";
import { cn } from "@/lib/utils";

// Leaflet touches `window`, so the map only renders in the browser.
const NearbyMap = dynamic(() => import("./NearbyMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-ink/5" />,
});

const RADII = [
  { value: 1000, label: "1 km" },
  { value: 2000, label: "2 km" },
  { value: 5000, label: "5 km" },
];

export function NearbyExplorer() {
  const [origin, setOrigin] = useState(null); // { lat, lon, label }
  const [radius, setRadius] = useState(2000);
  const [places, setPlaces] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | locating | loading | done | error
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [kinds, setKinds] = useState(() => new Set(Object.keys(KINDS)));
  const [vegOnly, setVegOnly] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const cardRefs = useRef({});

  useEffect(() => {
    if (!origin) return;
    let cancelled = false;
    setStatus("loading");
    setError("");
    setSelectedId(null);
    findNearby(origin, radius)
      .then((list) => {
        if (cancelled) return;
        setPlaces(list);
        setStatus("done");
      })
      .catch((e) => {
        if (cancelled) return;
        setError(e.message || "Couldn't load nearby places.");
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [origin, radius, attempt]);

  function locateMe() {
    if (!("geolocation" in navigator)) {
      setError("Your browser can't share location. Search for a place instead.");
      setStatus("error");
      return;
    }
    setStatus("locating");
    setError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => setOrigin({ lat: pos.coords.latitude, lon: pos.coords.longitude, label: "your location" }),
      (err) => {
        setError(
          err.code === err.PERMISSION_DENIED
            ? "Location permission was blocked. Allow it in your browser, or search for a place instead."
            : "Couldn't get your location. Search for a place instead."
        );
        setStatus("error");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 }
    );
  }

  async function searchPlace(e) {
    e.preventDefault();
    setStatus("locating");
    setError("");
    try {
      setOrigin(await geocode(query));
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }

  function toggleKind(k) {
    setKinds((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next.size ? next : new Set(Object.keys(KINDS));
    });
  }

  function select(id, fromMap) {
    setSelectedId(id);
    if (fromMap) cardRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  const counts = useMemo(() => {
    const c = {};
    for (const p of places) c[p.kind] = (c[p.kind] || 0) + 1;
    return c;
  }, [places]);

  const visible = useMemo(
    () => places.filter((p) => kinds.has(p.kind) && (!vegOnly || p.veg)),
    [places, kinds, vegOnly]
  );

  const busy = status === "locating" || status === "loading";

  return (
    <>
      <HeroHighlight containerClassName="h-auto py-12 md:py-14" className="w-full max-w-3xl px-4 text-center">
        <h1 className="font-display text-4xl font-bold leading-tight tracking-tight md:text-6xl">
          Good food <Highlight className="whitespace-nowrap">near you</Highlight>
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-ink/60">
          Restaurants, cafés and bakeries around you, straight from OpenStreetMap. For when the canteen&apos;s closed.
        </p>

        <div className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row">
          <button
            onClick={locateMe}
            disabled={busy}
            className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-coral to-berry px-6 text-sm font-semibold text-white shadow-lg shadow-coral/25 transition hover:scale-[1.02] disabled:opacity-60"
          >
            <IconCurrentLocation size={18} />
            {status === "locating" ? "Locating…" : "Use my location"}
          </button>
          <form onSubmit={searchPlace} className="relative flex-1">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="or type a place, e.g. Kakkanad, Kochi"
              aria-label="Search for a place"
              className="h-12 w-full rounded-full bg-white pl-5 pr-12 text-sm outline-none ring-1 ring-ink/10 focus:ring-2 focus:ring-coral/50"
            />
            <button
              disabled={busy || !query.trim()}
              aria-label="Search"
              className="absolute right-1.5 top-1.5 grid h-9 w-9 place-items-center rounded-full bg-ink text-cream disabled:opacity-40"
            >
              <IconSearch size={16} />
            </button>
          </form>
        </div>
        <p className="mx-auto mt-3 max-w-md text-xs text-ink/40">
          Your location is only used in your browser to ask OpenStreetMap for places nearby. Coconut never stores it.
        </p>
      </HeroHighlight>

      <div className="mx-auto max-w-6xl px-4 pb-16">
        {error && (
          <div role="alert" className="mb-6 flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-red-50 p-4 text-center text-sm text-red-700">
            {error}
            {origin && (
              <button
                onClick={() => setAttempt((n) => n + 1)}
                className="rounded-full bg-red-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Try again
              </button>
            )}
          </div>
        )}

        {!origin && status !== "error" && (
          <div className="grid gap-4 sm:grid-cols-4">
            {Object.entries(KINDS).map(([k, v]) => (
              <div key={k} className="rounded-3xl bg-white p-5 text-center ring-1 ring-ink/5">
                <span
                  className="mx-auto grid h-14 w-14 place-items-center rounded-2xl text-2xl text-white shadow-md"
                  style={{ background: v.color }}
                >
                  {v.emoji}
                </span>
                <p className="mt-3 font-semibold">{v.label}</p>
              </div>
            ))}
          </div>
        )}

        {origin && (
          <>
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="mr-1 flex items-center gap-1 text-sm text-ink/60">
                <IconMapPin size={16} className="text-coral" />
                Near <span className="max-w-[14rem] truncate font-semibold text-ink">{origin.label}</span>
              </span>
              <div className="flex rounded-full bg-white p-1 ring-1 ring-ink/5">
                {RADII.map((r) => (
                  <button
                    key={r.value}
                    onClick={() => setRadius(r.value)}
                    aria-pressed={radius === r.value}
                    className={cn(
                      "relative rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                      radius === r.value ? "text-cream" : "text-ink/60 hover:text-ink"
                    )}
                  >
                    {radius === r.value && (
                      <motion.span layoutId="radius-pill" className="absolute inset-0 rounded-full bg-ink" />
                    )}
                    <span className="relative">{r.label}</span>
                  </button>
                ))}
              </div>
              {Object.entries(KINDS).map(([k, v]) => {
                const on = kinds.has(k);
                return (
                  <button
                    key={k}
                    onClick={() => toggleKind(k)}
                    aria-pressed={on}
                    className={cn(
                      "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition",
                      on ? "text-white ring-transparent" : "bg-white text-ink/50 ring-ink/10"
                    )}
                    style={on ? { background: v.color } : undefined}
                  >
                    <span aria-hidden>{v.emoji}</span>
                    {v.label}
                    <span className={cn("rounded-full px-1.5", on ? "bg-white/25" : "bg-ink/5")}>{counts[k] || 0}</span>
                  </button>
                );
              })}
              <label className="flex cursor-pointer items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold ring-1 ring-ink/10">
                <input
                  type="checkbox"
                  checked={vegOnly}
                  onChange={(e) => setVegOnly(e.target.checked)}
                  className="h-3.5 w-3.5 accent-leaf"
                />
                Veg-friendly
              </label>
            </div>

            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
              <div className="order-2 lg:order-1">
                {status === "loading" ? (
                  <ul className="flex flex-col gap-3">
                    <li className="text-sm text-ink/50">Asking OpenStreetMap… this can take a few seconds.</li>
                    {[0, 1, 2, 3].map((i) => (
                      <li key={i} className="h-28 animate-pulse rounded-3xl bg-white ring-1 ring-ink/5" />
                    ))}
                  </ul>
                ) : status === "error" ? null : visible.length === 0 ? (
                  <div className="rounded-3xl bg-white p-8 text-center ring-1 ring-ink/5">
                    <p className="text-4xl">🧭</p>
                    <p className="mt-2 font-semibold">Nothing found within {formatDistance(radius)}</p>
                    <p className="mt-1 text-sm text-ink/60">
                      Try a bigger radius{vegOnly ? " or turn off Veg-friendly" : ""}. OpenStreetMap is mapped by
                      volunteers, so some places may be missing.
                    </p>
                  </div>
                ) : (
                  <>
                    <p className="mb-3 text-sm text-ink/50">
                      {visible.length} place{visible.length === 1 ? "" : "s"} · nearest first
                    </p>
                    <ul className="flex max-h-[38rem] flex-col gap-3 overflow-y-auto pr-1">
                      <AnimatePresence initial={false}>
                        {visible.map((p) => (
                          <motion.li
                            key={p.id}
                            layout
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            ref={(el) => {
                              cardRefs.current[p.id] = el;
                            }}
                          >
                            <PlaceCard place={p} selected={p.id === selectedId} onSelect={() => select(p.id)} />
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                  </>
                )}
              </div>

              <div className="order-1 h-72 overflow-hidden rounded-3xl ring-1 ring-ink/10 sm:h-96 lg:sticky lg:top-24 lg:order-2 lg:h-[38rem]">
                <NearbyMap
                  origin={origin}
                  radius={radius}
                  places={visible}
                  selectedId={selectedId}
                  onSelect={(id) => select(id, true)}
                />
              </div>
            </div>

            <p className="mt-6 text-center text-xs text-ink/40">
              Place data ©{" "}
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                OpenStreetMap contributors
              </a>{" "}
              (ODbL). Something missing or wrong?{" "}
              <a
                href="https://www.openstreetmap.org/fixthemap"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                Fix the map
              </a>
              .
            </p>
          </>
        )}
      </div>
    </>
  );
}

function PlaceCard({ place: p, selected, onSelect }) {
  const kind = KINDS[p.kind];
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onSelect())}
      className={cn(
        "flex cursor-pointer gap-4 rounded-3xl bg-white p-4 ring-1 transition hover:shadow-lg hover:shadow-ink/5",
        selected ? "ring-2" : "ring-ink/5"
      )}
      style={selected ? { "--tw-ring-color": kind.color } : undefined}
    >
      <span
        className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-xl shadow-sm"
        style={{ background: kind.color }}
        aria-hidden
      >
        {kind.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <Link
            href={`/nearby/${p.id}`}
            onClick={(e) => e.stopPropagation()}
            className="truncate font-semibold hover:text-coral hover:underline"
          >
            {p.name}
          </Link>
          <span className="shrink-0 text-sm font-semibold" style={{ color: kind.color }}>
            {formatDistance(p.distance)}
          </span>
        </div>
        <div className="mt-1 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-ink/5 px-2 py-0.5 text-[11px] font-medium text-ink/70">
            {kind.one}
          </span>
          {p.veg && (
            <span className="rounded-full bg-leaf/10 px-2 py-0.5 text-[11px] font-medium text-leaf">
              {p.veg === "only" ? "Pure veg" : "Veg options"}
            </span>
          )}
          {p.menuUrl && (
            <span className="rounded-full bg-coral/10 px-2 py-0.5 text-[11px] font-medium text-coral">Menu online</span>
          )}
          {p.cuisines.map((c) => (
            <span key={c} className="rounded-full bg-mango/15 px-2 py-0.5 text-[11px] font-medium text-amber-800">
              {c}
            </span>
          ))}
        </div>
        {(p.hours || p.address) && (
          <p className="mt-2 flex items-start gap-1 text-xs text-ink/50">
            {p.hours ? <IconClock size={14} className="mt-px shrink-0" /> : <IconMapPin size={14} className="mt-px shrink-0" />}
            <span className="line-clamp-1">{p.hours || p.address}</span>
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
          <Link
            href={`/nearby/${p.id}`}
            className="flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:opacity-90"
            style={{ background: kind.color }}
          >
            <IconToolsKitchen2 size={14} /> Menu
          </Link>
          <a
            href={directionsUrl(p)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-ink/10 hover:bg-cream"
          >
            <IconRoute size={14} /> Directions
          </a>
          {p.menuUrl && (
            <a
              href={p.menuUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-coral ring-1 ring-coral/30 hover:bg-coral/5"
            >
              <IconExternalLink size={14} /> Real menu
            </a>
          )}
          {p.phone && (
            <a
              href={`tel:${p.phone.split(";")[0].replace(/[^\d+]/g, "")}`}
              className="flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-ink/10 hover:bg-cream"
            >
              <IconPhone size={14} /> Call
            </a>
          )}
          {p.website && (
            <a
              href={p.website}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-ink/10 hover:bg-cream"
            >
              <IconExternalLink size={14} /> Website
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

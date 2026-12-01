"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { createClient, syncRealtimeAuth } from "@/lib/supabase/client";
import { formatPrice, formatTime, ORDER_SELECT } from "@/lib/format";
import { cn } from "@/lib/utils";

const COLUMNS = [
  { status: "pending", title: "New", accent: "bg-amber-400", bg: "bg-amber-50 ring-amber-200/60" },
  { status: "preparing", title: "Preparing", accent: "bg-blue-500", bg: "bg-blue-50 ring-blue-200/60" },
  { status: "ready", title: "Ready for pickup", accent: "bg-emerald-500", bg: "bg-emerald-50 ring-emerald-200/60" },
];

const NEXT_ACTION = {
  pending: { to: "preparing", label: "Start preparing" },
  preparing: { to: "ready", label: "Mark ready" },
  ready: { to: "completed", label: "Picked up" },
};

export function KitchenBoard({ initialOrders, loadError }) {
  const [orders, setOrders] = useState(initialOrders);
  const [fresh, setFresh] = useState(() => new Set());
  const [error, setError] = useState(loadError || "");
  const [busy, setBusy] = useState(null);
  const [kitchen, setKitchen] = useState("All");
  const [live, setLive] = useState(false);

  const upsert = useCallback((order) => {
    setOrders((prev) => {
      const i = prev.findIndex((o) => o.id === order.id);
      if (i === -1) return [...prev, order];
      const copy = [...prev];
      copy[i] = { ...copy[i], ...order };
      return copy;
    });
  }, []);

  useEffect(() => {
    const supabase = createClient();
    let channel;
    let cancelled = false;
    syncRealtimeAuth(supabase).then(() => {
      if (cancelled) return;
      channel = subscribe(supabase);
    });
    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, [upsert]); // eslint-disable-line react-hooks/exhaustive-deps

  function subscribe(supabase) {
    return supabase
      .channel("kitchen")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, async (payload) => {
        // The insert event has no line items yet; fetch the full order once they're written.
        const { data } = await supabase.from("orders").select(ORDER_SELECT).eq("id", payload.new.id).single();
        upsert(data ?? { ...payload.new, order_items: [] });
        setFresh((s) => new Set(s).add(payload.new.id));
        setTimeout(() => setFresh((s) => {
          const n = new Set(s);
          n.delete(payload.new.id);
          return n;
        }), 8000);
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "orders" }, (payload) =>
        upsert(payload.new)
      )
      .subscribe((status) => setLive(status === "SUBSCRIBED"));
  }

  async function setStatus(order, status) {
    setBusy(order.id);
    setError("");
    const { error: updateError } = await createClient().from("orders").update({ status }).eq("id", order.id);
    if (updateError) setError(updateError.message);
    else upsert({ id: order.id, status });
    setBusy(null);
  }

  const kitchens = useMemo(
    () => ["All", ...new Set(orders.map((o) => o.restaurants?.name).filter(Boolean))],
    [orders]
  );
  const shown = useMemo(
    () => (kitchen === "All" ? orders : orders.filter((o) => o.restaurants?.name === kitchen)),
    [orders, kitchen]
  );

  const done = useMemo(
    () =>
      shown
        .filter((o) => o.status === "completed" || o.status === "cancelled")
        .sort((a, b) => b.id - a.id)
        .slice(0, 20),
    [shown]
  );
  const revenue = useMemo(
    () => shown.filter((o) => o.status === "completed").reduce((n, o) => n + Number(o.total), 0),
    [shown]
  );

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight">Kitchen</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-ink/60">
            <span className={cn("h-2 w-2 rounded-full", live ? "animate-pulse bg-leaf" : "bg-ink/30")} />
            {live ? "Live: new orders appear automatically" : "Connecting…"}
          </p>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-lagoon to-emerald-600 px-4 py-2 text-right text-white shadow-lg shadow-lagoon/20">
          <p className="text-xs text-white/80">Completed in the last 24h</p>
          <p className="font-display text-xl font-bold">{formatPrice(revenue)}</p>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {kitchens.length > 2 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {kitchens.map((k) => (
            <button
              key={k}
              onClick={() => setKitchen(k)}
              aria-pressed={kitchen === k}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition",
                kitchen === k ? "bg-ink text-cream ring-ink" : "bg-white text-ink/60 ring-ink/10 hover:text-ink"
              )}
            >
              {k}
            </button>
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        {COLUMNS.map((col) => {
          const list = shown.filter((o) => o.status === col.status);
          return (
            <section key={col.status} className={cn("rounded-3xl p-3 ring-1", col.bg)}>
              <h2 className="flex items-center gap-2 px-2 py-1 font-semibold">
                <span className={cn("h-2.5 w-2.5 rounded-full", col.accent)} />
                {col.title}
                <span className="ml-auto rounded-full bg-white px-2 text-sm text-ink/60">{list.length}</span>
              </h2>
              <ul className="mt-2 flex min-h-24 flex-col gap-3">
                <AnimatePresence initial={false}>
                  {list.map((o) => (
                    <motion.li
                      key={o.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className={cn(
                        "rounded-2xl bg-white p-4 ring-1 ring-ink/5",
                        fresh.has(o.id) && "ring-2 ring-coral"
                      )}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display text-lg font-bold">#{o.id}</span>
                        <span className="text-xs text-ink/50">{formatTime(o.created_at)}</span>
                      </div>
                      {o.restaurants && (
                        <p className="text-xs font-semibold" style={{ color: o.restaurants.accent }}>
                          {o.restaurants.emoji} {o.restaurants.name}
                        </p>
                      )}
                      <p className="flex items-center gap-2 text-sm text-ink/60">
                        {o.profiles?.full_name}
                        {o.payment_status === "paid" && o.payment_provider === "demo" ? (
                          <span
                            className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-700"
                            title="Simulated payment in demo mode. No money was received."
                          >
                            DEMO PAID
                          </span>
                        ) : o.payment_status === "paid" ? (
                          <span className="rounded-full bg-leaf/10 px-2 py-0.5 text-[10px] font-bold text-leaf">PAID</span>
                        ) : (
                          <span className="rounded-full bg-mango/20 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            COLLECT {formatPrice(o.total)}
                          </span>
                        )}
                      </p>
                      <ul className="mt-2 text-sm">
                        {(o.order_items ?? []).map((i) => (
                          <li key={i.id}>
                            <span className="font-semibold">{i.quantity}×</span> {i.name}
                          </li>
                        ))}
                      </ul>
                      {o.note && <p className="mt-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-900">“{o.note}”</p>}
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          disabled={busy === o.id}
                          onClick={() => setStatus(o, NEXT_ACTION[o.status].to)}
                          className="flex-1 rounded-full bg-ink py-2 text-sm font-semibold text-cream transition hover:bg-coral disabled:opacity-50"
                        >
                          {NEXT_ACTION[o.status].label}
                        </button>
                        {o.status !== "ready" && (
                          <button
                            disabled={busy === o.id}
                            onClick={() => {
                              if (confirm(`Cancel order #${o.id}?`)) setStatus(o, "cancelled");
                            }}
                            className="rounded-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                      <p className="mt-2 text-right text-xs text-ink/50">{formatPrice(o.total)}</p>
                    </motion.li>
                  ))}
                </AnimatePresence>
                {list.length === 0 && <li className="px-2 py-6 text-center text-sm text-ink/40">Nothing here</li>}
              </ul>
            </section>
          );
        })}
      </div>

      {done.length > 0 && (
        <section className="mt-10">
          <h2 className="font-semibold">Recently finished</h2>
          <ul className="mt-3 divide-y divide-ink/5 rounded-3xl bg-white px-5 ring-1 ring-ink/5">
            {done.map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <span>
                  #{o.id} · {(o.order_items ?? []).map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                </span>
                <span className={o.status === "cancelled" ? "text-red-600" : "text-ink/60"}>
                  {o.status === "cancelled" ? "Cancelled" : formatPrice(o.total)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

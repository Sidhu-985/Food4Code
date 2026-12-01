"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { IconCheck } from "@tabler/icons-react";
import { createClient, syncRealtimeAuth } from "@/lib/supabase/client";
import { formatPrice, formatTime, STATUS_LABELS } from "@/lib/format";
import { StatusBadge } from "@/components/orders/StatusBadge";
import { cn } from "@/lib/utils";

const STEPS = ["pending", "preparing", "ready", "completed"];

export function OrderTracker({ initialOrder, justPlaced }) {
  const [order, setOrder] = useState(initialOrder);
  const [cancelError, setCancelError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let channel;
    let cancelled = false;
    syncRealtimeAuth(supabase).then(() => {
      if (cancelled) return;
      channel = supabase
        .channel(`order-${initialOrder.id}`)
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "orders", filter: `id=eq.${initialOrder.id}` },
          (payload) => setOrder((o) => ({ ...o, ...payload.new }))
        )
        .subscribe();
    });
    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, [initialOrder.id]);

  async function cancel() {
    setCancelling(true);
    setCancelError("");
    const { error } = await createClient().rpc("cancel_order", { p_order_id: order.id });
    if (error) setCancelError(error.message);
    else setOrder((o) => ({ ...o, status: "cancelled" }));
    setCancelling(false);
  }

  const stepIndex = STEPS.indexOf(order.status);
  const cancelled = order.status === "cancelled";

  return (
    <>
      {justPlaced && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 rounded-2xl bg-leaf/10 p-4 text-center font-medium text-leaf"
        >
          🎉 Order placed! We&apos;ll update this page live as the kitchen gets going.
        </motion.div>
      )}

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight">Order #{order.id}</h1>
          <p className="mt-1 text-ink/50">{formatTime(order.created_at)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {!cancelled && (
        <ol className="mt-8 grid grid-cols-4 gap-2" aria-label="Order progress">
          {STEPS.map((s, i) => {
            const done = i <= stepIndex;
            return (
              <li key={s} className="flex flex-col items-center gap-2 text-center">
                <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
                  <motion.div
                    className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-mango to-coral"
                    initial={false}
                    animate={{ width: done ? "100%" : "0%" }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  />
                </div>
                <span
                  className={cn(
                    "flex items-center gap-1 text-xs font-medium sm:text-sm",
                    done ? "text-ink" : "text-ink/40"
                  )}
                >
                  {done && <IconCheck size={14} className="text-coral" />}
                  {STATUS_LABELS[s]}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      {order.status === "ready" && (
        <motion.p
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mt-6 rounded-2xl bg-emerald-50 p-4 text-center font-semibold text-emerald-800"
        >
          Your food is ready. Head to the counter and show order #{order.id}.
        </motion.p>
      )}

      <div className="mt-8 rounded-3xl bg-white p-5 ring-1 ring-ink/5">
        <ul className="divide-y divide-ink/5">
          {order.order_items.map((i) => (
            <li key={i.id} className="flex justify-between py-3 text-sm">
              <span>
                <span className="font-semibold">{i.quantity}×</span> {i.name}
              </span>
              <span>{formatPrice(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        {order.note && (
          <p className="mt-3 rounded-xl bg-cream p-3 text-sm text-ink/70">Note: {order.note}</p>
        )}
        <div className="mt-4 flex justify-between border-t border-ink/5 pt-4">
          <span className="text-ink/60">Total (pay at counter)</span>
          <span className="font-display text-xl font-bold">{formatPrice(order.total)}</span>
        </div>
      </div>

      {cancelError && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {cancelError}
        </p>
      )}

      <div className="mt-6 flex flex-wrap justify-between gap-3">
        <Link href="/orders" className="text-sm font-medium text-ink/60 hover:text-ink">
          ← All orders
        </Link>
        {order.status === "pending" && (
          <button
            onClick={cancel}
            disabled={cancelling}
            className="text-sm font-medium text-red-600 hover:underline disabled:opacity-50"
          >
            {cancelling ? "Cancelling…" : "Cancel order"}
          </button>
        )}
      </div>
    </>
  );
}

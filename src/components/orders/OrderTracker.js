"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { IconCheck, IconCreditCard } from "@tabler/icons-react";
import { createClient, syncRealtimeAuth } from "@/lib/supabase/client";
import { formatPrice, formatTime, STATUS_LABELS } from "@/lib/format";
import { StatusBadge } from "@/components/orders/StatusBadge";
import { usePayment } from "@/components/payments/usePayment";
import { PaymentOverlay } from "@/components/payments/PaymentOverlay";
import { cn } from "@/lib/utils";

const STEPS = ["pending", "preparing", "ready", "completed"];

export function OrderTracker({ initialOrder, justPlaced, justPaid, paymentMode = "none" }) {
  const onlinePayments = paymentMode !== "none";
  const [order, setOrder] = useState(initialOrder);
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const payment = usePayment(paymentMode);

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

  async function rpc(name, after) {
    setBusy(true);
    setActionError("");
    const { error } = await createClient().rpc(name, { p_order_id: order.id });
    if (error) setActionError(error.message);
    else setOrder((o) => ({ ...o, ...after }));
    setBusy(false);
  }

  async function payNow() {
    setActionError("");
    const result = await payment.pay(order.id);
    if (result === "paid") {
      setOrder((o) => ({
        ...o,
        payment_status: "paid",
        status: "pending",
        payment_provider: paymentMode === "demo" ? "demo" : "razorpay",
      }));
      setTimeout(payment.reset, 1800);
    }
  }

  const awaitingPayment = order.status === "awaiting_payment";
  const stepIndex = STEPS.indexOf(order.status);
  const cancelled = order.status === "cancelled";
  const paid = order.payment_status === "paid";
  const restaurant = order.restaurants;

  return (
    <>
      {justPaid && paid && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 rounded-2xl bg-leaf/10 p-4 text-center font-medium text-leaf"
        >
          ✅ Paid! Your order is with the kitchen. This page updates live.
        </motion.div>
      )}
      {justPlaced && !awaitingPayment && !justPaid && (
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
          {restaurant && (
            <p className="mb-1 flex items-center gap-2 text-sm font-semibold" style={{ color: restaurant.accent }}>
              <span aria-hidden>{restaurant.emoji}</span> {restaurant.name}
            </p>
          )}
          <h1 className="font-display text-4xl font-bold tracking-tight">Order #{order.id}</h1>
          <p className="mt-1 text-ink/50">{formatTime(order.created_at)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {awaitingPayment && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 to-berry p-5 text-white shadow-xl shadow-berry/20"
        >
          <p className="flex items-center gap-2 font-display text-lg font-bold">
            <IconCreditCard size={20} /> Finish paying to send this to the kitchen
          </p>
          <p className="mt-1 text-sm text-white/80">
            Nothing has been charged yet. Pay {formatPrice(order.total)} now, or pay when you pick up.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {onlinePayments && (
              <button
                onClick={payNow}
                disabled={busy}
                className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-ink shadow hover:scale-[1.02] disabled:opacity-60"
              >
                Pay {formatPrice(order.total)} now{paymentMode === "demo" ? " (demo)" : ""}
              </button>
            )}
            <button
              onClick={() => rpc("switch_to_counter", { status: "pending", payment_method: "counter" })}
              disabled={busy}
              className="rounded-full bg-white/15 px-5 py-2.5 text-sm font-semibold ring-1 ring-white/40 hover:bg-white/25 disabled:opacity-60"
            >
              Pay at the counter instead
            </button>
          </div>
        </motion.div>
      )}

      {!cancelled && !awaitingPayment && (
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
        {order.note && <p className="mt-3 rounded-xl bg-cream p-3 text-sm text-ink/70">Note: {order.note}</p>}
        <div className="mt-4 flex items-center justify-between border-t border-ink/5 pt-4">
          <span className="text-ink/60">
            Total{" "}
            {paid ? (
              order.payment_provider === "demo" ? (
                <span className="ml-1 rounded-full bg-violet-100 px-2 py-0.5 text-xs font-bold text-violet-700">
                  Paid (demo, no real money)
                </span>
              ) : (
                <span className="ml-1 rounded-full bg-leaf/10 px-2 py-0.5 text-xs font-bold text-leaf">Paid online ✓</span>
              )
            ) : (
              <span className="text-sm">(pay at counter)</span>
            )}
          </span>
          <span className="font-display text-xl font-bold">{formatPrice(order.total)}</span>
        </div>
      </div>

      {actionError && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {actionError}
        </p>
      )}

      <div className="mt-6 flex flex-wrap justify-between gap-3">
        <Link href="/orders" className="text-sm font-medium text-ink/60 hover:text-ink">
          ← All orders
        </Link>
        {(order.status === "pending" || awaitingPayment) && !paid && (
          <button
            onClick={() => rpc("cancel_order", { status: "cancelled" })}
            disabled={busy}
            className="text-sm font-medium text-red-600 hover:underline disabled:opacity-50"
          >
            {busy ? "Working…" : "Cancel order"}
          </button>
        )}
      </div>

      <PaymentOverlay
        step={payment.step}
        message={payment.message}
        amountLabel={formatPrice(order.total)}
        demo={payment.demo}
        mode={paymentMode}
        onRetry={payNow}
        onCounter={async () => {
          payment.reset();
          await rpc("switch_to_counter", { status: "pending", payment_method: "counter" });
        }}
        onClose={payment.reset}
      />
    </>
  );
}

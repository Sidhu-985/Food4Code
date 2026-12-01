"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { IconMinus, IconPlus, IconTrash } from "@tabler/icons-react";
import { useCart } from "@/components/cart/CartProvider";
import { DishImage, VegMark } from "@/components/menu/DishImage";
import { Button as StatefulButton } from "@/components/ui/stateful-button";
import { createClient, syncRealtimeAuth } from "@/lib/supabase/client";
import { usePayment } from "@/components/payments/usePayment";
import { PaymentOverlay } from "@/components/payments/PaymentOverlay";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";

export function CartView({ signedIn, paymentMode = "none" }) {
  const onlinePayments = paymentMode !== "none";
  const { items, restaurant, total, setQuantity, clear, loaded, sync, hasUnavailable } = useCart();
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [method, setMethod] = useState(onlinePayments ? "online" : "counter");
  const [placedOrderId, setPlacedOrderId] = useState(null);
  const [paidAmount, setPaidAmount] = useState("");
  const payment = usePayment(paymentMode);
  const router = useRouter();
  const idsKey = items.map((i) => i.id).sort((a, b) => a - b).join(",");

  // The bag lives in the browser, so re-check prices and availability against the live menu,
  // on open and whenever the kitchen edits a dish while the bag is open.
  useEffect(() => {
    if (!loaded || !idsKey) return;
    const supabase = createClient();
    const ids = idsKey.split(",").map(Number);
    const refresh = async () => {
      const { data } = await supabase
        .from("menu_items")
        .select("id, name, price, category, image_url, is_veg, available")
        .in("id", ids);
      if (data) sync(data);
    };
    refresh();
    let channel;
    let cancelled = false;
    syncRealtimeAuth(supabase).then(() => {
      if (cancelled) return;
      channel = supabase
        .channel("bag-menu")
        .on("postgres_changes", { event: "*", schema: "public", table: "menu_items" }, (p) => {
          const id = p.new?.id ?? p.old?.id;
          if (ids.includes(id)) refresh();
        })
        .subscribe();
    });
    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, [loaded, idsKey, sync]);

  function goToOrder(orderId = placedOrderId, flag = "placed") {
    router.push(`/orders/${orderId}?${flag}=1`);
    router.refresh();
  }

  async function retryPayment() {
    const result = await payment.pay(placedOrderId);
    if (result === "paid") setTimeout(() => goToOrder(placedOrderId, "paid"), 1600);
  }

  async function payAtCounter() {
    const { error: e } = await createClient().rpc("switch_to_counter", { p_order_id: placedOrderId });
    if (e) setError(e.message);
    goToOrder();
  }

  if (placedOrderId && !items.length) {
    // The bag was emptied because an online order was placed; keep the payment overlay on screen.
    return (
      <>
        <div className="mt-10 h-40 animate-pulse rounded-3xl bg-white" />
        <PaymentOverlay
          step={payment.step}
          message={payment.message}
          amountLabel={paidAmount}
          demo={payment.demo}
          mode={paymentMode}
          onRetry={retryPayment}
          onCounter={payAtCounter}
          onClose={() => goToOrder()}
        />
      </>
    );
  }

  if (!loaded) return <div className="mt-10 h-40 animate-pulse rounded-3xl bg-white" />;

  if (items.length === 0) {
    return (
      <div className="mt-10 rounded-3xl bg-white p-10 text-center ring-1 ring-ink/5">
        <p className="text-5xl">🛍️</p>
        <p className="mt-3 text-lg font-semibold">Your bag is empty</p>
        <p className="mt-1 text-ink/60">Find something tasty on the menu.</p>
        <Link
          href="/menu"
          className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream"
        >
          Browse the menu
        </Link>
      </div>
    );
  }

  async function placeOrder() {
    setError("");
    if (hasUnavailable) {
      setError("Some dishes in your bag just sold out. Remove them to place the order.");
      return false;
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setError("You're offline. Reconnect to place your order. Your bag is saved.");
      return false;
    }
    const dropped = "Your connection dropped before the order went through. Check My orders, then try again.";
    let orderId;
    try {
      const { data, error: rpcError } = await createClient().rpc("place_order", {
        p_items: items.map((i) => ({ id: i.id, quantity: i.quantity })),
        p_note: note,
        p_payment: method,
      });
      if (rpcError) {
        setError(/fetch|network/i.test(rpcError.message) ? dropped : rpcError.message);
        return false;
      }
      orderId = data;
    } catch {
      setError(dropped);
      return false;
    }

    if (method === "online") {
      setPlacedOrderId(orderId);
      setPaidAmount(formatPrice(total));
      clear();
      const result = await payment.pay(orderId);
      if (result === "paid") setTimeout(() => goToOrder(orderId, "paid"), 1600);
      return result === "paid";
    }

    // Let the success tick play, then go to the live tracking page.
    setTimeout(() => {
      clear();
      goToOrder(orderId);
    }, 700);
    return true;
  }

  return (
    <div className="mt-8 grid gap-6 md:grid-cols-[1fr_20rem]">
      <ul className="flex flex-col gap-3">
        {restaurant && (
          <li className="flex items-center gap-3 px-1 text-sm text-ink/60">
            <span
              className="grid h-8 w-8 place-items-center rounded-xl text-base"
              style={{ background: restaurant.accent || "#F2542D" }}
              aria-hidden
            >
              🍽️
            </span>
            <span>
              From{" "}
              <Link
                href={restaurant.slug === "coconut" ? "/menu" : `/restaurants/${restaurant.slug}`}
                className="font-semibold text-ink hover:underline"
              >
                {restaurant.name}
              </Link>
            </span>
          </li>
        )}
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.li
              key={item.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className={`flex items-center gap-4 rounded-3xl bg-white p-3 ring-1 ${item.unavailable ? "ring-red-200" : "ring-ink/5"}`}
            >
              <div className={`h-16 w-16 shrink-0 overflow-hidden rounded-2xl ${item.unavailable ? "opacity-40 grayscale" : ""}`}>
                <DishImage dish={item} emojiClassName="text-2xl" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 font-semibold">
                  <VegMark isVeg={item.is_veg} />
                  <span className="truncate">{item.name}</span>
                </p>
                {item.unavailable ? (
                  <p className="text-sm font-semibold text-red-600">Sold out, remove to continue</p>
                ) : (
                  <p className="text-sm text-ink/50">{formatPrice(item.price)} each</p>
                )}
              </div>
              {item.unavailable ? (
                <button
                  onClick={() => setQuantity(item.id, 0)}
                  className="flex items-center gap-1 rounded-full bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
                >
                  <IconTrash size={15} /> Remove
                </button>
              ) : (
              <div className="flex items-center gap-1 rounded-full bg-cream p-1">
                <button
                  onClick={() => setQuantity(item.id, item.quantity - 1)}
                  className="grid h-8 w-8 place-items-center rounded-full bg-white shadow-sm"
                  aria-label={`Remove one ${item.name}`}
                >
                  {item.quantity === 1 ? <IconTrash size={15} /> : <IconMinus size={15} />}
                </button>
                <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                <button
                  onClick={() => setQuantity(item.id, item.quantity + 1)}
                  className="grid h-8 w-8 place-items-center rounded-full bg-white shadow-sm"
                  aria-label={`Add one ${item.name}`}
                >
                  <IconPlus size={15} />
                </button>
              </div>
              )}
              <span className="hidden w-20 text-right font-semibold sm:block">
                {item.unavailable ? "–" : formatPrice(item.price * item.quantity)}
              </span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <aside className="h-fit rounded-3xl bg-white p-5 ring-1 ring-ink/5 md:sticky md:top-24">
        <label htmlFor="note" className="text-sm font-medium">
          Note for the kitchen
        </label>
        <textarea
          id="note"
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, 500))}
          rows={3}
          placeholder="Less spicy, no onion…"
          className="mt-2 w-full resize-none rounded-2xl bg-cream p-3 text-sm outline-none ring-coral/40 focus:ring-2"
        />
        <div className="mt-4 flex items-center justify-between border-t border-ink/5 pt-4">
          <span className="text-ink/60">Total</span>
          <span className="font-display text-2xl font-bold">{formatPrice(total)}</span>
        </div>

        <fieldset className="mt-4">
          <legend className="text-sm font-medium">How would you like to pay?</legend>
          <div className="mt-2 grid gap-2">
            {onlinePayments && (
              <PayOption
                checked={method === "online"}
                onChange={() => setMethod("online")}
                title={paymentMode === "demo" ? "Pay now (demo)" : "Pay now"}
                subtitle={
                  paymentMode === "demo"
                    ? "Simulated payment for showcasing. No real money moves."
                    : "UPI, cards, netbanking (Razorpay)"
                }
                badge={paymentMode === "demo" ? "Demo" : "Faster pickup"}
              />
            )}
            <PayOption
              checked={method === "counter"}
              onChange={() => setMethod("counter")}
              title="Pay at the counter"
              subtitle="Cash or UPI when you pick up"
            />
          </div>
        </fieldset>

        {error && (
          <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-4">
          {signedIn ? (
            <StatefulButton onClick={placeOrder} className="w-full bg-coral py-3 hover:ring-coral">
              {method === "online" ? `Pay ${formatPrice(total)}` : "Place order"}
            </StatefulButton>
          ) : (
            <Link
              href="/login?next=/cart"
              className="block rounded-full bg-ink py-3 text-center text-sm font-semibold text-cream"
            >
              Log in to place order
            </Link>
          )}
        </div>
      </aside>
    </div>
  );
}

function PayOption({ checked, onChange, title, subtitle, badge }) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-2xl p-3 ring-1 transition",
        checked ? "bg-coral/5 ring-2 ring-coral" : "ring-ink/10 hover:bg-cream"
      )}
    >
      <input type="radio" name="payment" checked={checked} onChange={onChange} className="h-4 w-4 accent-coral" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-sm font-semibold">
          {title}
          {badge && <span className="rounded-full bg-leaf/10 px-2 py-0.5 text-[10px] font-bold text-leaf">{badge}</span>}
        </span>
        <span className="block text-xs text-ink/50">{subtitle}</span>
      </span>
    </label>
  );
}

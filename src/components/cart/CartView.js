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
import { formatPrice } from "@/lib/format";

export function CartView({ signedIn }) {
  const { items, total, setQuantity, clear, loaded, sync, hasUnavailable } = useCart();
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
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
    const supabase = createClient();
    const { data: orderId, error: rpcError } = await supabase.rpc("place_order", {
      p_items: items.map((i) => ({ id: i.id, quantity: i.quantity })),
      p_note: note,
    });
    if (rpcError) {
      setError(rpcError.message);
      return false;
    }
    // Let the success tick play, then go to the live tracking page.
    setTimeout(() => {
      clear();
      router.push(`/orders/${orderId}?placed=1`);
      router.refresh();
    }, 700);
    return true;
  }

  return (
    <div className="mt-8 grid gap-6 md:grid-cols-[1fr_18rem]">
      <ul className="flex flex-col gap-3">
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
        <p className="mt-1 text-xs text-ink/50">Pay at the counter when you pick up.</p>

        {error && (
          <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-4">
          {signedIn ? (
            <StatefulButton onClick={placeOrder} className="w-full bg-coral py-3 hover:ring-coral">
              Place order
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

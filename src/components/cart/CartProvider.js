"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const CartContext = createContext(null);
const STORAGE_KEY = "coconut-cart-v2";
const OLD_STORAGE_KEY = "coconut-cart-v1";

// A bag holds dishes from ONE restaurant (like most delivery apps): the kitchen that
// receives the order is the one that cooks everything in it.
export function CartProvider({ children }) {
  // items: { [id]: { id, restaurant_id, name, price, quantity, image_url, is_veg, category, unavailable? } }
  const [items, setItems] = useState({});
  const [restaurant, setRestaurant] = useState(null); // { id, name, slug, accent }
  const [loaded, setLoaded] = useState(false);
  const [pendingSwitch, setPendingSwitch] = useState(null); // { dish, amount }

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved && typeof saved === "object") {
        setItems(saved.items || {});
        setRestaurant(saved.restaurant || null);
      } else {
        // Bags saved before restaurants existed were all from the canteen.
        const old = JSON.parse(localStorage.getItem(OLD_STORAGE_KEY) || "null");
        if (old && typeof old === "object") setItems(old);
        localStorage.removeItem(OLD_STORAGE_KEY);
      }
    } catch {
      // Storage unavailable or corrupt: start with an empty bag.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, restaurant }));
    } catch {
      // Ignore quota / private-mode errors.
    }
  }, [items, restaurant, loaded]);

  const put = useCallback((dish, amount, replace) => {
    setItems((prev) => {
      const base = replace ? {} : prev;
      const current = base[dish.id]?.quantity ?? 0;
      return {
        ...base,
        [dish.id]: {
          id: dish.id,
          restaurant_id: dish.restaurant_id ?? dish.restaurant?.id ?? null,
          name: dish.name,
          price: Number(dish.price),
          image_url: dish.image_url ?? null,
          is_veg: dish.is_veg,
          category: dish.category,
          quantity: Math.min(50, current + amount),
        },
      };
    });
    if (dish.restaurant) setRestaurant(dish.restaurant);
  }, []);

  const add = useCallback(
    (dish, amount = 1) => {
      const dishRestaurant = dish.restaurant_id ?? dish.restaurant?.id;
      // Older bags may have dishes without a restaurant; treat those as "different" to be safe.
      const other =
        dishRestaurant != null && Object.values(items).some((i) => i.restaurant_id !== dishRestaurant);
      if (other) {
        setPendingSwitch({ dish, amount });
        return;
      }
      put(dish, amount, false);
    },
    [items, put]
  );

  const setQuantity = useCallback((id, quantity) => {
    setItems((prev) => {
      if (!prev[id]) return prev;
      if (quantity <= 0) {
        const { [id]: _removed, ...rest } = prev;
        return rest;
      }
      return { ...prev, [id]: { ...prev[id], quantity: Math.min(50, quantity) } };
    });
  }, []);

  const clear = useCallback(() => {
    setItems({});
    setRestaurant(null);
  }, []);

  // Apply the latest menu rows: new prices/names, and flag dishes that are gone or sold out.
  const sync = useCallback((rows) => {
    const byId = new Map(rows.map((r) => [r.id, r]));
    setItems((prev) => {
      const next = {};
      for (const [id, item] of Object.entries(prev)) {
        const row = byId.get(Number(id));
        next[id] =
          row && row.available
            ? {
                ...item,
                restaurant_id: row.restaurant_id ?? item.restaurant_id,
                name: row.name,
                price: Number(row.price),
                image_url: row.image_url,
                is_veg: row.is_veg,
                category: row.category,
                unavailable: false,
              }
            : { ...item, unavailable: true };
      }
      return next;
    });
  }, []);

  const value = useMemo(() => {
    const list = Object.values(items);
    const orderable = list.filter((i) => !i.unavailable);
    return {
      items: list,
      restaurant: list.length ? restaurant : null,
      setRestaurant,
      count: list.reduce((n, i) => n + i.quantity, 0),
      total: orderable.reduce((n, i) => n + i.quantity * i.price, 0),
      hasUnavailable: orderable.length !== list.length,
      sync,
      quantityOf: (id) => items[id]?.quantity ?? 0,
      add,
      setQuantity,
      clear,
      loaded,
    };
  }, [items, restaurant, add, setQuantity, clear, sync, loaded]);

  return (
    <CartContext.Provider value={value}>
      {children}
      <SwitchRestaurantDialog
        pending={pendingSwitch}
        current={restaurant}
        onCancel={() => setPendingSwitch(null)}
        onConfirm={() => {
          put(pendingSwitch.dish, pendingSwitch.amount, true);
          setPendingSwitch(null);
        }}
      />
    </CartContext.Provider>
  );
}

function SwitchRestaurantDialog({ pending, current, onCancel, onConfirm }) {
  useEffect(() => {
    if (!pending) return;
    const onKey = (e) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pending, onCancel]);

  return (
    <AnimatePresence>
      {pending && (
        <motion.div
          className="fixed inset-0 z-[60] grid place-items-center bg-ink/40 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onCancel}
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="switch-title"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
            className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-4xl">🛍️</p>
            <h2 id="switch-title" className="mt-2 font-display text-xl font-bold">
              Start a new bag?
            </h2>
            <p className="mt-2 text-sm text-ink/60">
              Your bag has dishes from <strong>{current?.name ?? "another restaurant"}</strong>. A bag can only hold
              food from one place, so adding <strong>{pending.dish.name}</strong> from{" "}
              <strong>{pending.dish.restaurant?.name ?? "this restaurant"}</strong> will empty it.
            </p>
            <div className="mt-6 flex gap-2">
              <button
                onClick={onCancel}
                className="flex-1 rounded-full py-3 text-sm font-semibold ring-1 ring-ink/10 hover:bg-cream"
              >
                Keep my bag
              </button>
              <button
                onClick={onConfirm}
                className="flex-1 rounded-full bg-coral py-3 text-sm font-semibold text-white hover:bg-coral/90"
              >
                Start new bag
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}

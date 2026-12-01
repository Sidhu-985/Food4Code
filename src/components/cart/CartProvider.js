"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "coconut-cart-v1";

export function CartProvider({ children }) {
  // items: { [id]: { id, name, price, quantity, image_url, is_veg } }
  const [items, setItems] = useState({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (saved && typeof saved === "object") setItems(saved);
    } catch {
      // Storage unavailable or corrupt: start with an empty cart.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota / private-mode errors.
    }
  }, [items, loaded]);

  const add = useCallback((dish, amount = 1) => {
    setItems((prev) => {
      const current = prev[dish.id]?.quantity ?? 0;
      const quantity = Math.min(50, current + amount);
      return {
        ...prev,
        [dish.id]: {
          id: dish.id,
          name: dish.name,
          price: Number(dish.price),
          image_url: dish.image_url ?? null,
          is_veg: dish.is_veg,
          category: dish.category,
          quantity,
        },
      };
    });
  }, []);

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

  const clear = useCallback(() => setItems({}), []);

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
  }, [items, add, setQuantity, clear, sync, loaded]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}

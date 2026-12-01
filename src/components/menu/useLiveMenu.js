"use client";

import { useEffect, useRef, useState } from "react";
import { createClient, syncRealtimeAuth } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/format";

const FIELDS = ["id", "restaurant_id", "name", "description", "price", "category", "image_url", "image_credit", "image_credit_url", "is_veg"];
const pick = (row) => Object.fromEntries(FIELDS.map((k) => [k, row[k]]));

// Keeps the visible menu in step with the kitchen: dishes that sell out disappear,
// new or returning dishes appear, and price edits show up, without a page refresh.
export function useLiveMenu(initialDishes, restaurantId) {
  const [dishes, setDishes] = useState(initialDishes);
  const [notice, setNotice] = useState(null);
  const dishesRef = useRef(dishes);
  dishesRef.current = dishes;

  useEffect(() => setDishes(initialDishes), [initialDishes]);

  useEffect(() => {
    const supabase = createClient();
    let channel;
    let cancelled = false;
    let timer;

    const announce = (text, tone = "info") => {
      clearTimeout(timer);
      setNotice({ id: Date.now(), text, tone });
      timer = setTimeout(() => setNotice(null), 5000);
    };

    const onChange = ({ eventType, new: row, old }) => {
      const current = dishesRef.current;
      if (eventType === "DELETE") {
        setDishes(current.filter((d) => d.id !== old.id));
        return;
      }
      const before = current.find((d) => d.id === row.id);
      if (!row.available) {
        if (before) {
          setDishes(current.filter((d) => d.id !== row.id));
          announce(`${row.name} just sold out`, "warn");
        }
        return;
      }
      const next = pick(row);
      if (!before) {
        setDishes([...current, next].sort((a, b) => a.id - b.id));
        announce(eventType === "INSERT" ? `New on the menu: ${row.name}` : `${row.name} is back on the menu`, "good");
        return;
      }
      setDishes(current.map((d) => (d.id === row.id ? next : d)));
      if (Number(before.price) !== Number(row.price)) {
        announce(`${row.name} is now ${formatPrice(row.price)}`);
      }
    };

    syncRealtimeAuth(supabase).then(() => {
      if (cancelled) return;
      channel = supabase
        .channel(`live-menu-${restaurantId}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "menu_items", filter: `restaurant_id=eq.${restaurantId}` },
          onChange
        )
        .subscribe();
    });

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (channel) supabase.removeChannel(channel);
    };
  }, [restaurantId]);

  return { dishes, notice };
}

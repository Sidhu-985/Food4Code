import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DISH_FIELDS, listRestaurants } from "@/lib/restaurants";
import { SampleMenuView } from "@/components/nearby/SampleMenuView";

export const metadata = { title: "Sample menu" };

export default async function NearbyPlacePage({ params }) {
  const { type, id } = await params;
  if (!["node", "way", "relation"].includes(type) || !/^\d+$/.test(id)) notFound();

  let partners = [];
  let orderable = [];
  try {
    const supabase = await createClient();
    const [list, { data }] = await Promise.all([
      listRestaurants(supabase),
      // Real, orderable Coconut dishes. Sample dishes are matched to these by photo,
      // so "add to bag" always orders from a kitchen that will actually cook it.
      supabase
        .from("menu_items")
        .select(`${DISH_FIELDS}, restaurants!inner(id, name, slug, accent, emoji, accepts_orders)`)
        .eq("available", true)
        .eq("restaurants.accepts_orders", true)
        .not("image_url", "is", null),
    ]);
    partners = list.filter((r) => r.accepts_orders);
    orderable = data ?? [];
  } catch {
    // The page still shows the sample menu; ordering suggestions just won't appear.
  }

  return <SampleMenuView type={type} id={id} partners={partners} orderable={orderable} />;
}

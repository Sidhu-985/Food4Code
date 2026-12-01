import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { listRestaurants } from "@/lib/restaurants";
import { SampleMenuView } from "@/components/nearby/SampleMenuView";

export const metadata = { title: "Sample menu" };

export default async function NearbyPlacePage({ params }) {
  const { type, id } = await params;
  if (!["node", "way", "relation"].includes(type) || !/^\d+$/.test(id)) notFound();

  let partners = [];
  try {
    partners = (await listRestaurants(await createClient())).filter((r) => r.accepts_orders);
  } catch {
    // The suggestions section just won't show.
  }

  return <SampleMenuView type={type} id={id} partners={partners} />;
}

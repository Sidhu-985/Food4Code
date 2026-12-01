import { createClient } from "@/lib/supabase/server";
import { MenuBrowser } from "@/components/menu/MenuBrowser";

export const metadata = { title: "Menu" };
export const dynamic = "force-dynamic";

const CATEGORY_ORDER = ["Breakfast", "Meals", "Snacks", "Drinks", "Desserts"];

export default async function MenuPage() {
  const supabase = await createClient();
  const { data: dishes, error } = await supabase
    .from("menu_items")
    .select("id, name, description, price, category, image_url, is_veg")
    .eq("available", true)
    .order("id");

  const categories = [...new Set((dishes ?? []).map((d) => d.category))].sort(
    (a, b) => (CATEGORY_ORDER.indexOf(a) + 1 || 99) - (CATEGORY_ORDER.indexOf(b) + 1 || 99)
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-center font-display text-4xl font-bold tracking-tight md:text-5xl">
        What are you craving?
      </h1>
      <p className="mt-2 text-center text-ink/60">Tap a dish for details, then add it to your bag.</p>
      {error ? (
        <p className="mt-10 rounded-2xl bg-red-50 p-4 text-center text-red-700">
          Couldn&apos;t load the menu right now. Please refresh in a moment.
        </p>
      ) : (
        <MenuBrowser dishes={dishes ?? []} categories={categories} />
      )}
    </div>
  );
}

import { createClient } from "@/lib/supabase/server";
import { MenuBrowser } from "@/components/menu/MenuBrowser";
import { MenuHeader } from "@/components/menu/MenuHeader";
import { CATEGORY_ORDER } from "@/lib/categories";

export const metadata = { title: "Menu" };
export const dynamic = "force-dynamic";

export default async function MenuPage({ searchParams }) {
  const { category } = await searchParams;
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
    <>
      <MenuHeader />
      <div className="mx-auto max-w-6xl px-4 pb-16">
        {error ? (
          <p className="mt-10 rounded-2xl bg-red-50 p-4 text-center text-red-700">
            Couldn&apos;t load the menu right now. Please refresh in a moment.
          </p>
        ) : (
          <MenuBrowser
            dishes={dishes ?? []}
            categories={categories}
            initialCategory={categories.includes(category) ? category : "All"}
          />
        )}
      </div>
    </>
  );
}

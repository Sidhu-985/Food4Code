import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { MenuBrowser } from "@/components/menu/MenuBrowser";
import { MenuHeader } from "@/components/menu/MenuHeader";
import { getMenu, getRestaurant } from "@/lib/restaurants";

export const metadata = { title: "Menu" };
export const dynamic = "force-dynamic";

// The campus canteen's own menu. Partner restaurants live under /restaurants/[slug].
export default async function MenuPage({ searchParams }) {
  const { category } = await searchParams;
  const supabase = await createClient();
  const restaurant = await getRestaurant(supabase, "coconut");
  if (!restaurant) notFound();

  let dishes = [];
  let failed = false;
  try {
    dishes = await getMenu(supabase, restaurant.id);
  } catch {
    failed = true;
  }

  return (
    <>
      <MenuHeader />
      <div className="mx-auto max-w-6xl px-4 pb-16">
        {failed ? (
          <p className="mt-10 rounded-2xl bg-red-50 p-4 text-center text-red-700">
            Couldn&apos;t load the menu right now. Please refresh in a moment.
          </p>
        ) : (
          <MenuBrowser
            dishes={dishes}
            restaurant={restaurant}
            initialCategory={dishes.some((d) => d.category === category) ? category : "All"}
          />
        )}
      </div>
    </>
  );
}

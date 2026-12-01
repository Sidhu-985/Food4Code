import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getMenu, getRestaurant } from "@/lib/restaurants";
import { MenuBrowser } from "@/components/menu/MenuBrowser";
import { DishImage } from "@/components/menu/DishImage";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const supabase = await createClient();
  const r = await getRestaurant(supabase, slug);
  return { title: r?.name ?? "Restaurant", description: r?.tagline };
}

export default async function RestaurantPage({ params, searchParams }) {
  const { slug } = await params;
  const { category } = await searchParams;
  if (slug === "coconut") redirect("/menu");

  const supabase = await createClient();
  const restaurant = await getRestaurant(supabase, slug);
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
      <section className="px-4 pt-4">
        <div className="relative mx-auto h-56 max-w-6xl overflow-hidden rounded-[2rem] md:h-72">
          <DishImage dish={{ name: restaurant.name, image_url: restaurant.cover_url, category: "Meals" }} />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-end gap-4 p-6 md:p-8">
            <span
              className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-3xl shadow-xl ring-4 ring-white/80"
              style={{ background: restaurant.accent }}
              aria-hidden
            >
              {restaurant.emoji}
            </span>
            <div className="min-w-0 text-white">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/80">{restaurant.cuisine}</p>
              <h1 className="font-display text-3xl font-bold leading-tight md:text-5xl">{restaurant.name}</h1>
              <p className="mt-1 line-clamp-2 max-w-xl text-sm text-white/85">{restaurant.tagline}</p>
            </div>
          </div>
          <Link
            href="/restaurants"
            className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-ink backdrop-blur hover:bg-white"
          >
            ← All restaurants
          </Link>
        </div>
        {restaurant.is_demo && (
          <p className="mx-auto mt-3 max-w-6xl rounded-2xl bg-mango/15 px-4 py-2.5 text-center text-xs text-amber-900">
            <strong>Demo partner restaurant.</strong> {restaurant.name} is a made-up restaurant for demonstrating
            Coconut. Orders and test payments work, but no real kitchen receives them.
          </p>
        )}
      </section>

      <div className="mx-auto max-w-6xl px-4 pb-16 pt-6">
        {failed ? (
          <p className="mt-10 rounded-2xl bg-red-50 p-4 text-center text-red-700">
            Couldn&apos;t load the menu right now. Please refresh in a moment.
          </p>
        ) : dishes.length === 0 ? (
          <p className="mt-10 rounded-2xl bg-white p-8 text-center text-ink/60 ring-1 ring-ink/5">
            Nothing on the menu right now. Check back soon.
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

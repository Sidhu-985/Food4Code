import { createClient } from "@/lib/supabase/server";
import { listRestaurants } from "@/lib/restaurants";
import { RestaurantGrid } from "@/components/restaurants/RestaurantGrid";
import { HeroHighlight, Highlight } from "@/components/ui/hero-highlight";

export const metadata = { title: "Restaurants" };
export const dynamic = "force-dynamic";

export default async function RestaurantsPage() {
  const supabase = await createClient();
  let restaurants = [];
  try {
    restaurants = await listRestaurants(supabase);
  } catch {
    // Shown as an empty state below.
  }

  return (
    <>
      <HeroHighlight containerClassName="h-auto py-12 md:py-14" className="px-4 text-center">
        <h1 className="font-display text-4xl font-bold leading-tight tracking-tight md:text-6xl">
          Order from <Highlight className="whitespace-nowrap">any kitchen</Highlight>
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-ink/60">
          The campus canteen plus partner restaurants on Coconut. Order ahead, pay online or at the counter, and
          track it live.
        </p>
      </HeroHighlight>
      <div className="mx-auto max-w-6xl px-4 pb-16">
        {restaurants.length ? (
          <RestaurantGrid restaurants={restaurants} />
        ) : (
          <p className="rounded-2xl bg-white p-8 text-center text-ink/60 ring-1 ring-ink/5">
            Couldn&apos;t load restaurants right now. Please refresh in a moment.
          </p>
        )}
      </div>
    </>
  );
}

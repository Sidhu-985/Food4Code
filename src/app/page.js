import Link from "next/link";
import { getSession } from "@/lib/supabase/server";
import { Hero } from "@/components/home/Hero";
import { DishMarquee } from "@/components/home/DishMarquee";
import { CategoryBento } from "@/components/home/CategoryBento";
import { CATEGORY_ORDER } from "@/lib/categories";
import { listRestaurants } from "@/lib/restaurants";
import { RestaurantGrid } from "@/components/restaurants/RestaurantGrid";

export const dynamic = "force-dynamic";

const steps = [
  {
    n: "1",
    title: "Pick your food",
    text: "Search for a craving or browse breakfast, meals, snacks, drinks and desserts.",
    color: "from-amber-400 to-orange-500",
  },
  {
    n: "2",
    title: "Order ahead",
    text: "Add dishes to your bag and place the order in a tap. Pay at the counter.",
    color: "from-coral to-rose-600",
  },
  {
    n: "3",
    title: "Track it live",
    text: "Watch it go from placed to preparing to ready, the moment the kitchen moves it.",
    color: "from-lagoon to-emerald-600",
  },
];

export default async function Home() {
  let dishes = [];
  let restaurants = [];
  let activeOrder = null;
  let session = { user: null, profile: null };

  try {
    session = await getSession();
    const { supabase, user } = session;
    const [{ data: menu }, list, active] = await Promise.all([
      supabase
        .from("menu_items")
        .select("id, name, description, price, category, image_url, is_veg, restaurants!inner(slug)")
        .eq("available", true)
        .eq("restaurants.slug", "coconut")
        .order("id"),
      listRestaurants(supabase),
      user
        ? supabase
            .from("orders")
            .select("id, status")
            .eq("user_id", user.id)
            .in("status", ["awaiting_payment", "pending", "preparing", "ready"])
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ]);
    dishes = menu ?? [];
    restaurants = list.filter((r) => r.slug !== "coconut");
    activeOrder = active.data;
  } catch {
    // Database not configured yet: the page still renders.
  }

  const { user, profile } = session;
  const categories = CATEGORY_ORDER.filter((c) => dishes.some((d) => d.category === c));

  return (
    <>
      <Hero
        user={user ? { name: profile?.full_name || "", isAdmin: profile?.role === "admin" } : null}
        activeOrder={activeOrder}
      />

      {dishes.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-16">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
              On the menu <span className="text-coral">today</span>
            </h2>
            <Link href="/menu" className="shrink-0 text-sm font-semibold text-coral hover:underline">
              See everything →
            </Link>
          </div>
          <DishMarquee dishes={dishes.slice(0, 12)} />
        </section>
      )}

      {restaurants.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-16">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
              More kitchens on <span className="text-berry">Coconut</span>
            </h2>
            <Link href="/restaurants" className="shrink-0 text-sm font-semibold text-coral hover:underline">
              All restaurants →
            </Link>
          </div>
          <RestaurantGrid restaurants={restaurants.slice(0, 3)} compact />
        </section>
      )}

      {categories.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-16">
          <h2 className="mb-6 font-display text-3xl font-bold tracking-tight md:text-4xl">
            Explore by <span className="text-lagoon">category</span>
          </h2>
          <CategoryBento categories={categories} />
        </section>
      )}

      {!user && (
        <section className="mx-auto max-w-6xl px-4 pt-16">
          <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
            How it <span className="text-berry">works</span>
          </h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {steps.map((s) => (
              <li
                key={s.n}
                className="group relative overflow-hidden rounded-3xl bg-white p-6 ring-1 ring-ink/5 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/5"
              >
                <span
                  className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${s.color} font-display text-xl font-bold text-white shadow-lg`}
                >
                  {s.n}
                </span>
                <h3 className="mt-4 font-display text-xl font-bold">{s.title}</h3>
                <p className="mt-1 text-ink/60">{s.text}</p>
                <span
                  className={`absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r ${s.color} opacity-0 transition group-hover:opacity-100`}
                />
              </li>
            ))}
          </ol>
        </section>
      )}

      <footer className="mt-20 bg-ink text-cream">
        <div className="h-1.5 bg-gradient-to-r from-mango via-coral to-berry" />
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-xl font-bold">🥥 Coconut</p>
            <p className="text-sm text-cream/60">Built by team Food4Code for Hacksagon.</p>
          </div>
          <div className="flex gap-5 text-sm text-cream/70">
            <Link href="/menu" className="hover:text-mango">Menu</Link>
            <Link href={user ? "/orders" : "/signup"} className="hover:text-mango">
              {user ? "My orders" : "Sign up"}
            </Link>
            <Link href="/credits" className="hover:text-mango">Photo credits</Link>
            <span>Pay at the counter on pickup</span>
          </div>
        </div>
      </footer>
    </>
  );
}

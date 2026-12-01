import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Hero } from "@/components/home/Hero";
import { DishMarquee } from "@/components/home/DishMarquee";
import { HoverEffect } from "@/components/ui/card-hover-effect";

const steps = [
  {
    title: "1 · Pick your food",
    description: "Browse today's menu, search for a craving and filter by breakfast, meals, snacks or drinks.",
    link: "/menu",
  },
  {
    title: "2 · Order ahead",
    description: "Add dishes to your bag and place the order in a tap. Prices are checked on the server, always.",
    link: "/cart",
  },
  {
    title: "3 · Track it live",
    description: "Watch your order go from placed to preparing to ready, updated the moment the kitchen moves it.",
    link: "/orders",
  },
];

export default async function Home() {
  let dishes = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("menu_items")
      .select("id, name, description, price, category, image_url, is_veg")
      .eq("available", true)
      .order("id")
      .limit(12);
    dishes = data ?? [];
  } catch {
    // Database not configured yet: the page still renders without the marquee.
  }

  return (
    <>
      <Hero />

      {dishes.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-16">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">On the menu today</h2>
            <Link href="/menu" className="shrink-0 text-sm font-medium text-coral hover:underline">
              See everything →
            </Link>
          </div>
          <DishMarquee dishes={dishes} />
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">How it works</h2>
        <HoverEffect items={steps} className="py-6" />
      </section>

      <footer className="border-t border-ink/5">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-ink/50 sm:flex-row sm:justify-between">
          <span>🥥 Coconut · built by team Food4Code for Hacksagon</span>
          <span>Pay at the counter when you pick up.</span>
        </div>
      </footer>
    </>
  );
}

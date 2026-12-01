import { createClient } from "@/lib/supabase/server";
import { DishImage } from "@/components/menu/DishImage";

export const metadata = { title: "Photo credits" };
export const dynamic = "force-dynamic";

export default async function CreditsPage() {
  const supabase = await createClient();
  const { data: dishes } = await supabase
    .from("menu_items")
    .select("id, name, category, image_url, image_credit, image_credit_url")
    .not("image_credit", "is", null)
    .order("name");

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl font-bold tracking-tight">Photo credits</h1>
      <p className="mt-2 text-ink/60">
        Menu photos are from Wikimedia Commons and used under their Creative Commons licences (or the public domain).
        Thank you to the photographers.
      </p>
      <ul className="mt-8 divide-y divide-ink/5 rounded-3xl bg-white px-5 ring-1 ring-ink/5">
        {(dishes ?? []).map((d) => (
          <li key={d.id} className="flex items-center gap-4 py-3">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl">
              <DishImage dish={d} emojiClassName="text-xl" />
            </div>
            <div className="min-w-0 text-sm">
              <p className="font-semibold">{d.name}</p>
              <a
                href={d.image_credit_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink/60 hover:text-coral hover:underline"
              >
                {d.image_credit}
              </a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

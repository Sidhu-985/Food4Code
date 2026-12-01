import { createClient } from "@/lib/supabase/server";
import { MenuManager } from "@/components/admin/MenuManager";

export const metadata = { title: "Edit menu" };

export default async function AdminMenuPage() {
  const supabase = await createClient();
  const [{ data: items, error }, { data: restaurants }] = await Promise.all([
    supabase
      .from("menu_items")
      .select(
        "id, restaurant_id, name, description, price, category, image_url, image_credit, image_credit_url, is_veg, available"
      )
      .order("category")
      .order("name"),
    supabase.from("restaurants").select("id, slug, name, emoji").order("sort"),
  ]);

  return <MenuManager initialItems={items ?? []} restaurants={restaurants ?? []} loadError={error?.message} />;
}

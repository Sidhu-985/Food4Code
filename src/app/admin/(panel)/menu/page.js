import { createClient } from "@/lib/supabase/server";
import { MenuManager } from "@/components/admin/MenuManager";

export const metadata = { title: "Edit menu" };

export default async function AdminMenuPage() {
  const supabase = await createClient();
  const { data: items, error } = await supabase
    .from("menu_items")
    .select("id, name, description, price, category, image_url, image_credit, image_credit_url, is_veg, available")
    .order("category")
    .order("name");

  return <MenuManager initialItems={items ?? []} loadError={error?.message} />;
}

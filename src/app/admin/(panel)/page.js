import { createClient } from "@/lib/supabase/server";
import { KitchenBoard } from "@/components/admin/KitchenBoard";
import { ORDER_SELECT } from "@/lib/format";

export const metadata = { title: "Kitchen" };

export default async function KitchenPage() {
  const supabase = await createClient();
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { data: orders, error } = await supabase
    .from("orders")
    .select(ORDER_SELECT)
    .or(`status.in.(pending,preparing,ready),created_at.gte.${since}`)
    .order("created_at", { ascending: true })
    .limit(200);

  return <KitchenBoard initialOrders={orders ?? []} loadError={error?.message} />;
}

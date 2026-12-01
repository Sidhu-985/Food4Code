import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/supabase/server";
import { formatPrice, formatTime } from "@/lib/format";
import { StatusBadge } from "@/components/orders/StatusBadge";

export const metadata = { title: "My orders" };
export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const { supabase, user } = await getSession();
  if (!user) redirect("/login?next=/orders");

  const { data: orders } = await supabase
    .from("orders")
    .select("id, status, total, created_at, payment_status, order_items(name, quantity), restaurants(name, emoji)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-4xl font-bold tracking-tight">My orders</h1>
      {!orders?.length ? (
        <div className="mt-10 rounded-3xl bg-white p-10 text-center ring-1 ring-ink/5">
          <p className="text-5xl">🧾</p>
          <p className="mt-3 font-semibold">No orders yet</p>
          <Link href="/menu" className="mt-4 inline-block text-sm font-semibold text-coral hover:underline">
            Order something →
          </Link>
        </div>
      ) : (
        <ul className="mt-8 flex flex-col gap-3">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/orders/${o.id}`}
                className="flex items-center justify-between gap-4 rounded-3xl bg-white p-5 ring-1 ring-ink/5 transition hover:shadow-lg hover:shadow-ink/5"
              >
                <div className="min-w-0">
                  <p className="font-semibold">
                    {o.restaurants?.emoji} {o.restaurants?.name ?? "Order"} · #{o.id}{" "}
                    <span className="font-normal text-ink/50">· {formatTime(o.created_at)}</span>
                  </p>
                  <p className="mt-1 truncate text-sm text-ink/60">
                    {o.order_items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <StatusBadge status={o.status} />
                  <span className="font-semibold">{formatPrice(o.total)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

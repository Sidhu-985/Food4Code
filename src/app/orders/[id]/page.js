import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/supabase/server";
import { paymentMode } from "@/lib/razorpay";
import { OrderTracker } from "@/components/orders/OrderTracker";

export const metadata = { title: "Order status" };
export const dynamic = "force-dynamic";

export default async function OrderPage({ params, searchParams }) {
  const { id } = await params;
  const { placed, paid } = await searchParams;
  if (!/^\d+$/.test(id)) notFound();

  const { supabase, user } = await getSession();
  if (!user) redirect(`/login?next=/orders/${id}`);

  // RLS only returns the order if it belongs to this user (or they're an admin).
  const { data: order } = await supabase
    .from("orders")
    .select(
      "id, status, total, note, created_at, payment_method, payment_status, payment_provider, order_items(id, name, price, quantity), restaurants(name, emoji, accent)"
    )
    .eq("id", id)
    .maybeSingle();
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <OrderTracker
        initialOrder={order}
        justPlaced={placed === "1"}
        justPaid={paid === "1"}
        paymentMode={paymentMode()}
      />
    </div>
  );
}

import { NextResponse } from "next/server";
import { createAdminClient, getSession } from "@/lib/supabase/server";
import { createRazorpayOrder, razorpayEnabled } from "@/lib/razorpay";

// Creates (or reuses) the Razorpay order for one of the signed-in user's Coconut orders.
// The amount always comes from our database, never from the browser.
export async function POST(request) {
  if (!razorpayEnabled()) {
    return NextResponse.json({ error: "Online payments aren't set up on this server." }, { status: 503 });
  }
  const { user, profile } = await getSession();
  if (!user) return NextResponse.json({ error: "Please log in again." }, { status: 401 });

  const { orderId } = await request.json().catch(() => ({}));
  if (!Number.isInteger(orderId)) return NextResponse.json({ error: "Bad request" }, { status: 400 });

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id, user_id, total, status, payment_status, razorpay_order_id, restaurants(name)")
    .eq("id", orderId)
    .maybeSingle();

  if (!order || order.user_id !== user.id) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  if (order.payment_status === "paid") {
    return NextResponse.json({ error: "This order is already paid." }, { status: 409 });
  }
  if (order.status !== "awaiting_payment") {
    return NextResponse.json({ error: "This order isn't waiting for payment." }, { status: 409 });
  }

  let razorpayOrderId = order.razorpay_order_id;
  const amountPaise = Math.round(Number(order.total) * 100);
  if (!razorpayOrderId) {
    try {
      const rp = await createRazorpayOrder({
        amountPaise,
        receipt: `coconut_${order.id}`,
        notes: { coconut_order_id: String(order.id) },
      });
      razorpayOrderId = rp.id;
    } catch (e) {
      return NextResponse.json({ error: `Couldn't start the payment: ${e.message}` }, { status: 502 });
    }
    const { error } = await admin
      .from("orders")
      .update({ razorpay_order_id: razorpayOrderId })
      .eq("id", order.id)
      .is("razorpay_order_id", null);
    if (error) return NextResponse.json({ error: "Couldn't save the payment. Try again." }, { status: 500 });
  }

  return NextResponse.json({
    keyId: process.env.RAZORPAY_KEY_ID,
    razorpayOrderId,
    amount: amountPaise,
    currency: "INR",
    description: `Order #${order.id} · ${order.restaurants?.name ?? "Coconut"}`,
    prefill: { name: profile?.full_name || "", email: user.email || "" },
  });
}

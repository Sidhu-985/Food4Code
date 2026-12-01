import { NextResponse } from "next/server";
import { createAdminClient, getSession } from "@/lib/supabase/server";
import { markOrderPaid, razorpayEnabled, verifyCheckoutSignature } from "@/lib/razorpay";

// Called by the browser after Razorpay Checkout succeeds. Trusts nothing until the
// signature (made with our secret key) checks out.
export async function POST(request) {
  if (!razorpayEnabled()) {
    return NextResponse.json({ error: "Online payments aren't set up on this server." }, { status: 503 });
  }
  const { user } = await getSession();
  if (!user) return NextResponse.json({ error: "Please log in again." }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const orderId = body.orderId;
  const razorpayOrderId = String(body.razorpay_order_id || "");
  const razorpayPaymentId = String(body.razorpay_payment_id || "");
  const signature = String(body.razorpay_signature || "");
  if (!Number.isInteger(orderId) || !razorpayOrderId || !razorpayPaymentId || !signature) {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id, user_id, razorpay_order_id, payment_status")
    .eq("id", orderId)
    .maybeSingle();
  if (!order || order.user_id !== user.id || order.razorpay_order_id !== razorpayOrderId) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  if (order.payment_status === "paid") return NextResponse.json({ ok: true, alreadyPaid: true });

  if (!verifyCheckoutSignature({ razorpayOrderId, razorpayPaymentId, signature })) {
    return NextResponse.json({ error: "We couldn't verify this payment." }, { status: 400 });
  }

  try {
    await markOrderPaid(admin, { orderId, razorpayOrderId, razorpayPaymentId });
  } catch {
    return NextResponse.json({ error: "Payment received, but we couldn't update the order. Contact the counter." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

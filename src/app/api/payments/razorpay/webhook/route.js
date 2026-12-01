import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { markOrderPaid, verifyWebhookSignature } from "@/lib/razorpay";

// Razorpay -> server webhook (Dashboard → Webhooks → event "payment.captured").
// A safety net for when the customer pays but closes the tab before /verify runs.
export async function POST(request) {
  const raw = await request.text();
  if (!verifyWebhookSignature(raw, request.headers.get("x-razorpay-signature"))) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }

  let event;
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }

  if (event.event === "payment.captured" || event.event === "order.paid") {
    const payment = event.payload?.payment?.entity;
    const razorpayOrderId = payment?.order_id;
    if (razorpayOrderId && payment?.id) {
      const admin = createAdminClient();
      const { data: order } = await admin
        .from("orders")
        .select("id, total")
        .eq("razorpay_order_id", razorpayOrderId)
        .maybeSingle();
      // Only accept the full amount for the order we created.
      if (order && Math.round(Number(order.total) * 100) === payment.amount) {
        await markOrderPaid(admin, { orderId: order.id, razorpayOrderId, razorpayPaymentId: payment.id });
      }
    }
  }
  return NextResponse.json({ ok: true });
}

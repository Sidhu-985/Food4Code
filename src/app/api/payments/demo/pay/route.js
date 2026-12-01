import { NextResponse } from "next/server";
import { createAdminClient, getSession } from "@/lib/supabase/server";
import { paymentMode } from "@/lib/razorpay";

// Demo mode only: marks an order as "paid (demo)" so the showcase flow can be shown end
// to end. No money moves. Refuses to run whenever real Razorpay keys are configured.
export async function POST(request) {
  if (paymentMode() !== "demo") {
    return NextResponse.json({ error: "Demo payments are turned off." }, { status: 403 });
  }
  const { user } = await getSession();
  if (!user) return NextResponse.json({ error: "Please log in again." }, { status: 401 });

  const { orderId, outcome } = await request.json().catch(() => ({}));
  if (!Number.isInteger(orderId)) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  if (outcome === "decline") {
    return NextResponse.json({ error: "Demo: the bank declined this payment (simulated)." }, { status: 402 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("orders")
    .update({
      payment_status: "paid",
      payment_provider: "demo",
      paid_at: new Date().toISOString(),
      status: "pending",
    })
    .eq("id", orderId)
    .eq("user_id", user.id)
    .eq("status", "awaiting_payment")
    .eq("payment_status", "unpaid")
    .select("id")
    .maybeSingle();

  if (error) return NextResponse.json({ error: "Couldn't update the order. Try again." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "This order isn't waiting for payment." }, { status: 409 });
  return NextResponse.json({ ok: true });
}

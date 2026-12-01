import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// Razorpay (https://razorpay.com/docs/payments/server-integration/nodejs/) via plain REST,
// so there's no extra SDK to keep updated. Use test-mode keys (rzp_test_...) for demos.

export const razorpayEnabled = () =>
  Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

// "razorpay" when real keys are set; otherwise "demo" if DEMO_PAYMENTS=1 (a clearly-labelled
// simulation for showcasing, no money moves); otherwise "none" (pay at the counter only).
export function paymentMode() {
  if (razorpayEnabled()) return "razorpay";
  if (process.env.DEMO_PAYMENTS === "1") return "demo";
  return "none";
}

const authHeader = () =>
  "Basic " + Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");

export async function createRazorpayOrder({ amountPaise, receipt, notes }) {
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: authHeader(), "Content-Type": "application/json" },
    body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt, notes }),
    cache: "no-store",
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body?.error?.description || `Razorpay error ${res.status}`);
  }
  return body; // { id: "order_...", amount, currency, status, ... }
}

function safeEqualHex(a, b) {
  const x = Buffer.from(String(a), "utf8");
  const y = Buffer.from(String(b), "utf8");
  return x.length === y.length && timingSafeEqual(x, y);
}

// Checkout success handler signature: HMAC_SHA256(order_id + "|" + payment_id, key_secret).
export function verifyCheckoutSignature({ razorpayOrderId, razorpayPaymentId, signature }) {
  const expected = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");
  return safeEqualHex(expected, signature);
}

// Webhook signature: HMAC_SHA256(raw request body, webhook secret).
export function verifyWebhookSignature(rawBody, signature) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqualHex(expected, signature);
}

// Mark an order paid (idempotent). Uses the service-role client: only call after verifying.
export async function markOrderPaid(admin, { orderId, razorpayOrderId, razorpayPaymentId }) {
  const { data, error } = await admin
    .from("orders")
    .update({
      payment_status: "paid",
      payment_provider: "razorpay",
      razorpay_payment_id: razorpayPaymentId,
      paid_at: new Date().toISOString(),
      status: "pending",
    })
    .eq("id", orderId)
    .eq("razorpay_order_id", razorpayOrderId)
    .eq("payment_status", "unpaid")
    .in("status", ["awaiting_payment", "cancelled"])
    .select("id")
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

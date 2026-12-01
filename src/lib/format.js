const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

export const formatPrice = (value) => inr.format(Number(value) || 0);

export const formatTime = (iso) =>
  new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

// Columns the kitchen board needs for each order (customer name comes via profiles).
export const ORDER_SELECT =
  "id, status, total, note, created_at, user_id, payment_method, payment_status, payment_provider, order_items(id, name, quantity), profiles(full_name), restaurants(name, emoji, accent)";

export const ORDER_STATUSES = ["awaiting_payment", "pending", "preparing", "ready", "completed", "cancelled"];

export const STATUS_STYLES = {
  awaiting_payment: "bg-violet-100 text-violet-800",
  pending: "bg-amber-100 text-amber-800",
  preparing: "bg-blue-100 text-blue-800",
  ready: "bg-emerald-100 text-emerald-800",
  completed: "bg-zinc-200 text-zinc-700",
  cancelled: "bg-red-100 text-red-700",
};

export const STATUS_LABELS = {
  awaiting_payment: "Waiting for payment",
  pending: "Order placed",
  preparing: "Being prepared",
  ready: "Ready for pickup",
  completed: "Completed",
  cancelled: "Cancelled",
};

// Only allow same-site relative redirects (blocks //evil.com and absolute URLs).
export function safeNext(next, fallback = "/menu") {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return fallback;
  }
  return next;
}

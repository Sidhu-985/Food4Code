import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { StatusBadge } from "@/components/orders/StatusBadge";
import { formatPrice, STATUS_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata = { title: "Order history" };

const STATUS_FILTERS = ["all", "completed", "cancelled", "pending", "preparing", "ready", "awaiting_payment"];

const dayLabel = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const timeLabel = (iso) => new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

export default async function OrderHistoryPage({ searchParams }) {
  const { restaurant = "all", status = "all" } = await searchParams;
  const supabase = await createClient();

  const { data: restaurants } = await supabase.from("restaurants").select("id, slug, name, emoji").order("sort");
  const selected = restaurants?.find((r) => r.slug === restaurant);

  let query = supabase
    .from("orders")
    .select(
      "id, status, total, created_at, payment_method, payment_status, payment_provider, order_items(name, quantity), profiles(full_name), restaurants(name, emoji, accent)"
    )
    .order("created_at", { ascending: false })
    .limit(300);
  if (selected) query = query.eq("restaurant_id", selected.id);
  if (STATUS_FILTERS.includes(status) && status !== "all") query = query.eq("status", status);
  const { data: orders, error } = await query;
  const list = orders ?? [];

  const completed = list.filter((o) => o.status === "completed");
  const sum = (arr) => arr.reduce((n, o) => n + Number(o.total), 0);
  const stats = [
    { label: "Orders", value: String(list.length), tone: "bg-white" },
    { label: "Completed sales", value: formatPrice(sum(completed)), tone: "bg-gradient-to-br from-lagoon to-emerald-600 text-white" },
    {
      label: "Paid online",
      value: formatPrice(sum(list.filter((o) => o.payment_status === "paid" && o.payment_provider === "razorpay"))),
      tone: "bg-white",
    },
    {
      label: "Collected at counter",
      value: formatPrice(sum(completed.filter((o) => o.payment_method === "counter"))),
      tone: "bg-white",
    },
  ];
  const demoTotal = sum(list.filter((o) => o.payment_provider === "demo" && o.payment_status === "paid"));

  // Group by calendar day for easy scanning.
  const groups = [];
  for (const o of list) {
    const day = dayLabel(o.created_at);
    if (groups.at(-1)?.day !== day) groups.push({ day, orders: [] });
    groups.at(-1).orders.push(o);
  }

  const href = (next) => {
    const p = new URLSearchParams({ restaurant, status, ...next });
    if (p.get("restaurant") === "all") p.delete("restaurant");
    if (p.get("status") === "all") p.delete("status");
    const qs = p.toString();
    return `/admin/history${qs ? `?${qs}` : ""}`;
  };

  return (
    <>
      <h1 className="font-display text-4xl font-bold tracking-tight">Order history</h1>
      <p className="mt-1 text-sm text-ink/60">The latest 300 orders. Use the filters to narrow it down.</p>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className={cn("rounded-2xl p-4 ring-1 ring-ink/5", s.tone)}>
            <p className="text-xs opacity-70">{s.label}</p>
            <p className="font-display text-2xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>
      {demoTotal > 0 && (
        <p className="mt-2 text-xs text-violet-700">
          Plus {formatPrice(demoTotal)} in demo payments (simulated, not real money).
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        <FilterChip href={href({ restaurant: "all" })} active={!selected}>
          All kitchens
        </FilterChip>
        {(restaurants ?? []).map((r) => (
          <FilterChip key={r.slug} href={href({ restaurant: r.slug })} active={selected?.slug === r.slug}>
            {r.emoji} {r.name}
          </FilterChip>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {STATUS_FILTERS.map((s) => (
          <FilterChip key={s} href={href({ status: s })} active={status === s} small>
            {s === "all" ? "Any status" : STATUS_LABELS[s]}
          </FilterChip>
        ))}
      </div>

      {error && (
        <p className="mt-6 rounded-2xl bg-red-50 p-4 text-sm text-red-700">Couldn&apos;t load orders: {error.message}</p>
      )}

      {!error && list.length === 0 && (
        <div className="mt-8 rounded-3xl bg-white p-10 text-center text-ink/60 ring-1 ring-ink/5">
          <p className="text-4xl">🧾</p>
          <p className="mt-2">No orders match these filters.</p>
        </div>
      )}

      <div className="mt-8 space-y-8">
        {groups.map((g) => (
          <section key={g.day}>
            <h2 className="mb-2 flex items-baseline justify-between text-sm font-semibold text-ink/60">
              <span>{g.day}</span>
              <span className="font-normal">
                {g.orders.length} order{g.orders.length === 1 ? "" : "s"} ·{" "}
                {formatPrice(sum(g.orders.filter((o) => o.status === "completed")))} completed
              </span>
            </h2>
            <ul className="divide-y divide-ink/5 overflow-hidden rounded-3xl bg-white ring-1 ring-ink/5">
              {g.orders.map((o) => (
                <li key={o.id}>
                  <Link
                    href={`/orders/${o.id}`}
                    className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm hover:bg-cream"
                  >
                    <span className="w-12 font-display font-bold">#{o.id}</span>
                    <span className="w-16 text-ink/50">{timeLabel(o.created_at)}</span>
                    <span className="w-40 truncate font-medium" style={{ color: o.restaurants?.accent }}>
                      {o.restaurants?.emoji} {o.restaurants?.name}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-ink/70">
                      {o.profiles?.full_name ? `${o.profiles.full_name}: ` : ""}
                      {o.order_items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                    </span>
                    <PaymentTag order={o} />
                    <StatusBadge status={o.status} />
                    <span className="w-16 text-right font-semibold">{formatPrice(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

function FilterChip({ href, active, small, children }) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-full font-semibold ring-1 transition",
        small ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs",
        active ? "bg-ink text-cream ring-ink" : "bg-white text-ink/60 ring-ink/10 hover:text-ink"
      )}
    >
      {children}
    </Link>
  );
}

function PaymentTag({ order: o }) {
  if (o.payment_status === "paid" && o.payment_provider === "demo") {
    return <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-700">DEMO PAID</span>;
  }
  if (o.payment_status === "paid") {
    return <span className="rounded-full bg-leaf/10 px-2 py-0.5 text-[10px] font-bold text-leaf">PAID ONLINE</span>;
  }
  return <span className="rounded-full bg-mango/20 px-2 py-0.5 text-[10px] font-bold text-amber-800">COUNTER</span>;
}

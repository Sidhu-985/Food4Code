"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { IconChefHat, IconEye, IconMenu2, IconShoppingBag, IconX } from "@tabler/icons-react";
import { useCart } from "@/components/cart/CartProvider";
import { logout } from "@/app/auth/actions";
import { cn } from "@/lib/utils";

const VIEW_COOKIE = "coconut_view"; // also read in app/layout.js and cleared in auth/actions.js

const CUSTOMER_LINKS = [
  { href: "/menu", label: "Canteen" },
  { href: "/restaurants", label: "Restaurants" },
  { href: "/nearby", label: "Nearby" },
];

const STAFF_LINKS = [
  { href: "/admin", label: "Kitchen" },
  { href: "/admin/menu", label: "Edit menu" },
  { href: "/admin/history", label: "Order history" },
];

// Kitchen staff get a focused navbar (orders and menu only). They can peek at the
// customer site with "View as customer", which only changes what this browser shows.
export function Navbar({ user, isAdmin, viewAsCustomer }) {
  const pathname = usePathname();
  const router = useRouter();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const staffMode = isAdmin && !viewAsCustomer;

  const links = staffMode
    ? STAFF_LINKS
    : [...CUSTOMER_LINKS, ...(user ? [{ href: "/orders", label: "My orders" }] : [])];

  const isActive = (href) =>
    href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/");

  function switchView(mode) {
    // A plain preference cookie (not a permission): staff are still admins either way.
    document.cookie = `${VIEW_COOKIE}=${mode}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`;
    setOpen(false);
    router.push(mode === "customer" ? "/menu" : "/admin");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-ink/5 bg-cream/80 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href={staffMode ? "/admin" : "/"} className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span
            className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-mango via-coral to-berry text-lg shadow-md shadow-coral/30"
            aria-hidden
          >
            🥥
          </span>
          <span className="font-display text-xl font-bold tracking-tight">Coconut</span>
          {staffMode && (
            <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cream">
              Kitchen
            </span>
          )}
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "relative rounded-full px-4 py-2 text-sm font-medium text-ink/70 transition hover:text-ink",
                isActive(l.href) && "text-ink"
              )}
            >
              {isActive(l.href) && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-full bg-white shadow-sm ring-1 ring-ink/5"
                  transition={{ type: "spring", bounce: 0.25, duration: 0.5 }}
                />
              )}
              <span className="relative">{l.label}</span>
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {staffMode ? (
            <button
              onClick={() => switchView("customer")}
              className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-ink/70 ring-1 ring-ink/10 hover:bg-white hover:text-ink md:flex"
              title="See the site the way customers do. Nothing about your account changes."
            >
              <IconEye size={16} /> View as customer
            </button>
          ) : (
            <CartButton count={count} onClick={() => setOpen(false)} />
          )}
          <div className="hidden md:block">
            <AuthControls user={user} staff={isAdmin} />
          </div>
          <button
            className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5 md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <IconX size={20} /> : <IconMenu2 size={20} />}
          </button>
        </div>
      </nav>

      {isAdmin && viewAsCustomer && (
        <div className="border-t border-violet-200 bg-violet-50">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-1.5 text-xs text-violet-900">
            <span className="flex items-center gap-1.5">
              <IconEye size={14} /> You&apos;re viewing the site as a customer.
            </span>
            <button
              onClick={() => switchView("staff")}
              className="flex items-center gap-1 rounded-full bg-violet-600 px-3 py-1 font-semibold text-white hover:bg-violet-700"
            >
              <IconChefHat size={14} /> Back to kitchen
            </button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-ink/5 md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-3">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-xl px-3 py-2.5 text-sm font-medium",
                    isActive(l.href) ? "bg-white text-ink" : "text-ink/70"
                  )}
                >
                  {l.label}
                </Link>
              ))}
              {staffMode && (
                <button
                  onClick={() => switchView("customer")}
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ink/70"
                >
                  <IconEye size={16} /> View as customer
                </button>
              )}
              <div className="pt-2">
                <AuthControls user={user} staff={isAdmin} onNavigate={() => setOpen(false)} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function CartButton({ count, onClick }) {
  return (
    <Link
      href="/cart"
      onClick={onClick}
      className="relative grid h-10 w-10 place-items-center rounded-full bg-white ring-1 ring-ink/10 transition hover:ring-ink/20"
      aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
    >
      <IconShoppingBag size={19} />
      <AnimatePresence>
        {count > 0 && (
          <motion.span
            key={count}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-[11px] font-bold text-white"
          >
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
}

function AuthControls({ user, staff, onNavigate }) {
  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          onClick={onNavigate}
          className="rounded-full px-4 py-2 text-sm font-medium text-ink/70 hover:text-ink"
        >
          Log in
        </Link>
        <Link
          href="/signup"
          onClick={onNavigate}
          className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-cream transition hover:bg-ink/90"
        >
          Sign up
        </Link>
      </div>
    );
  }
  return (
    <form action={logout} className="flex items-center gap-3">
      <span className="flex min-w-0 items-center gap-1.5 text-sm text-ink/60" title={user.email}>
        <span className="max-w-[9rem] truncate">{user.name || user.email}</span>
        {staff && (
          <span className="rounded-full bg-mango/25 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-900">
            Staff
          </span>
        )}
      </span>
      <button className="rounded-full px-4 py-2 text-sm font-medium ring-1 ring-ink/10 hover:bg-white">
        Log out
      </button>
    </form>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { IconMenu2, IconShoppingBag, IconX } from "@tabler/icons-react";
import { useCart } from "@/components/cart/CartProvider";
import { logout } from "@/app/auth/actions";
import { cn } from "@/lib/utils";

export function Navbar({ user, isAdmin }) {
  const pathname = usePathname();
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/menu", label: "Canteen" },
    { href: "/restaurants", label: "Restaurants" },
    { href: "/nearby", label: "Nearby" },
    ...(user ? [{ href: "/orders", label: "My orders" }] : []),
    ...(isAdmin
      ? [
          { href: "/admin", label: "Kitchen" },
          { href: "/admin/menu", label: "Edit menu" },
        ]
      : []),
  ];

  const isActive = (href) =>
    href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="sticky top-0 z-40 border-b border-ink/5 bg-cream/80 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-mango via-coral to-berry text-lg shadow-md shadow-coral/30" aria-hidden>
            🥥
          </span>
          <span className="font-display text-xl font-bold tracking-tight">Coconut</span>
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
          <CartButton count={count} onClick={() => setOpen(false)} />
          <div className="hidden md:block">
            <AuthControls user={user} />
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
              <div className="pt-2">
                <AuthControls user={user} onNavigate={() => setOpen(false)} />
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

function AuthControls({ user, onNavigate }) {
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
      <span className="max-w-[10rem] truncate text-sm text-ink/60" title={user.email}>
        {user.name || user.email}
      </span>
      <button className="rounded-full px-4 py-2 text-sm font-medium ring-1 ring-ink/10 hover:bg-white">
        Log out
      </button>
    </form>
  );
}

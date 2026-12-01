"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { BackgroundGradientAnimation } from "@/components/ui/background-gradient-animation";
import { TypewriterEffectSmooth } from "@/components/ui/typewriter-effect";
import { Button as MovingBorderButton } from "@/components/ui/moving-border";
import { STATUS_LABELS } from "@/lib/format";

const words = [
  { text: "Come", className: "text-white" },
  { text: "and", className: "text-white" },
  { text: "eat", className: "text-white" },
  { text: "with", className: "text-white" },
  { text: "Coconut.", className: "text-ink" },
];

export function Hero({ user, activeOrder }) {
  const firstName = user?.name?.split(" ")[0];

  const secondary = !user
    ? { href: "/signup", label: "Create an account" }
    : user.isAdmin
      ? { href: "/admin", label: "Open the kitchen" }
      : { href: "/orders", label: "My orders" };

  return (
    <section className="px-4 pt-4">
      <BackgroundGradientAnimation
        containerClassName="mx-auto h-[min(78vh,44rem)] w-full max-w-6xl rounded-[2rem]"
        className="absolute inset-0 z-10"
      >
        <div className="flex h-full flex-col items-center justify-center px-4 text-center">
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/30 backdrop-blur">
            {user ? `Welcome back${firstName ? `, ${firstName}` : ""} 👋` : "Your canteen, without the queue"}
          </span>

          <h1 className="sr-only">Come and eat with Coconut.</h1>
          <p aria-hidden className="my-5 font-display text-4xl font-bold leading-tight tracking-tight text-white sm:hidden">
            Come and eat with <span className="text-ink">Coconut.</span>
          </p>
          <div aria-hidden className="hidden sm:block">
            <TypewriterEffectSmooth
              words={words}
              className="my-5"
              textClassName="font-display sm:text-4xl md:text-5xl lg:text-7xl tracking-tight"
              cursorClassName="sm:h-10 md:h-12 lg:h-16 bg-white"
            />
          </div>

          {activeOrder ? (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <Link
                href={`/orders/${activeOrder.id}`}
                className="flex items-center gap-3 rounded-2xl bg-white/90 px-4 py-3 text-left text-ink shadow-lg transition hover:bg-white"
              >
                <span className="relative flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-coral opacity-60" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-coral" />
                </span>
                <span className="text-sm">
                  <span className="font-semibold">Order #{activeOrder.id}</span> ·{" "}
                  {STATUS_LABELS[activeOrder.status]}
                </span>
                <span className="text-sm font-semibold text-coral">Track →</span>
              </Link>
            </motion.div>
          ) : (
            <p className="max-w-xl text-base text-white/90 md:text-lg">
              {user
                ? "Hungry again? Pick something hot from today's menu and we'll have it ready."
                : "Order ahead from the menu, track your food live, and pick it up hot when it's ready."}
            </p>
          )}

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
            <MovingBorderButton
              as={Link}
              href="/menu"
              borderRadius="9999px"
              duration={3500}
              containerClassName="h-12 w-52 text-sm"
              borderClassName="bg-[radial-gradient(#FFB627_40%,transparent_60%)] opacity-100"
              className="border-ink bg-ink font-semibold text-cream"
            >
              {user ? "Order something" : "Browse the menu"}
            </MovingBorderButton>
            <Link
              href={secondary.href}
              className="rounded-full bg-white/90 px-7 py-3 text-sm font-semibold text-ink transition hover:bg-white"
            >
              {secondary.label}
            </Link>
          </div>
        </div>
      </BackgroundGradientAnimation>
    </section>
  );
}

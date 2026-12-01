"use client";

import Link from "next/link";
import { BackgroundGradientAnimation } from "@/components/ui/background-gradient-animation";
import { TypewriterEffectSmooth } from "@/components/ui/typewriter-effect";

const words = [
  { text: "Come", className: "text-white" },
  { text: "and", className: "text-white" },
  { text: "eat", className: "text-white" },
  { text: "with", className: "text-white" },
  { text: "Coconut.", className: "text-ink" },
];

export function Hero() {
  return (
    <section className="px-4 pt-4">
      <BackgroundGradientAnimation
        containerClassName="mx-auto h-[min(78vh,44rem)] w-full max-w-6xl rounded-[2rem]"
        className="absolute inset-0 z-10"
      >
        <div className="flex h-full flex-col items-center justify-center px-4 text-center">
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/30 backdrop-blur">
            Your canteen, without the queue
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
          <p className="max-w-xl text-base text-white/90 md:text-lg">
            Order ahead from the menu, track your food live, and pick it up hot when it&apos;s ready.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/menu"
              className="rounded-full bg-ink px-7 py-3 text-sm font-semibold text-cream shadow-lg shadow-ink/20 transition hover:scale-[1.03]"
            >
              Browse the menu
            </Link>
            <Link
              href="/signup"
              className="rounded-full bg-white/90 px-7 py-3 text-sm font-semibold text-ink transition hover:bg-white"
            >
              Create an account
            </Link>
          </div>
        </div>
      </BackgroundGradientAnimation>
    </section>
  );
}

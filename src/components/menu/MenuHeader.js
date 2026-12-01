"use client";

import { HeroHighlight, Highlight } from "@/components/ui/hero-highlight";
import { FlipWords } from "@/components/ui/flip-words";

const CRAVINGS = ["masala dosa?", "biryani?", "pazham pori?", "filter coffee?", "payasam?"];

export function MenuHeader() {
  return (
    <HeroHighlight containerClassName="h-auto py-14 md:py-16" className="px-4 text-center">
      <h1 className="font-display text-4xl font-bold leading-tight tracking-tight md:text-6xl">
        In the mood for
        <br />
        <FlipWords words={CRAVINGS} className="px-0 text-coral" />
      </h1>
      <p className="mx-auto mt-4 max-w-md text-ink/60">
        Tap a dish for details, then add it to your bag. <Highlight className="whitespace-nowrap text-ink">Hot and ready</Highlight>{" "}
        when you get to the counter.
      </p>
    </HeroHighlight>
  );
}

"use client";
import React from 'react'
import { BackgroundGradientAnimation } from '../ui/background-gradient-animation'
import { TypewriterEffectSmooth } from "../ui/typewriter-effect";

export const FrontPage = () => {
  return (
    <BackgroundGradientAnimation>
      <div className="absolute z-50 inset-0 flex items-center justify-center text-white font-bold px-4 pointer-events-none text-3xl text-center md:text-4xl lg:text-7xl">
          <TypewriterEffectSmoothDemo />
      </div>
    </BackgroundGradientAnimation>
  )
}

export function TypewriterEffectSmoothDemo() {
  const words = [
    {
      text: "Come",
    },
    {
      text: "and",
    },
    {
      text: "eat",
    },
    {
      text: "with",
    },
    {
      text: "Coconut.",
      className: "text-blue-500 dark:text-blue-500 s",
    },
  ];
  return (
    (<div className="flex flex-col items-center justify-center h-[40rem]">
      <p className="text-neutral-600 dark:text-neutral-200 text-xs sm:text-base  ">
        The road to food starts from here
      </p>
      <TypewriterEffectSmooth words={words} />
      <div
        className="flex flex-col md:flex-row space-y-4 md:space-y-0 space-x-0 md:space-x-4">
        <button
          className="w-40 h-10 rounded-xl bg-black border dark:border-white border-transparent text-white text-sm">
          Join now
        </button>
      </div>
    </div>)
  );
}

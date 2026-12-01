"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// A thin coral bar across the top while the next page loads, so slow taps never
// feel ignored. Starts on internal link clicks; finishes when the URL changes.
export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [state, setState] = useState("idle"); // idle | loading | done
  const timer = useRef();

  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      clearTimeout(timer.current);
      setState("loading");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    setState((s) => (s === "loading" ? "done" : s));
    timer.current = setTimeout(() => setState("idle"), 350);
    return () => clearTimeout(timer.current);
  }, [pathname, searchParams]);

  if (state === "idle") return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[3px]" aria-hidden>
      <div
        className="h-full origin-left bg-gradient-to-r from-mango via-coral to-berry shadow-[0_0_8px_rgba(242,84,45,0.6)]"
        style={
          state === "loading"
            ? { animation: "nav-progress 8s cubic-bezier(0.1, 0.7, 0.2, 1) forwards" }
            : { transform: "scaleX(1)", opacity: 0, transition: "transform 200ms ease, opacity 300ms ease 150ms" }
        }
      />
    </div>
  );
}

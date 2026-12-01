"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { styleFor } from "@/lib/categories";

// Dish photo, or a warm category-coloured tile when there's no photo or it fails to load.
export function DishImage({ dish, className, emojiClassName }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const [loadedUrl, setLoadedUrl] = useState(null);
  if (dish.image_url && failedUrl !== dish.image_url) {
    const loaded = loadedUrl === dish.image_url;
    return (
      // Shimmer until the photo arrives, then fade it in (matters on slow connections).
      <div className={cn("relative h-full w-full overflow-hidden", !loaded && "skeleton")}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={(img) => {
            // Cached images can finish loading before React attaches onLoad.
            if (img?.complete && img.naturalWidth && !loaded) setLoadedUrl(dish.image_url);
          }}
          src={dish.image_url}
          alt={dish.name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setLoadedUrl(dish.image_url)}
          onError={() => setFailedUrl(dish.image_url)}
          className={cn(
            "h-full w-full object-cover transition-opacity duration-500",
            loaded ? "opacity-100" : "opacity-0",
            className
          )}
        />
      </div>
    );
  }
  const style = styleFor(dish.category);
  return (
    <div
      role="img"
      aria-label={dish.name}
      className={cn("grid h-full w-full place-items-center bg-gradient-to-br", style.tile, className)}
    >
      <span className={cn("text-5xl drop-shadow-sm", emojiClassName)} aria-hidden>
        {style.emoji}
      </span>
    </div>
  );
}

export function VegMark({ isVeg, className }) {
  return (
    <span
      title={isVeg ? "Vegetarian" : "Non-vegetarian"}
      className={cn(
        "inline-grid h-4 w-4 shrink-0 place-items-center rounded-[3px] border-2 bg-white",
        isVeg ? "border-leaf" : "border-coral",
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", isVeg ? "bg-leaf" : "bg-coral")} />
      <span className="sr-only">{isVeg ? "Vegetarian" : "Non-vegetarian"}</span>
    </span>
  );
}

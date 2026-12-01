import { cn } from "@/lib/utils";

const CATEGORY_STYLE = {
  Breakfast: { emoji: "🥞", bg: "from-amber-200 to-orange-300" },
  Meals: { emoji: "🍛", bg: "from-orange-200 to-red-300" },
  Snacks: { emoji: "🥟", bg: "from-yellow-200 to-amber-300" },
  Drinks: { emoji: "🥤", bg: "from-lime-200 to-emerald-300" },
  Desserts: { emoji: "🍨", bg: "from-pink-200 to-rose-300" },
};
const FALLBACK = { emoji: "🍽️", bg: "from-stone-200 to-stone-300" };

// Dish photo, or a warm category-coloured tile when no photo has been uploaded.
export function DishImage({ dish, className, emojiClassName }) {
  if (dish.image_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={dish.image_url}
        alt={dish.name}
        loading="lazy"
        className={cn("h-full w-full object-cover", className)}
      />
    );
  }
  const style = CATEGORY_STYLE[dish.category] ?? FALLBACK;
  return (
    <div
      role="img"
      aria-label={dish.name}
      className={cn("grid h-full w-full place-items-center bg-gradient-to-br", style.bg, className)}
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

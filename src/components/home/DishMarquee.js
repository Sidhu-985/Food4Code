import Link from "next/link";
import { DishImage, VegMark } from "@/components/menu/DishImage";
import { formatPrice } from "@/lib/format";
import { CategoryChip } from "@/components/menu/CategoryChip";

// Infinite scrolling strip of dishes (the list is rendered twice for a seamless loop).
export function DishMarquee({ dishes }) {
  const loop = [...dishes, ...dishes];
  return (
    <div className="group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,white_8%,white_92%,transparent)]">
      <ul
        className="flex w-max animate-scroll gap-4 py-2 group-hover:[animation-play-state:paused]"
        style={{ "--animation-duration": `${dishes.length * 5}s`, "--animation-direction": "forwards" }}
      >
        {loop.map((dish, i) => (
          <li key={`${dish.id}-${i}`} aria-hidden={i >= dishes.length}>
            <Link
              href="/menu"
              tabIndex={i >= dishes.length ? -1 : undefined}
              className="block w-64 overflow-hidden rounded-3xl bg-white ring-1 ring-ink/5 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/5"
            >
              <div className="h-36">
                <DishImage dish={dish} />
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2">
                  <VegMark isVeg={dish.is_veg} />
                  <span className="truncate font-semibold">{dish.name}</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-sm">
                  <CategoryChip category={dish.category} />
                  <span className="font-semibold">{formatPrice(dish.price)}</span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

import { styleFor } from "@/lib/categories";
import { cn } from "@/lib/utils";

export function CategoryChip({ category, className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
        styleFor(category).chip,
        className
      )}
    >
      <span aria-hidden>{styleFor(category).emoji}</span>
      {category}
    </span>
  );
}

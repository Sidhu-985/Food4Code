// One colour story per menu category, reused on tiles, chips and pills.
// Full class names are written out so Tailwind keeps them in the build.
export const CATEGORY_STYLE = {
  Breakfast: {
    emoji: "🥞",
    tile: "from-amber-200 via-orange-200 to-orange-300",
    chip: "bg-amber-100 text-amber-800",
    pill: "bg-amber-500",
    card: "bg-gradient-to-br from-amber-400 to-orange-500",
    blurb: "Dosa, idli, appam and puttu from 7am",
  },
  Meals: {
    emoji: "🍛",
    tile: "from-orange-200 via-rose-200 to-red-300",
    chip: "bg-rose-100 text-rose-800",
    pill: "bg-coral",
    card: "bg-gradient-to-br from-coral to-rose-600",
    blurb: "Kerala meals, biryani and curries",
  },
  Snacks: {
    emoji: "🥟",
    tile: "from-yellow-200 via-amber-200 to-amber-300",
    chip: "bg-yellow-100 text-yellow-800",
    pill: "bg-mango",
    card: "bg-gradient-to-br from-mango to-amber-500",
    blurb: "Pazham pori, samosa and spicy bites",
  },
  Drinks: {
    emoji: "🥤",
    tile: "from-emerald-200 via-teal-200 to-cyan-300",
    chip: "bg-teal-100 text-teal-800",
    pill: "bg-lagoon",
    card: "bg-gradient-to-br from-lagoon to-emerald-600",
    blurb: "Filter coffee, lime soda, coconut shake",
  },
  Desserts: {
    emoji: "🍨",
    tile: "from-pink-200 via-fuchsia-200 to-rose-300",
    chip: "bg-pink-100 text-pink-800",
    pill: "bg-berry",
    card: "bg-gradient-to-br from-berry to-fuchsia-600",
    blurb: "Payasam and sundaes to finish",
  },
};

export const FALLBACK_STYLE = {
  emoji: "🍽️",
  tile: "from-stone-200 to-stone-300",
  chip: "bg-stone-100 text-stone-700",
  pill: "bg-ink",
  card: "bg-gradient-to-br from-stone-600 to-stone-800",
  blurb: "",
};

export const CATEGORY_ORDER = ["Breakfast", "Meals", "Snacks", "Drinks", "Desserts"];

export const styleFor = (category) => CATEGORY_STYLE[category] ?? FALLBACK_STYLE;

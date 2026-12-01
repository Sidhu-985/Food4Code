import { PHOTOS } from "@/lib/dishPhotos";

// Typical dishes with typical price ranges (₹) for places around Kerala. Used to show a
// clearly-labelled SAMPLE menu for real restaurants whose actual menus we don't have.
const DISHES = {
  masala_dosa: { name: "Masala Dosa", category: "Breakfast", veg: true, price: [50, 90] },
  idli: { name: "Idli Sambar", category: "Breakfast", veg: true, price: [35, 60] },
  appam: { name: "Appam & Stew", category: "Breakfast", veg: true, price: [60, 110] },
  puttu: { name: "Puttu & Kadala Curry", category: "Breakfast", veg: true, price: [50, 80] },
  medu_vada: { name: "Medu Vada", category: "Breakfast", veg: true, price: [25, 45] },
  uttapam: { name: "Uttapam", category: "Breakfast", veg: true, price: [60, 100] },
  sadya: { name: "Kerala Meals", category: "Meals", veg: true, price: [90, 160] },
  malabar_biryani: { name: "Chicken Biryani", category: "Meals", veg: false, price: [150, 260] },
  hyd_biryani: { name: "Dum Biryani", category: "Meals", veg: false, price: [180, 300] },
  fish_curry: { name: "Fish Curry Meals", category: "Meals", veg: false, price: [130, 220] },
  parotta_chicken: { name: "Parotta & Chicken Curry", category: "Meals", veg: false, price: [110, 180] },
  pathiri: { name: "Pathiri & Curry", category: "Meals", veg: false, price: [100, 160] },
  butter_chicken: { name: "Butter Chicken", category: "Meals", veg: false, price: [200, 320] },
  paneer_butter: { name: "Paneer Butter Masala", category: "Meals", veg: true, price: [170, 260] },
  dal_makhani: { name: "Dal Makhani", category: "Meals", veg: true, price: [140, 220] },
  chole_bhature: { name: "Chole Bhature", category: "Meals", veg: true, price: [110, 170] },
  naan: { name: "Butter Naan", category: "Meals", veg: true, price: [35, 60] },
  chilli_chicken: { name: "Chilli Chicken", category: "Meals", veg: false, price: [160, 240] },
  gobi_manchurian: { name: "Gobi Manchurian", category: "Meals", veg: true, price: [120, 180] },
  fried_rice: { name: "Fried Rice", category: "Meals", veg: true, price: [110, 180] },
  burger: { name: "Chicken Burger", category: "Meals", veg: false, price: [120, 220] },
  pizza: { name: "Pizza", category: "Meals", veg: true, price: [180, 380] },
  sandwich: { name: "Club Sandwich", category: "Meals", veg: false, price: [110, 190] },
  shawarma: { name: "Shawarma Roll", category: "Meals", veg: false, price: [90, 150] },
  tandoori: { name: "Tandoori Chicken", category: "Snacks", veg: false, price: [220, 380] },
  chicken_tikka: { name: "Chicken Tikka", category: "Snacks", veg: false, price: [190, 290] },
  chicken_65: { name: "Chicken 65", category: "Snacks", veg: false, price: [130, 200] },
  kebab: { name: "Kebab Platter", category: "Snacks", veg: false, price: [170, 280] },
  fried_chicken: { name: "Fried Chicken", category: "Snacks", veg: false, price: [150, 260] },
  french_fries: { name: "French Fries", category: "Snacks", veg: true, price: [80, 140] },
  spring_roll: { name: "Spring Rolls", category: "Snacks", veg: true, price: [90, 150] },
  momo: { name: "Momos", category: "Snacks", veg: false, price: [100, 160] },
  pazham_pori: { name: "Pazham Pori", category: "Snacks", veg: true, price: [15, 30] },
  samosa: { name: "Samosa", category: "Snacks", veg: true, price: [15, 30] },
  puff: { name: "Puffs", category: "Snacks", veg: true, price: [20, 40] },
  cream_bun: { name: "Cream Bun", category: "Snacks", veg: true, price: [20, 40] },
  vada_pav: { name: "Vada Pav", category: "Snacks", veg: true, price: [30, 60] },
  pav_bhaji: { name: "Pav Bhaji", category: "Snacks", veg: true, price: [90, 150] },
  croissant: { name: "Croissant", category: "Breakfast", veg: true, price: [60, 120] },
  filter_coffee: { name: "Filter Coffee", category: "Drinks", veg: true, price: [20, 50] },
  masala_chai: { name: "Masala Chai", category: "Drinks", veg: true, price: [15, 40] },
  lime_soda: { name: "Lime Soda", category: "Drinks", veg: true, price: [30, 60] },
  lassi: { name: "Lassi", category: "Drinks", veg: true, price: [50, 90] },
  milkshake: { name: "Milkshake", category: "Drinks", veg: true, price: [90, 160] },
  tender_coconut: { name: "Tender Coconut Shake", category: "Drinks", veg: true, price: [50, 90] },
  payasam: { name: "Payasam", category: "Desserts", veg: true, price: [40, 70] },
  gulab_jamun: { name: "Gulab Jamun", category: "Desserts", veg: true, price: [40, 80] },
  kulfi: { name: "Kulfi", category: "Desserts", veg: true, price: [50, 100] },
  falooda: { name: "Falooda", category: "Desserts", veg: true, price: [80, 140] },
  sundae: { name: "Ice Cream Sundae", category: "Desserts", veg: true, price: [80, 160] },
  brownie: { name: "Brownie", category: "Desserts", veg: true, price: [60, 120] },
  cupcake: { name: "Cupcake", category: "Desserts", veg: true, price: [40, 90] },
  plum_cake: { name: "Plum Cake", category: "Desserts", veg: true, price: [40, 80] },
};

const POOLS = {
  kerala: ["masala_dosa", "appam", "puttu", "sadya", "malabar_biryani", "fish_curry", "parotta_chicken", "pathiri", "chicken_65", "pazham_pori", "payasam", "filter_coffee", "tender_coconut"],
  south_indian: ["masala_dosa", "idli", "medu_vada", "uttapam", "sadya", "payasam", "filter_coffee"],
  north_indian: ["butter_chicken", "paneer_butter", "dal_makhani", "naan", "chole_bhature", "tandoori", "chicken_tikka", "hyd_biryani", "lassi", "gulab_jamun", "kulfi"],
  chinese: ["chilli_chicken", "gobi_manchurian", "fried_rice", "spring_roll", "momo", "chicken_65", "lime_soda"],
  fastfood: ["burger", "pizza", "french_fries", "sandwich", "fried_chicken", "shawarma", "milkshake", "lime_soda"],
  arabian: ["shawarma", "kebab", "fried_chicken", "french_fries", "malabar_biryani", "falooda", "lime_soda"],
  cafe: ["filter_coffee", "masala_chai", "sandwich", "puff", "croissant", "cream_bun", "brownie", "cupcake", "milkshake"],
  bakery: ["puff", "cream_bun", "croissant", "plum_cake", "brownie", "cupcake", "samosa", "masala_chai"],
  dessert: ["sundae", "falooda", "kulfi", "gulab_jamun", "payasam", "brownie", "milkshake"],
  street: ["vada_pav", "pav_bhaji", "samosa", "pazham_pori", "masala_chai", "lime_soda"],
};

const CUISINE_TO_POOL = [
  [/kerala|malabar|regional|seafood|fish/, "kerala"],
  [/south_indian|udupi|tamil|andhra|chettinad|vegetarian/, "south_indian"],
  [/north_indian|punjabi|mughlai|tandoor|hyderabadi|biryani/, "north_indian"],
  [/chinese|asian|indo|thai|noodle|momo/, "chinese"],
  [/arab|lebanese|turkish|kebab|shawarma|mandi|middle_eastern|grill/, "arabian"],
  [/burger|pizza|american|sandwich|fried_chicken|fast_food|italian/, "fastfood"],
  [/coffee|tea|cafe|breakfast/, "cafe"],
  [/ice_cream|dessert|juice|cake|sweet/, "dessert"],
  [/bakery|pastry/, "bakery"],
  [/street|chaat|snack/, "street"],
  [/indian/, "kerala"],
];

const KIND_DEFAULT = { restaurant: "kerala", cafe: "cafe", fast_food: "fastfood", bakery: "bakery" };

// Cheap deterministic hash so the same place always shows the same sample.
function seedFrom(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export function poolsFor(place) {
  const tags = (place.cuisines || []).map((c) => c.toLowerCase().replace(/\s+/g, "_"));
  const pools = [];
  for (const t of tags) {
    const hit = CUISINE_TO_POOL.find(([re]) => re.test(t));
    if (hit && !pools.includes(hit[1])) pools.push(hit[1]);
  }
  if (!pools.length) pools.push(KIND_DEFAULT[place.kind] || "kerala");
  return pools;
}

const round10 = (n) => Math.round(n / 10) * 10 || 10;

export function buildSampleMenu(place) {
  const rand = seedFrom(place.id);
  const pools = poolsFor(place);
  const keys = [...new Set(pools.flatMap((p) => POOLS[p]))].filter((k) => DISHES[k] && PHOTOS[k]);
  // Shuffle, then keep 8–10 dishes.
  for (let i = keys.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [keys[i], keys[j]] = [keys[j], keys[i]];
  }
  const count = Math.min(keys.length, 8 + Math.floor(rand() * 3));
  const order = ["Breakfast", "Meals", "Snacks", "Drinks", "Desserts"];
  return keys
    .slice(0, count)
    .map((k) => {
      const d = DISHES[k];
      const [lo, hi] = d.price;
      const low = round10(lo + rand() * (hi - lo) * 0.3);
      const high = round10(Math.max(low + 10, hi - rand() * (hi - lo) * 0.3));
      return {
        id: k,
        name: d.name,
        category: d.category,
        is_veg: d.veg,
        priceLow: low,
        priceHigh: high,
        image_url: PHOTOS[k].url,
        image_credit: PHOTOS[k].credit,
        image_credit_url: PHOTOS[k].page,
      };
    })
    .sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category));
}

export const POOL_LABELS = {
  kerala: "Kerala",
  south_indian: "South Indian",
  north_indian: "North Indian",
  chinese: "Indo-Chinese",
  fastfood: "Fast food",
  arabian: "Arabian",
  cafe: "Café",
  bakery: "Bakery",
  dessert: "Desserts",
  street: "Street food",
};

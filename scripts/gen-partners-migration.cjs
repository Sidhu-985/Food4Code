// Generates supabase/migrations/20261204000000_restaurants_payments.sql from the photo library.
// Run from the project root: node scripts/gen-partners-migration.cjs
const fs = require("fs");
const src = fs.readFileSync("src/lib/dishPhotos.js", "utf8");
const PHOTOS = new Function(src.replace(/export const /g, "const ") + "\nreturn PHOTOS;")();
const q = (s) => (s == null ? "null" : "'" + String(s).replace(/'/g, "''") + "'");

// Demo partner restaurants. Names are made up on purpose: they are not real businesses.
const R = [
  {
    slug: "malabar-spice-house", name: "Malabar Spice House", cuisine: "Kerala · Malabar", emoji: "🍛", accent: "#F2542D", cover: "malabar_biryani", sort: 2,
    tagline: "Slow-cooked Malabar biryanis, pathiri and seafood curries.",
    items: [
      ["Malabar Chicken Biryani", "Jeerakasala rice layered with spiced chicken, fried onions and ghee.", 180, "Meals", false, "malabar_biryani"],
      ["Pathiri & Chicken Curry", "Soft rice-flour flatbreads with a coconut-rich chicken curry.", 130, "Meals", false, "pathiri"],
      ["Parotta & Chicken Roast", "Flaky Kerala parottas with a dry, peppery chicken roast.", 140, "Meals", false, "parotta_chicken"],
      ["Kerala Fish Curry & Rice", "Matta rice with a mellow coconut-milk fish curry.", 160, "Meals", false, "fish_curry"],
      ["Chicken 65", "Crisp, fiery fried chicken with curry leaves.", 150, "Snacks", false, "chicken_65"],
      ["Pazham Pori (2 pcs)", "Ripe plantain fritters.", 35, "Snacks", true, "pazham_pori"],
      ["Falooda", "Rose syrup, vermicelli, basil seeds and ice cream.", 90, "Desserts", true, "falooda"],
      ["Tender Coconut Shake", "Tender coconut blended with chilled coconut water.", 70, "Drinks", true, "tender_coconut"],
    ],
  },
  {
    slug: "tandoor-trail", name: "Tandoor Trail", cuisine: "North Indian · Mughlai", emoji: "🔥", accent: "#E8590C", cover: "butter_chicken", sort: 3,
    tagline: "North Indian curries, naans and kebabs straight from the tandoor.",
    items: [
      ["Butter Chicken", "Tandoori chicken in a silky tomato, butter and cream gravy.", 220, "Meals", false, "butter_chicken"],
      ["Paneer Butter Masala", "Cottage cheese cubes in a rich makhani gravy.", 190, "Meals", true, "paneer_butter"],
      ["Dal Makhani", "Black lentils simmered overnight with butter and cream.", 160, "Meals", true, "dal_makhani"],
      ["Hyderabadi Dum Biryani", "Long-grain basmati and marinated chicken, sealed and slow-cooked.", 210, "Meals", false, "hyd_biryani"],
      ["Chole Bhature", "Spicy chickpea curry with two puffed bhaturas.", 130, "Meals", true, "chole_bhature"],
      ["Butter Naan", "Tandoor-baked flatbread brushed with butter.", 45, "Meals", true, "naan"],
      ["Tandoori Chicken (half)", "Yoghurt-marinated chicken, charred in the tandoor.", 240, "Snacks", false, "tandoori"],
      ["Chicken Tikka", "Boneless chicken chunks with mint chutney.", 210, "Snacks", false, "chicken_tikka"],
      ["Sweet Lassi", "Thick, chilled yoghurt drink.", 70, "Drinks", true, "lassi"],
      ["Gulab Jamun (2 pcs)", "Warm milk dumplings in cardamom syrup.", 60, "Desserts", true, "gulab_jamun"],
      ["Matka Kulfi", "Dense saffron-pistachio kulfi in a clay pot.", 80, "Desserts", true, "kulfi"],
    ],
  },
  {
    slug: "wok-and-roll", name: "Wok & Roll", cuisine: "Indo-Chinese", emoji: "🥢", accent: "#14958A", cover: "chilli_chicken", sort: 4,
    tagline: "Indo-Chinese favourites, tossed hot in the wok.",
    items: [
      ["Chilli Chicken", "Crispy chicken tossed with peppers, onion and soy-chilli sauce.", 180, "Meals", false, "chilli_chicken"],
      ["Gobi Manchurian", "Crispy cauliflower in tangy Manchurian sauce.", 140, "Meals", true, "gobi_manchurian"],
      ["Veg Fried Rice", "Wok-tossed rice with vegetables and spring onion.", 130, "Meals", true, "fried_rice"],
      ["Veg Spring Rolls (4 pcs)", "Crisp rolls stuffed with cabbage, carrot and glass noodles.", 110, "Snacks", true, "spring_roll"],
      ["Chicken Momos (6 pcs)", "Steamed dumplings with fiery red chutney.", 120, "Snacks", false, "momo"],
      ["Fresh Lime Soda", "Sweet, salted or mixed.", 40, "Drinks", true, "lime_soda"],
    ],
  },
  {
    slug: "crust-and-crumb", name: "Crust & Crumb Bakery", cuisine: "Bakery · Café", emoji: "🥐", accent: "#D9407A", cover: "croissant", sort: 5,
    tagline: "Kerala bakery classics, fresh every morning.",
    items: [
      ["Veg Puffs (2 pcs)", "Flaky pastry with spiced vegetable filling.", 40, "Snacks", true, "puff"],
      ["Butter Croissant", "Laminated, buttery and crisp.", 80, "Breakfast", true, "croissant"],
      ["Cream Bun", "Soft bun filled with sweet whipped cream.", 30, "Snacks", true, "cream_bun"],
      ["Plum Cake (slice)", "Rich, fruity Kerala-style plum cake.", 50, "Desserts", true, "plum_cake"],
      ["Chocolate Brownie", "Fudgy brownie with a crackly top.", 70, "Desserts", true, "brownie"],
      ["Cupcake", "Chocolate or strawberry frosting.", 45, "Desserts", true, "cupcake"],
      ["Masala Chai", "Kadak tea with ginger and cardamom.", 20, "Drinks", true, "masala_chai"],
      ["Filter Coffee", "Strong decoction coffee with frothy milk.", 25, "Drinks", true, "filter_coffee"],
    ],
  },
  {
    slug: "burger-bay", name: "Burger Bay", cuisine: "Fast food · Arabian", emoji: "🍔", accent: "#FFB627", cover: "burger", sort: 6,
    tagline: "Burgers, shawarma, fries and shakes. Late-night friendly.",
    items: [
      ["Classic Chicken Burger", "Grilled chicken, lettuce, tomato and house sauce.", 160, "Meals", false, "burger"],
      ["Chicken Shawarma Roll", "Spit-roasted chicken, garlic toum and pickles in khubz.", 120, "Meals", false, "shawarma"],
      ["Margherita Pizza (8 inch)", "Tomato, mozzarella and basil.", 220, "Meals", true, "pizza"],
      ["Club Sandwich", "Triple-decker with bacon, lettuce, tomato and avocado.", 150, "Meals", false, "sandwich"],
      ["Fried Chicken (2 pcs)", "Crunchy, juicy, lightly spiced.", 180, "Snacks", false, "fried_chicken"],
      ["Seekh Kebab", "Minced meat kebabs off the grill.", 170, "Snacks", false, "kebab"],
      ["French Fries", "Salted, crisp and golden.", 90, "Snacks", true, "french_fries"],
      ["Vada Pav", "Mumbai's spicy potato fritter burger.", 50, "Snacks", true, "vada_pav"],
      ["Strawberry Milkshake", "Thick shake with real strawberries.", 110, "Drinks", true, "milkshake"],
    ],
  },
];

for (const r of R) for (const it of r.items) if (!PHOTOS[it[5]]) throw new Error("No photo for " + it[5]);
const coconutCover = PHOTOS.sadya;

let sql = `-- Restaurants (Coconut canteen + demo partner restaurants with made-up names) and online payments.
-- Generated by scripts/gen-partners-migration.cjs. Edit that script, not this file.

create table public.restaurants (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  tagline text not null default '',
  cuisine text not null default '',
  emoji text not null default '🍽️',
  accent text not null default '#F2542D',
  cover_url text,
  cover_credit text,
  cover_credit_url text,
  is_demo boolean not null default false,
  accepts_orders boolean not null default true,
  sort int not null default 100,
  created_at timestamptz not null default now()
);

alter table public.restaurants enable row level security;
create policy "restaurants: anyone can read" on public.restaurants for select using (true);
create policy "restaurants: admin insert" on public.restaurants for insert with check (public.is_admin());
create policy "restaurants: admin update" on public.restaurants for update using (public.is_admin()) with check (public.is_admin());
create policy "restaurants: admin delete" on public.restaurants for delete using (public.is_admin());

insert into public.restaurants (slug, name, tagline, cuisine, emoji, accent, cover_url, cover_credit, cover_credit_url, is_demo, sort)
values ('coconut', 'Coconut Canteen', 'Your campus canteen. Kerala breakfasts, meals, snacks and coffee.', 'Kerala · Canteen', '🥥', '#F2542D',
        ${q(coconutCover.url)}, ${q(coconutCover.credit)}, ${q(coconutCover.page)}, false, 1);

-- Every dish belongs to a restaurant; existing dishes are the canteen's.
alter table public.menu_items add column restaurant_id bigint references public.restaurants (id) on delete cascade;
update public.menu_items set restaurant_id = (select id from public.restaurants where slug = 'coconut');
alter table public.menu_items alter column restaurant_id set not null;
create index menu_items_restaurant_idx on public.menu_items (restaurant_id, category);

`;

for (const r of R) {
  const c = PHOTOS[r.cover];
  const rows = r.items
    .map(([n, d, p, cat, veg, key]) => {
      const ph = PHOTOS[key];
      return `    (${q(n)}, ${q(d)}, ${p}, ${q(cat)}, ${veg}, ${q(ph.url)}, ${q(ph.credit)}, ${q(ph.page)})`;
    })
    .join(",\n");
  sql += `insert into public.restaurants (slug, name, tagline, cuisine, emoji, accent, cover_url, cover_credit, cover_credit_url, is_demo, sort)
values (${q(r.slug)}, ${q(r.name)}, ${q(r.tagline)}, ${q(r.cuisine)}, ${q(r.emoji)}, ${q(r.accent)}, ${q(c.url)}, ${q(c.credit)}, ${q(c.page)}, true, ${r.sort});

insert into public.menu_items (restaurant_id, name, description, price, category, is_veg, image_url, image_credit, image_credit_url)
select r.id, v.name, v.description, v.price, v.category, v.is_veg, v.image_url, v.image_credit, v.image_credit_url
  from public.restaurants r,
  (values
${rows}
  ) as v(name, description, price, category, is_veg, image_url, image_credit, image_credit_url)
 where r.slug = ${q(r.slug)};

`;
}

sql += fs.readFileSync(__dirname + "/payments.sql.part", "utf8");
fs.writeFileSync("supabase/migrations/20261204000000_restaurants_payments.sql", sql);
console.log("wrote migration:", R.reduce((n, r) => n + r.items.length, 0), "partner dishes in", R.length, "restaurants");

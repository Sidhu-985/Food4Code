import "server-only";

export const RESTAURANT_FIELDS =
  "id, slug, name, tagline, cuisine, emoji, accent, cover_url, cover_credit, cover_credit_url, is_demo, accepts_orders";

export const DISH_FIELDS =
  "id, restaurant_id, name, description, price, category, image_url, image_credit, image_credit_url, is_veg";

export async function listRestaurants(supabase) {
  const { data, error } = await supabase.from("restaurants").select(RESTAURANT_FIELDS).order("sort");
  if (error) throw error;
  return data ?? [];
}

export async function getRestaurant(supabase, slug) {
  const { data } = await supabase.from("restaurants").select(RESTAURANT_FIELDS).eq("slug", slug).maybeSingle();
  return data;
}

export async function getMenu(supabase, restaurantId) {
  const { data, error } = await supabase
    .from("menu_items")
    .select(DISH_FIELDS)
    .eq("restaurant_id", restaurantId)
    .eq("available", true)
    .order("id");
  if (error) throw error;
  return data ?? [];
}

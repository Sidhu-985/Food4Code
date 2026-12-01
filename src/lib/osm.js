// OpenStreetMap helpers for the Nearby page. Everything here runs in the visitor's
// browser: the public Overpass servers block many cloud hosts (including AWS, which
// Vercel uses), and the user's location never touches our server.

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];

export const KINDS = {
  restaurant: { label: "Restaurants", one: "Restaurant", emoji: "🍛", color: "#F2542D" },
  cafe: { label: "Cafés", one: "Café", emoji: "☕", color: "#8A5A3B" },
  fast_food: { label: "Fast food", one: "Fast food", emoji: "🍔", color: "#FFB627" },
  bakery: { label: "Bakeries", one: "Bakery", emoji: "🥐", color: "#D9407A" },
};

const CACHE_PREFIX = "coconut-nearby-v2:";
const CACHE_MS = 30 * 60 * 1000;

function readCache(key) {
  try {
    const hit = JSON.parse(sessionStorage.getItem(CACHE_PREFIX + key) || "null");
    if (hit && Date.now() - hit.at < CACHE_MS) return hit.data;
  } catch {
    // Storage unavailable: just fetch.
  }
  return null;
}

function writeCache(key, data) {
  try {
    sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ at: Date.now(), data }));
  } catch {
    // Quota or private mode: skip caching.
  }
}

// Great-circle distance in metres.
export function distanceMeters(a, b) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatDistance(m) {
  return m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`;
}

const titleCase = (s) => s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export function toPlace(el, origin) {
  const t = el.tags || {};
  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  if (lat == null || lon == null || !t.name) return null;

  const kind = t.shop === "bakery" ? "bakery" : t.amenity;
  if (!KINDS[kind]) return null;

  const cuisines = (t.cuisine || "")
    .split(";")
    .map((c) => c.trim())
    .filter(Boolean)
    .slice(0, 3)
    .map(titleCase);

  const street = [t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" ");
  const address = [street, t["addr:city"] || t["addr:suburb"]].filter(Boolean).join(", ");
  const website = t.website || t["contact:website"] || "";
  const isUrl = (u) => typeof u === "string" && /^https?:\/\//i.test(u);
  // Menu links are tagged a few different ways on OpenStreetMap.
  const menuUrl = ["website:menu", "menu:url", "url:menu", "menu:website", "contact:menu"]
    .map((k) => t[k])
    .find(isUrl);

  return {
    id: `${el.type}/${el.id}`,
    name: t.name,
    kind,
    lat,
    lon,
    distance: origin ? distanceMeters(origin, { lat, lon }) : 0,
    cuisines,
    veg: t["diet:vegetarian"] === "only" ? "only" : t["diet:vegetarian"] === "yes" ? "yes" : null,
    hours: t.opening_hours || "",
    phone: t.phone || t["contact:phone"] || "",
    website: isUrl(website) ? website : "",
    menuUrl: menuUrl || "",
    address,
    osmUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
  };
}

// Restaurants, cafés, fast food and bakeries within `radius` metres of `origin`.
export async function findNearby(origin, radius) {
  // Round to ~100 m so small GPS jitter reuses the cache (Overpass rejects rapid repeats).
  const lat = origin.lat.toFixed(3);
  const lon = origin.lon.toFixed(3);
  const key = `${lat},${lon},${radius}`;
  const cached = readCache(key);
  if (cached) return cached.map((p) => ({ ...p, distance: distanceMeters(origin, p) }));

  let places;
  try {
    places = await overpassNearby(origin, radius, lat, lon);
  } catch {
    // Public Overpass servers are often at capacity; Nominatim is slower but steadier.
    places = await nominatimNearby(origin, radius);
  }
  places = places
    .filter((p) => p.distance <= radius * 1.05)
    .sort((a, b) => a.distance - b.distance);
  writeCache(key, places);
  return places;
}

async function fetchWithTimeout(url, options, ms) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: ctl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function overpassNearby(origin, radius, lat, lon) {
  const around = `around:${radius},${lat},${lon}`;
  const query = `[out:json][timeout:8];
(
  nwr["amenity"~"^(restaurant|cafe|fast_food)$"]["name"](${around});
  nwr["shop"="bakery"]["name"](${around});
);
out center tags 300;`;

  let lastError;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetchWithTimeout(
        endpoint,
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: "data=" + encodeURIComponent(query),
        },
        8000
      );
      if (!res.ok) throw new Error(`Overpass ${res.status}`);
      const json = await res.json();
      return (json.elements || []).map((el) => toPlace(el, origin)).filter(Boolean);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

const NOMINATIM_TERMS = [
  ["restaurant", "restaurant"],
  ["cafe", "cafe"],
  ["fast_food", "fast food"],
  ["bakery", "bakery"],
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Backup source: Nominatim's category search inside the radius' bounding box.
// Max 40 results per type, one request per second (Nominatim usage policy).
async function nominatimNearby(origin, radius) {
  const dLat = radius / 111320;
  const dLon = radius / (111320 * Math.cos((origin.lat * Math.PI) / 180));
  const viewbox = [origin.lon - dLon, origin.lat + dLat, origin.lon + dLon, origin.lat - dLat]
    .map((n) => n.toFixed(5))
    .join(",");

  const byId = new Map();
  let ok = false;
  for (const [i, [, term]] of NOMINATIM_TERMS.entries()) {
    if (i > 0) await sleep(1100);
    try {
      const url =
        "https://nominatim.openstreetmap.org/search?format=jsonv2&bounded=1&limit=40&extratags=1&addressdetails=1" +
        `&viewbox=${viewbox}&q=${encodeURIComponent(term)}`;
      const res = await fetchWithTimeout(url, { headers: { Accept: "application/json" } }, 15000);
      if (!res.ok) continue;
      ok = true;
      for (const r of await res.json()) {
        const a = r.address || {};
        const el = {
          type: r.osm_type,
          id: r.osm_id,
          lat: Number(r.lat),
          lon: Number(r.lon),
          tags: {
            ...(r.extratags || {}),
            name: r.name,
            [r.category]: r.type,
            "addr:street": a.road,
            "addr:city": a.suburb || a.city || a.town || a.village,
          },
        };
        const place = toPlace(el, origin);
        if (place) byId.set(place.id, place);
      }
    } catch {
      // Try the next type.
    }
  }
  if (!ok) throw new Error("OpenStreetMap is busy right now. Please try again in a minute.");
  return [...byId.values()];
}

// Turn a typed place ("Kakkanad, Kochi") into coordinates with Nominatim.
// One request per search, never per keystroke, as its usage policy requires.
export async function geocode(text) {
  const q = text.trim();
  if (!q) throw new Error("Type a town, area or landmark.");
  const key = `geo:${q.toLowerCase()}`;
  const cached = readCache(key);
  if (cached) return cached;

  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error("Couldn't look up that place. Try again in a moment.");
  const [hit] = await res.json();
  if (!hit) throw new Error(`No place called “${q}” found. Try adding the district or city.`);
  const result = { lat: Number(hit.lat), lon: Number(hit.lon), label: hit.display_name.split(",").slice(0, 3).join(",") };
  writeCache(key, result);
  return result;
}

export const directionsUrl = (p) =>
  `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}`;

// One place by its OpenStreetMap id ("node/123"): first from this tab's Nearby results,
// otherwise from Nominatim's lookup endpoint (one request).
export async function lookupPlace(type, id) {
  const key = `${type}/${id}`;
  try {
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (!k?.startsWith(CACHE_PREFIX) || k.includes("geo:")) continue;
      const hit = JSON.parse(sessionStorage.getItem(k) || "null")?.data?.find?.((p) => p.id === key);
      if (hit) return hit;
    }
  } catch {
    // Fall through to the network.
  }

  const letter = { node: "N", way: "W", relation: "R" }[type];
  if (!letter || !/^\d+$/.test(String(id))) throw new Error("That place link looks broken.");
  const url = `https://nominatim.openstreetmap.org/lookup?format=jsonv2&extratags=1&addressdetails=1&osm_ids=${letter}${id}`;
  const res = await fetchWithTimeout(url, { headers: { Accept: "application/json" } }, 15000);
  if (!res.ok) throw new Error("Couldn't load this place right now. Try again in a moment.");
  const [r] = await res.json();
  if (!r) throw new Error("We couldn't find this place on OpenStreetMap.");
  const a = r.address || {};
  const place = toPlace(
    {
      type,
      id: Number(id),
      lat: Number(r.lat),
      lon: Number(r.lon),
      tags: {
        ...(r.extratags || {}),
        name: r.name,
        [r.category]: r.type,
        "addr:street": a.road,
        "addr:city": a.suburb || a.city || a.town || a.village,
      },
    },
    null
  );
  if (!place) throw new Error("This place isn't a restaurant, café or bakery we can show.");
  return place;
}

import { DietTag, GeoPoint, Place } from "@/types";
import { foodKeywordFor, foodPhoto } from "./foodPhotos";

/**
 * API RapidAPI « Worldwide Restaurants » (TripAdvisor) pour alimenter la base de lieux.
 * La clé ne doit JAMAIS être commitée : variable d'env EXPO_PUBLIC_RAPIDAPI_KEY (voir .env).
 *
 * Endpoints utilisés (doc RapidAPI) :
 *   GET /search     — recherche de restaurants (latitude, longitude, radius, limit, offset, language, currency)
 *   GET /detail     — détail d'un restaurant
 *   GET /photos     — photos
 *   GET /reviews    — avis
 *
 * Si la clé est absente ou l'appel échoue, l'appelant retombe sur OpenStreetMap/Overpass puis le mock.
 */
export const RAPIDAPI_HOST =
  process.env.EXPO_PUBLIC_RAPIDAPI_HOST ?? "worldwide-restaurants.p.rapidapi.com";
export const RAPIDAPI_KEY = process.env.EXPO_PUBLIC_RAPIDAPI_KEY ?? "";
export const isRestaurantsApiConfigured = Boolean(RAPIDAPI_KEY);

async function rapidGet(path: string, params: Record<string, string | number>): Promise<any> {
  const url = `https://${RAPIDAPI_HOST}${path}?${new URLSearchParams(
    Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)]))
  ).toString()}`;
  const res = await fetch(url, {
    headers: { "x-rapidapi-host": RAPIDAPI_HOST, "x-rapidapi-key": RAPIDAPI_KEY }
  });
  if (!res.ok) throw new Error(`RapidAPI ${path} ${res.status}`);
  return res.json();
}

function toDietTags(cuisine: string | undefined, raw: any): DietTag[] {
  const c = (cuisine ?? "").toLowerCase();
  const out: DietTag[] = [];
  if (c.includes("vegan")) out.push("vegan");
  if (c.includes("vegetarian")) out.push("vegetarien");
  if (c.includes("halal")) out.push("halal");
  if (c.includes("gluten")) out.push("sans_gluten");
  const diets = raw?.dietary_restrictions ?? raw?.diet ?? "";
  if (String(diets).toLowerCase().includes("halal")) out.push("halal");
  return out;
}

/** Normalise une entrée de l'API (tolérant aux différentes formes de réponse). */
export function rapidItemToPlace(item: any): Place | null {
  const r = item?.restaurant ?? item;
  const name = r?.name ?? item?.name;
  if (!name) return null;
  const lat = Number(r?.latitude ?? r?.location?.latitude ?? item?.latitude);
  const lon = Number(r?.longitude ?? r?.location?.longitude ?? item?.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const addr =
    r?.address ??
    [r?.address_obj?.street, r?.address_obj?.city].filter(Boolean).join(", ") ??
    item?.address ??
    "";
  const photos: string[] = (r?.photos?.pictures ?? r?.photos ?? item?.photos ?? [])
    .map((p: any) => (typeof p === "string" ? p : p?.original?.url ?? p?.url))
    .filter(Boolean);
  const cuisine = r?.cuisine?.[0]?.name ?? r?.cuisines?.[0]?.name ?? item?.cuisine;
  return {
    id: `rapid-${r?.location_id ?? item?.id ?? `${lat},${lon}`}`,
    partnerId: "rapidapi",
    name: String(name),
    type: "restaurant",
    description: r?.description ?? item?.description ?? cuisine ?? "Restaurant",
    address: addr || "Adresse non renseignée",
    location: { latitude: lat, longitude: lon },
    priceRange: Math.min(3, Math.max(1, Number(r?.price_level ?? item?.price_level) || 2)) as 1 | 2 | 3,
    rating: Number(r?.rating ?? item?.rating) || 0,
    ratingCount: Number(r?.num_reviews ?? r?.review_count ?? item?.reviews) || 0,
    photos: photos.length > 0 ? photos : [foodPhoto(foodKeywordFor("restaurant", cuisine), `rapid-${lat}-${lon}`)],
    menu: [],
    dietTags: toDietTags(cuisine, r ?? item),
    phone: r?.phone ?? item?.phone,
    website: r?.website ?? item?.website,
    supportsReservation: Boolean(r?.reserve_url ?? item?.reservable),
    supportsPickup: Boolean(r?.is_pickup_available ?? item?.pickup),
    promo: undefined,
    openingHours: r?.hours ?? item?.hours ?? "Horaires non renseignés",
    baseCrowd: "moderate"
  };
}

/** Recherche de restaurants autour d'un point via RapidAPI. */
export async function searchNearbyRestaurants(
  center: GeoPoint,
  radiusKm: number,
  limit = 30
): Promise<Place[]> {
  const data = await rapidGet("/search", {
    latitude: center.latitude,
    longitude: center.longitude,
    radius: Math.round(radiusKm * 1000),
    limit,
    offset: 0,
    language: "fr",
    currency: "EUR"
  });
  const results = data?.results ?? data?.data ?? [];
  return results
    .map(rapidItemToPlace)
    .filter((p: Place | null): p is Place => p !== null);
}

/** Détail d'un restaurant RapidAPI (id "rapid-<locationId>"). */
export async function fetchRapidPlaceById(rapidId: string): Promise<Place | null> {
  const locationId = rapidId.replace(/^rapid-/, "");
  try {
    const data = await rapidGet("/detail", { locationId, language: "fr", currency: "EUR" });
    return rapidItemToPlace(data);
  } catch {
    return null;
  }
}

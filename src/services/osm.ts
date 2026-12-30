import { DietTag, GeoPoint, Place, PlaceType } from "@/types";
import { foodKeywordFor, foodPhoto } from "./foodPhotos";

/**
 * OpenStreetMap : tuiles pour la carte + données restaurants via Overpass API.
 * Aucun compte ni clé requis. Respecter la tile policy OSM (maxZoom 19, attribution).
 */
export const OSM_TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const OSM_ATTRIBUTION = "© OpenStreetMap contributors";

const OVERPASS_URL =
  process.env.EXPO_PUBLIC_OVERPASS_URL ?? "https://overpass-api.de/api/interpreter";

const AMENITIES = ["restaurant", "fast_food", "cafe", "bakery"];

function amenityToType(tags: Record<string, string>): PlaceType {
  const amenity = tags["amenity"] ?? "restaurant";
  const cuisine = (tags["cuisine"] ?? "").toLowerCase();
  if (amenity === "bakery") return "bakery";
  if (amenity === "cafe") return "cafe";
  if (amenity === "fast_food") {
    if (cuisine.includes("kebab") || cuisine.includes("turkish") || cuisine.includes("shawarma")) return "kebab";
    if (cuisine.includes("salad") || cuisine.includes("bowl")) return "salad_bar";
    return "fast_food";
  }
  if (cuisine.includes("salad") || cuisine.includes("poke") || cuisine.includes("bowl")) return "salad_bar";
  return "restaurant";
}

function cuisineToDietTags(tags: Record<string, string>): DietTag[] {
  const c = `${tags["cuisine"] ?? ""} ${tags["diet:vegan"] ?? ""} ${tags["diet:vegetarian"] ?? ""} ${tags["diet:halal"] ?? ""} ${tags["description"] ?? ""}`.toLowerCase();
  const out: DietTag[] = [];
  if (c.includes("vegan") || tags["diet:vegan"] === "yes") out.push("vegan");
  if (c.includes("vegetarian") || tags["diet:vegetarian"] === "yes") out.push("vegetarien");
  if (c.includes("halal") || tags["diet:halal"] === "yes") out.push("halal");
  if (c.includes("casher") || tags["diet:kosher"] === "yes") out.push("casher");
  if (c.includes("gluten_free") || c.includes("sans gluten") || tags["diet:gluten_free"] === "yes") out.push("sans_gluten");
  if (tags["diet:lactose_free"] === "yes") out.push("sans_lactose");
  if (tags["diet:peanut_free"] === "yes") out.push("sans_arachides");
  return out;
}

function osmAddress(tags: Record<string, string>): string {
  const parts = [
    tags["addr:housenumber"],
    tags["addr:street"],
    tags["addr:postcode"],
    tags["addr:city"]
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : tags["addr:full"] ?? "Adresse non renseignée";
}

export function osmElementToPlace(el: any): Place | null {
  const tags: Record<string, string> = el.tags ?? {};
  const name = tags["name"];
  if (!name) return null;
  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  if (lat == null || lon == null) return null;
  const photoTag = tags["image"] ?? tags["wikimedia_commons"] ?? "";
  return {
    id: `osm-${el.type}-${el.id}`,
    partnerId: "osm",
    name,
    type: amenityToType(tags),
    description: tags["description"] ?? `${tags["amenity"] ?? "restaurant"} — données OpenStreetMap`,
    address: osmAddress(tags),
    location: { latitude: lat, longitude: lon },
    priceRange: 2,
    rating: 0,
    ratingCount: 0,
    // image toujours liée à la nourriture
    photos: [foodPhoto(foodKeywordFor(amenityToType(tags), tags["cuisine"]), `osm-${el.id}`)],
    menu: [],
    dietTags: cuisineToDietTags(tags),
    phone: tags["contact:phone"] ?? tags["phone"],
    website: tags["website"] ?? tags["contact:website"],
    supportsReservation: tags["reservation"] === "required" || tags["reservation"] === "yes" || tags["amenity"] === "restaurant",
    supportsPickup: tags["takeaway"] === "yes" || tags["amenity"] === "fast_food",
    promo: undefined,
    openingHours: tags["opening_hours"] ?? "Horaires non renseignés",
    baseCrowd: "moderate"
  };
}

/** Recherche de lieux autour d'un point via Overpass (OSM). */
export async function fetchOsmPlaces(center: GeoPoint, radiusKm: number, limit = 40): Promise<Place[]> {
  const radiusM = Math.round(radiusKm * 1000);
  const q = `
[out:json][timeout:25];
(
  node["amenity"~"^(${AMENITIES.join("|")})$"](around:${radiusM},${center.latitude},${center.longitude});
  way["amenity"~"^(${AMENITIES.join("|")})$"](around:${radiusM},${center.latitude},${center.longitude});
);
out tags center ${limit};
`;
  const res = await fetch(OVERPASS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `data=${encodeURIComponent(q)}`
  });
  if (!res.ok) throw new Error(`Overpass ${res.status}`);
  const data = await res.json();
  return (data.elements ?? [])
    .map(osmElementToPlace)
    .filter((p: Place | null): p is Place => p !== null);
}

/** Détail d'un lieu OSM à partir de son id Wereat "osm-<type>-<id>". */
export async function fetchOsmPlaceById(osmId: string): Promise<Place | null> {
  const m = /^osm-(node|way)-(\d+)$/.exec(osmId);
  if (!m) return null;
  const q = `[out:json][timeout:15];${m[1]}(${m[2]});out tags center;`;
  const res = await fetch(OVERPASS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `data=${encodeURIComponent(q)}`
  });
  if (!res.ok) return null;
  const data = await res.json();
  const el = data.elements?.[0];
  return el ? osmElementToPlace(el) : null;
}

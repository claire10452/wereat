import {
  Affluence,
  CrowdLevel,
  CrowdReport,
  GeoPoint,
  Place,
  PlaceFilters
} from "@/types";
import { supabase, isSupabaseConfigured } from "./supabaseClient";
import { findMockPlaces, mockDb, nextId, notifyMockChange, onMockChange } from "./mockBackend";
import { haversineKm } from "./location";
import { fetchOsmPlaceById, fetchOsmPlaces } from "./osm";
import { fetchRapidPlaceById, isRestaurantsApiConfigured, searchNearbyRestaurants } from "./restaurantsApi";

const REPORT_WINDOW_MS = 60 * 60 * 1000;

const LEVEL_SCORE: Record<CrowdLevel, number> = { low: 15, moderate: 55, high: 90 };

export function computeAffluence(place: Place, reports: CrowdReport[]): Affluence {
  const now = Date.now();
  const recent = reports.filter(
    (r) => r.placeId === place.id && now - new Date(r.createdAt).getTime() <= REPORT_WINDOW_MS
  );
  let score: number;
  if (recent.length === 0) {
    score = LEVEL_SCORE[place.baseCrowd];
  } else {
    let weighted = 0;
    let weightSum = 0;
    for (const r of recent) {
      const ageMin = (now - new Date(r.createdAt).getTime()) / 60000;
      const w = Math.max(0.2, 1 - ageMin / 60);
      weighted += LEVEL_SCORE[r.level] * w;
      weightSum += w;
    }
    const crowdScore = weighted / weightSum;
    const baseScore = LEVEL_SCORE[place.baseCrowd];
    score = Math.round(crowdScore * 0.7 + baseScore * 0.3);
  }
  const level: CrowdLevel = score < 38 ? "low" : score < 70 ? "moderate" : "high";
  const waitMinutes =
    level === "low" ? Math.round(2 + score / 20) : level === "moderate" ? Math.round(5 + score / 8) : Math.round(15 + score / 3);
  return {
    level,
    score,
    waitMinutes: Math.min(waitMinutes, 60),
    reportsCount: recent.length,
    updatedAt: new Date().toISOString()
  };
}

export function matchesFilters(place: Place, filters: PlaceFilters): boolean {
  if (filters.types.length > 0 && !filters.types.includes(place.type)) return false;
  if (filters.dietTags.length > 0) {
    return filters.dietTags.every((t) => place.dietTags.includes(t));
  }
  return true;
}

export async function fetchPlaces(
  center: GeoPoint,
  radiusKm: number,
  filters: PlaceFilters
): Promise<Place[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("places")
      .select("*")
      .eq("is_active", true);
    if (error) throw error;
    const places = (data ?? []).map(rowToPlace);
    return places
      .filter((p) => haversineKm(center, p.location) <= radiusKm)
      .filter((p) => matchesFilters(p, filters));
  }
  // Chaîne de données live : RapidAPI (si clé configurée) -> OpenStreetMap/Overpass -> mock
  const withinRadius = (list: Place[]) =>
    list
      .filter((p) => haversineKm(center, p.location) <= radiusKm)
      .filter((p) => matchesFilters(p, filters));

  if (isRestaurantsApiConfigured) {
    try {
      const live = await searchNearbyRestaurants(center, radiusKm);
      if (live.length > 0) return withinRadius(live);
    } catch {
      // retombe sur OSM puis le mock
    }
  }
  try {
    const osm = await fetchOsmPlaces(center, radiusKm, 40);
    if (osm.length > 0) return withinRadius(osm);
  } catch {
    // retombe sur le mock
  }
  return withinRadius(findMockPlaces());
}

export async function fetchPlaceById(id: string): Promise<Place | null> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from("places").select("*").eq("id", id).single();
    if (error) return null;
    return rowToPlace(data);
  }
  if (id.startsWith("osm-")) return fetchOsmPlaceById(id);
  if (id.startsWith("rapid-")) return fetchRapidPlaceById(id);
  return findMockPlaces().find((p) => p.id === id) ?? null;
}

export async function reportCrowd(
  placeId: string,
  level: CrowdLevel,
  userId: string,
  location: GeoPoint
): Promise<CrowdReport> {
  const report: CrowdReport = {
    id: nextId("report"),
    placeId,
    userId,
    level,
    location,
    createdAt: new Date().toISOString()
  };
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from("crowd_reports").insert({
      place_id: placeId,
      user_id: userId,
      level,
      latitude: location.latitude,
      longitude: location.longitude
    });
    if (error) throw error;
    return report;
  }
  mockDb.crowdReports.push(report);
  notifyMockChange();
  return report;
}

export async function fetchRecentReports(placeId: string): Promise<CrowdReport[]> {
  const cutoff = new Date(Date.now() - REPORT_WINDOW_MS).toISOString();
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase
      .from("crowd_reports")
      .select("*")
      .eq("place_id", placeId)
      .gte("created_at", cutoff);
    return (data ?? []).map((r: any) => ({
      id: r.id,
      placeId: r.place_id,
      userId: r.user_id,
      level: r.level,
      location: { latitude: r.latitude, longitude: r.longitude },
      createdAt: r.created_at
    }));
  }
  return mockDb.crowdReports.filter(
    (r) => r.placeId === placeId && r.createdAt >= cutoff
  );
}

export function subscribeAffluence(
  placeId: string,
  callback: (reports: CrowdReport[]) => void
): () => void {
  if (isSupabaseConfigured && supabase) {
    const client = supabase;
    const channel = client
      .channel(`affluence:${placeId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "crowd_reports", filter: `place_id=eq.${placeId}` },
        async () => {
          callback(await fetchRecentReports(placeId));
        }
      )
      .subscribe();
    fetchRecentReports(placeId).then(callback);
    return () => {
      client.removeChannel(channel);
    };
  }
  const emit = () => {
    callback(mockDb.crowdReports.filter((r) => r.placeId === placeId));
  };
  emit();
  return onMockChange(emit);
}

function rowToPlace(row: any): Place {
  return {
    id: row.id,
    partnerId: row.partner_id,
    name: row.name,
    type: row.type,
    description: row.description ?? "",
    address: row.address,
    location: { latitude: row.latitude, longitude: row.longitude },
    priceRange: row.price_range,
    rating: row.rating ?? 0,
    ratingCount: row.rating_count ?? 0,
    photos: row.photos ?? [],
    menu: row.menu ?? [],
    dietTags: row.diet_tags ?? [],
    phone: row.phone,
    website: row.website,
    supportsReservation: row.supports_reservation ?? false,
    supportsPickup: row.supports_pickup ?? false,
    promo: row.promo,
    openingHours: row.opening_hours ?? "",
    baseCrowd: row.base_crowd ?? "moderate"
  };
}

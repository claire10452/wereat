import { CrowdLevel, GeoPoint, Visit } from "@/types";
import { supabase, isSupabaseConfigured } from "./supabaseClient";
import { mockDb, nextId, notifyMockChange } from "./mockBackend";
import { awardPoints, POINTS_PER_CROWD_REPORT, POINTS_PER_VALIDATED_VISIT } from "./points";
import { reportCrowd } from "./places";

export async function createVisit(
  userId: string,
  placeId: string,
  location: GeoPoint
): Promise<Visit> {
  const visit: Visit = {
    id: nextId("visit"),
    userId,
    placeId,
    arrivedAt: new Date().toISOString(),
    pointsEarned: 0,
    validated: false
  };
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from("visits").insert({
      user_id: userId,
      place_id: placeId,
      arrived_at: visit.arrivedAt,
      latitude: location.latitude,
      longitude: location.longitude
    });
    if (error) throw error;
    return visit;
  }
  mockDb.visits.push(visit);
  notifyMockChange();
  return visit;
}

export async function validateVisit(
  userId: string,
  placeId: string,
  crowdLevel: CrowdLevel,
  location: GeoPoint
): Promise<{ visit: Visit; points: number }> {
  await reportCrowd(placeId, crowdLevel, userId, location);
  const visit = await createVisit(userId, placeId, location);
  let points = 0;
  points += await awardPoints(
    userId,
    POINTS_PER_VALIDATED_VISIT,
    "Visite validée à l'arrivée",
    placeId
  );
  points = await awardPoints(
    userId,
    POINTS_PER_CROWD_REPORT,
    "Signalement d'affluence",
    placeId
  );
  const validated: Visit = { ...visit, crowdLevel, pointsEarned: points, validated: true };
  if (isSupabaseConfigured && supabase) {
    await supabase
      .from("visits")
      .update({ crowd_level: crowdLevel, points_earned: points, validated: true })
      .eq("id", visit.id);
  } else {
    const idx = mockDb.visits.findIndex((v) => v.id === visit.id);
    if (idx >= 0) mockDb.visits[idx] = validated;
    notifyMockChange();
  }
  return { visit: validated, points };
}

export async function listVisits(userId: string): Promise<Visit[]> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase
      .from("visits")
      .select("*")
      .eq("user_id", userId)
      .order("arrived_at", { ascending: false });
    return (data ?? []).map((v: any) => ({
      id: v.id,
      userId: v.user_id,
      placeId: v.place_id,
      arrivedAt: v.arrived_at,
      crowdLevel: v.crowd_level,
      pointsEarned: v.points_earned,
      validated: v.validated
    }));
  }
  return mockDb.visits
    .filter((v) => v.userId === userId)
    .sort((a, b) => b.arrivedAt.localeCompare(a.arrivedAt));
}

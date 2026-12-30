import { GeoPoint, RouteResult, RouteStep, TravelMode } from "@/types";
import { haversineMeters } from "./location";

const SPEED_MPS: Record<TravelMode, number> = {
  walking: 1.4,
  driving: 8.3,
  transit: 4.2
};

const TRANSIT_FIXED_OVERHEAD_S = 180;

const STREET_NAMES = [
  "Rue de Rivoli",
  "Boulevard Saint-Germain",
  "Rue du Bac",
  "Avenue de l'Opéra",
  "Rue de Rennes",
  "Boulevard Saint-Michel",
  "Rue des Rosiers",
  "Rue de Buci"
];

function makePolyline(origin: GeoPoint, dest: GeoPoint): GeoPoint[] {
  const mid: GeoPoint = {
    latitude: (origin.latitude + dest.latitude) / 2 + 0.0015,
    longitude: (origin.longitude + dest.longitude) / 2 - 0.0012
  };
  const quarter: GeoPoint = {
    latitude: origin.latitude * 0.75 + dest.latitude * 0.25,
    longitude: origin.longitude * 0.75 + dest.longitude * 0.25
  };
  return [origin, quarter, mid, dest];
}

function buildSteps(
  polyline: GeoPoint[],
  mode: TravelMode,
  totalMeters: number,
  totalSeconds: number
): RouteStep[] {
  const streets = [...STREET_NAMES].sort(() => Math.random() - 0.5);
  const steps: RouteStep[] = [];
  steps.push({
    instruction: `Départ : dirigez-vous vers ${streets[0]}`,
    distanceMeters: totalMeters * 0.1,
    durationSeconds: totalSeconds * 0.1,
    maneuver: "depart"
  });
  steps.push({
    instruction: `Tournez à droite dans ${streets[1]}`,
    distanceMeters: totalMeters * 0.35,
    durationSeconds: totalSeconds * 0.35,
    maneuver: "right"
  });
  steps.push({
    instruction: `Continuez tout droit sur ${streets[2]}`,
    distanceMeters: totalMeters * 0.35,
    durationSeconds: totalSeconds * 0.35,
    maneuver: "straight"
  });
  steps.push({
    instruction: `Tournez à gauche dans ${streets[3]}`,
    distanceMeters: totalMeters * 0.15,
    durationSeconds: totalSeconds * 0.15,
    maneuver: "left"
  });
  steps.push({
    instruction: "Vous êtes arrivé à destination",
    distanceMeters: 0,
    durationSeconds: 0,
    maneuver: "arrive"
  });
  return steps;
}

export async function getRoute(
  origin: GeoPoint,
  dest: GeoPoint,
  mode: TravelMode
): Promise<RouteResult> {
  const osrmUrl = process.env.EXPO_PUBLIC_OSRM_URL;
  if (osrmUrl) {
    try {
      const profile = mode === "walking" ? "foot" : mode === "driving" ? "car" : "car";
      const res = await fetch(
        `${osrmUrl}/route/v1/${profile}/${origin.longitude},${origin.latitude};${dest.longitude},${dest.latitude}?overview=full&geometries=geojson&steps=true`
      );
      if (res.ok) {
        const json = await res.json();
        const route = json.routes?.[0];
        if (route) {
          return {
            mode,
            distanceMeters: route.distance,
            durationSeconds: route.duration,
            polyline: route.geometry.coordinates.map(([lng, lat]: [number, number]) => ({
              latitude: lat,
              longitude: lng
            })),
            steps: (route.legs?.[0]?.steps ?? []).map((s: any) => ({
              instruction: s.name ? `${s.maneuver?.type ?? "Continuez"} — ${s.name}` : "Continuez",
              distanceMeters: s.distance,
              durationSeconds: s.duration,
              maneuver: (s.maneuver?.modifier ?? "straight") as RouteStep["maneuver"]
            }))
          };
        }
      }
    } catch {
      // fallback to mock below
    }
  }

  const distanceMeters = haversineMeters(origin, dest) * 1.25;
  const speed = SPEED_MPS[mode];
  const durationSeconds =
    distanceMeters / speed + (mode === "transit" ? TRANSIT_FIXED_OVERHEAD_S : 0);
  const polyline = makePolyline(origin, dest);
  return {
    mode,
    distanceMeters,
    durationSeconds,
    polyline,
    steps: buildSteps(polyline, mode, distanceMeters, durationSeconds)
  };
}

export function distanceToPolylineMeters(p: GeoPoint, polyline: GeoPoint[]): number {
  let best = Number.POSITIVE_INFINITY;
  for (let i = 0; i < polyline.length - 1; i++) {
    best = Math.min(best, pointToSegmentMeters(p, polyline[i], polyline[i + 1]));
  }
  return best;
}

function pointToSegmentMeters(p: GeoPoint, a: GeoPoint, b: GeoPoint): number {
  const midLat = (a.latitude + b.latitude) / 2;
  const x = (p.longitude - a.longitude) * Math.cos((midLat * Math.PI) / 180) * 111320;
  const y = (p.latitude - a.latitude) * 110540;
  const x1 = 0;
  const y1 = 0;
  const x2 = (b.longitude - a.longitude) * Math.cos((midLat * Math.PI) / 180) * 111320;
  const y2 = (b.latitude - a.latitude) * 110540;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((x - x1) * dx + (y - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;
  return Math.sqrt((x - projX) ** 2 + (y - projY) ** 2);
}

export const DETOUR_THRESHOLD_METERS = 35;

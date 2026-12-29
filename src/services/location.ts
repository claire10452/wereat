import * as Location from "expo-location";
import { AddressSuggestion, GeoPoint } from "@/types";
import { ADDRESS_SUGGESTIONS, DEFAULT_CENTER } from "@/data/mock";

export async function requestForegroundPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === "granted";
}

export async function requestBackgroundPermission(): Promise<boolean> {
  const { status } = await Location.requestBackgroundPermissionsAsync();
  return status === "granted";
}

export async function getCurrentPosition(): Promise<GeoPoint> {
  const granted = await requestForegroundPermission();
  if (!granted) return DEFAULT_CENTER;
  const pos = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced
  });
  return { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
}

export async function watchPosition(
  callback: (p: GeoPoint) => void
): Promise<() => void> {
  const sub = await Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.High,
      timeInterval: 3000,
      distanceInterval: 5
    },
    (pos) => {
      callback({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
    }
  );
  return () => sub.remove();
}

export function haversineMeters(a: GeoPoint, b: GeoPoint): number {
  const R = 6371000;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLng = ((b.longitude - a.longitude) * Math.PI) / 180;
  const lat1 = (a.latitude * Math.PI) / 180;
  const lat2 = (b.latitude * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function haversineKm(a: GeoPoint, b: GeoPoint): number {
  return haversineMeters(a, b) / 1000;
}

export function formatDistance(km: number): string {
  if (km < 0.95) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

export function formatDuration(seconds: number): string {
  const min = Math.round(seconds / 60);
  if (min < 1) return "< 1 min";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  return `${h} h ${String(min % 60).padStart(2, "0")}`;
}

export function searchAddresses(query: string): AddressSuggestion[] {
  const q = query.trim().toLowerCase();
  if (!q) return ADDRESS_SUGGESTIONS;
  return ADDRESS_SUGGESTIONS.filter(
    (s) =>
      s.label.toLowerCase().includes(q) || s.subLabel.toLowerCase().includes(q)
  );
}

export function geocodeLabel(label: string): GeoPoint {
  const found = ADDRESS_SUGGESTIONS.find(
    (s) => s.label.toLowerCase() === label.toLowerCase()
  );
  if (found) return found.location;
  let hash = 0;
  for (const c of label) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  return {
    latitude: DEFAULT_CENTER.latitude + ((hash % 1000) / 1000 - 0.5) * 0.02,
    longitude: DEFAULT_CENTER.longitude + (((hash >> 10) % 1000) / 1000 - 0.5) * 0.02
  };
}

export const ARRIVAL_RADIUS_METERS = 60;

export class ArrivalWatcher {
  private stopWatch: (() => void) | null = null;
  private arrived = false;

  constructor(
    private target: GeoPoint,
    private onArrive: () => void,
    private radiusMeters: number = ARRIVAL_RADIUS_METERS
  ) {}

  async start(): Promise<void> {
    const granted = await requestForegroundPermission();
    if (!granted) return;
    this.stopWatch = await watchPosition((p) => {
      if (this.arrived) return;
      if (haversineMeters(p, this.target) <= this.radiusMeters) {
        this.arrived = true;
        this.stop();
        this.onArrive();
      }
    });
  }

  stop(): void {
    this.stopWatch?.();
    this.stopWatch = null;
  }
}

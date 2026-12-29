import { useCallback, useEffect, useState } from "react";
import { GeoPoint, Place } from "@/types";
import { fetchPlaces } from "@/services/places";
import { useAppStore } from "@/store/appStore";

export function useNearbyPlaces(radiusKm = 3) {
  const center = useAppStore((s) => s.center);
  const filters = useAppStore((s) => s.filters);
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchPlaces(center as GeoPoint, radiusKm, filters);
      setPlaces(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, [center, filters, radiusKm]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { places, loading, error, refresh };
}

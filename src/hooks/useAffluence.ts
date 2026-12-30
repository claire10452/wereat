import { useEffect, useState } from "react";
import { Affluence, Place } from "@/types";
import { computeAffluence, fetchRecentReports, subscribeAffluence } from "@/services/places";

export function useAffluence(place: Place | null): Affluence | null {
  const [affluence, setAffluence] = useState<Affluence | null>(null);

  useEffect(() => {
    if (!place) {
      setAffluence(null);
      return;
    }
    let active = true;
    const recompute = async () => {
      const reports = await fetchRecentReports(place.id);
      if (active) setAffluence(computeAffluence(place, reports));
    };
    recompute();
    const unsub = subscribeAffluence(place.id, () => {
      recompute();
    });
    return () => {
      active = false;
      unsub();
    };
  }, [place?.id]);

  return affluence;
}

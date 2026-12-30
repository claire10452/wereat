import React, { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as Speech from "expo-speech";
import { AppStackParamList } from "@/navigation/types";
import { palette, radius, shadows, spacing, typography, useAppColors } from "@/theme";
import { useAppStore } from "@/store/appStore";
import { useAuthStore } from "@/store/authStore";
import { fetchPlaceById } from "@/services/places";
import { getRoute, distanceToPolylineMeters, DETOUR_THRESHOLD_METERS } from "@/services/routing";
import { getCurrentPosition, watchPosition, haversineMeters, formatDistance, formatDuration, ArrivalWatcher } from "@/services/location";
import { sendLocalNotification } from "@/services/notifications";
import { Place, RouteResult, TravelMode, TRAVEL_MODE_META, GeoPoint } from "@/types";

type Props = NativeStackScreenProps<AppStackParamList, "NavigationMode">;

const MANEUVER_ICON: Record<string, string> = {
  left: "⬅️",
  right: "➡️",
  straight: "⬆️",
  "u-turn": "↩️",
  depart: "🚩",
  arrive: "🏁"
};

export function NavigationModeScreen({ route, navigation }: Props) {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const stopNavigation = useAppStore((s) => s.stopNavigation);
  const showArrivalPrompt = useAppStore((s) => s.showArrivalPrompt);
  const session = useAuthStore((s) => s.session);
  const { placeId, mode } = route.params;

  const [place, setPlace] = useState<Place | null>(null);
  const [routeResult, setRouteResult] = useState<RouteResult | null>(null);
  const [position, setPosition] = useState<GeoPoint | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [arrived, setArrived] = useState(false);
  const [recalculating, setRecalculating] = useState(false);

  const mapRef = useRef<MapView>(null);
  const watcherRef = useRef<ArrivalWatcher | null>(null);
  const lastSpokenRef = useRef(-1);
  const routeRef = useRef<RouteResult | null>(null);
  routeRef.current = routeResult;

  const recalculate = async (from: GeoPoint) => {
    if (!place) return;
    setRecalculating(true);
    try {
      const r = await getRoute(from, place.location, mode);
      setRouteResult(r);
      setStepIndex(0);
      lastSpokenRef.current = -1;
    } finally {
      setRecalculating(false);
    }
  };

  useEffect(() => {
    fetchPlaceById(placeId).then(setPlace);
  }, [placeId]);

  useEffect(() => {
    let stopWatch: (() => void) | null = null;
    let cancelled = false;
    (async () => {
      const origin = await getCurrentPosition();
      if (cancelled) return;
      setPosition(origin);
      const dest = await fetchPlaceById(placeId);
      if (!dest || cancelled) return;
      const r = await getRoute(origin, dest.location, mode);
      if (cancelled) return;
      setRouteResult(r);
      mapRef.current?.animateToRegion(
        { latitude: origin.latitude, longitude: origin.longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 },
        800
      );

      watcherRef.current = new ArrivalWatcher(dest.location, async () => {
        if (cancelled || !session) return;
        setArrived(true);
        stopNavigation();
        await sendLocalNotification(
          "Arrivé chez " + dest.name + " 🎉",
          "Ouff, enfin arrivé ! Alors c'est comment sur place ?"
        );
        showArrivalPrompt({ placeId: dest.id, placeName: dest.name });
        navigation.navigate("Main", { screen: "Carte" });
      });
      await watcherRef.current.start();

      stopWatch = await watchPosition((p) => {
        if (cancelled) return;
        setPosition(p);
        const current = routeRef.current;
        if (!current) return;
        if (distanceToPolylineMeters(p, current.polyline) > DETOUR_THRESHOLD_METERS && !recalculating) {
          recalculate(p);
        }
        const remaining = haversineMeters(p, current.polyline[current.polyline.length - 1]);
        const total = current.steps.length;
        const idx = Math.min(total - 1, Math.floor((1 - remaining / Math.max(1, current.distanceMeters)) * total));
        setStepIndex((prev) => (idx > prev ? idx : prev));
      });
    })();
    return () => {
      cancelled = true;
      stopWatch?.();
      watcherRef.current?.stop();
      Speech.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placeId, mode]);

  const step = routeResult?.steps[stepIndex];

  useEffect(() => {
    if (step && stepIndex !== lastSpokenRef.current && step.maneuver !== "arrive") {
      lastSpokenRef.current = stepIndex;
      Speech.speak(step.instruction, { language: "fr-FR", rate: 1.0 });
    }
  }, [step, stepIndex]);

  const remainingMeters = useMemo(() => {
    if (!position || !routeResult) return null;
    const dest = routeResult.polyline[routeResult.polyline.length - 1];
    return haversineMeters(position, dest);
  }, [position, routeResult]);

  const quit = () => {
    stopNavigation();
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        showsUserLocation
        followsUserLocation
        onPress={undefined}
      >
        {place ? (
          <Marker coordinate={place.location} title={place.name}>
            <View style={[styles.destPin, { backgroundColor: palette.red }]}>
              <Text style={{ fontSize: 18 }}>{TRAVEL_MODE_META[mode].icon}</Text>
            </View>
          </Marker>
        ) : null}
        {routeResult ? (
          <Polyline
            coordinates={routeResult.polyline}
            strokeColor={palette.orange}
            strokeWidth={7}
            lineCap="round"
          />
        ) : null}
      </MapView>

      <View style={[styles.stepBanner, shadows.card]}>
        <Text style={{ fontSize: 30 }}>{step ? MANEUVER_ICON[step.maneuver] ?? "⬆️" : "🧭"}</Text>
        <View style={{ flex: 1 }}>
          <Text style={[typography.h3, { color: colors.text }]} numberOfLines={2}>
            {step?.instruction ?? "Calcul de l'itinéraire…"}
          </Text>
          {step && step.distanceMeters > 0 ? (
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              dans {formatDistance(step.distanceMeters / 1000)}
            </Text>
          ) : null}
        </View>
        <Pressable onPress={quit} style={styles.closeBtn}>
          <Text style={{ color: "#fff", fontWeight: "900" }}>✕</Text>
        </Pressable>
      </View>

      <View style={[styles.etaCard, { backgroundColor: colors.card }, shadows.card]}>
        <View style={{ alignItems: "center" }}>
          <Text style={{ fontSize: 26 }}>{TRAVEL_MODE_META[mode].icon}</Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>{TRAVEL_MODE_META[mode].label}</Text>
        </View>
        <View style={{ flex: 1, alignItems: "center" }}>
          <Text style={[typography.h1, { color: palette.orangeDark }]}>
            {routeResult ? formatDuration(routeResult.durationSeconds) : "…"}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {routeResult ? formatDistance(routeResult.distanceMeters / 1000) : ""}
            {remainingMeters !== null ? ` · reste ${formatDistance(remainingMeters / 1000)}` : ""}
          </Text>
          {recalculating ? (
            <Text style={[typography.small, { color: palette.orange }]}>Recalcul de l'itinéraire…</Text>
          ) : null}
        </View>
        <View style={{ alignItems: "center" }}>
          <Text style={{ fontSize: 22 }}>🏁</Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {arrived ? "Arrivé !" : place?.name ?? ""}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  stepBanner: {
    position: "absolute",
    top: 56,
    left: spacing.l,
    right: spacing.l,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.m,
    backgroundColor: "#fff",
    borderRadius: radius.l,
    padding: spacing.l
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: palette.red,
    alignItems: "center",
    justifyContent: "center"
  },
  etaCard: {
    position: "absolute",
    bottom: 36,
    left: spacing.l,
    right: spacing.l,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: radius.l,
    padding: spacing.l
  },
  destPin: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#fff"
  }
});

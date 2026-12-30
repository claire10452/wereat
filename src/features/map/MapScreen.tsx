import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";
import MapView, { Circle, Marker, Region, UrlTile } from "react-native-maps";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppStackParamList, MainTabsParamList } from "@/navigation/types";
import { CompositeScreenProps } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  palette,
  radius,
  shadows,
  spacing,
  typography,
  useAppColors
} from "@/theme";
import { useAppStore } from "@/store/appStore";
import { useAuthStore } from "@/store/authStore";
import { useNearbyPlaces } from "@/hooks/useNearbyPlaces";
import { SearchBar } from "@/components/SearchBar";
import { FilterChips } from "@/components/FilterChips";
import { SegmentedControl } from "@/components/SegmentedControl";
import { BottomSheet } from "@/components/BottomSheet";
import { CrowdBadge } from "@/components/CrowdBadge";
import { PriceRangeLabel, RatingStars } from "@/components/bits";
import { Button } from "@/components/Button";
import { PLACE_TYPE_META, GeoPoint } from "@/types";
import { formatDistance, getCurrentPosition, haversineKm } from "@/services/location";
import { useAffluence } from "@/hooks/useAffluence";
import { fetchPlaceById } from "@/services/places";
import { OSM_ATTRIBUTION, OSM_TILE_URL } from "@/services/osm";
import { Place } from "@/types";

type Props = CompositeScreenProps<
  NativeStackScreenProps<MainTabsParamList, "Carte">,
  NativeStackScreenProps<AppStackParamList>
>;

export function MapScreen({ navigation }: Props) {
  const mode = useAppStore((s) => s.themeMode);
  const colors = useAppColors(mode);
  const center = useAppStore((s) => s.center);
  const locationLabel = useAppStore((s) => s.locationLabel);
  const isGroupMode = useAppStore((s) => s.isGroupMode);
  const setGroupMode = useAppStore((s) => s.setGroupMode);
  const selectedPlaceId = useAppStore((s) => s.selectedPlaceId);
  const setSelectedPlaceId = useAppStore((s) => s.setSelectedPlaceId);
  const requestAddressPick = useAppStore((s) => s.requestAddressPick);
  const session = useAuthStore((s) => s.session);
  const hasOnboarded = session?.profile.hasOnboarded ?? false;

  const { places, loading } = useNearbyPlaces(4);
  const [userPos, setUserPos] = useState<GeoPoint | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const affluence = useAffluence(selectedPlace);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    getCurrentPosition().then(setUserPos).catch(() => null);
  }, []);

  useEffect(() => {
    if (!hasOnboarded) {
      navigation.navigate("LocationChoice");
    }
  }, [hasOnboarded, navigation]);

  useEffect(() => {
    if (selectedPlaceId) {
      fetchPlaceById(selectedPlaceId).then((p) => setSelectedPlace(p));
    } else {
      setSelectedPlace(null);
    }
  }, [selectedPlaceId]);

  const region: Region = useMemo(
    () => ({
      latitude: center.latitude,
      longitude: center.longitude,
      latitudeDelta: 0.03,
      longitudeDelta: 0.03
    }),
    [center]
  );

  const openAddressPicker = () => {
    requestAddressPick((a) => {
      useAppStore.getState().setCenter(a.location);
      useAppStore.getState().setLocationLabel(a.label);
      mapRef.current?.animateToRegion(
        { latitude: a.location.latitude, longitude: a.location.longitude, latitudeDelta: 0.03, longitudeDelta: 0.03 },
        600
      );
    });
    navigation.navigate("SearchAddress");
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={region}
        showsUserLocation
        showsMyLocationButton={false}
        onPress={() => setSelectedPlaceId(null)}
      >
        {/* Carte OpenStreetMap (tuiles OSM superposées) */}
        <UrlTile urlTemplate={OSM_TILE_URL} maximumZ={19} flipY={false} tileSize={256} />
        {places.map((p) => {
          const meta = PLACE_TYPE_META[p.type];
          const selected = p.id === selectedPlaceId;
          return (
            <React.Fragment key={p.id}>
              {/* Chaque restaurant est représenté par un rond coloré selon son type */}
              <Circle
                center={p.location}
                radius={selected ? 130 : 80}
                fillColor={`${meta.color}${selected ? "59" : "40"}`}
                strokeColor={selected ? palette.red : meta.color}
                strokeWidth={selected ? 3.5 : 2}
              />
              <Marker
                coordinate={p.location}
                anchor={{ x: 0.5, y: 0.5 }}
                onPress={() => setSelectedPlaceId(p.id)}
              >
                <View
                  style={[
                    styles.dot,
                    {
                      backgroundColor: selected ? palette.red : meta.color,
                      width: selected ? 20 : 13,
                      height: selected ? 20 : 13
                    }
                  ]}
                >
                  <Text style={{ fontSize: selected ? 11 : 8 }}>{meta.icon}</Text>
                </View>
              </Marker>
            </React.Fragment>
          );
        })}
      </MapView>

      <Text style={styles.osmAttr}>{OSM_ATTRIBUTION}</Text>

      <SafeAreaView edges={["top"]} style={styles.overlay}>
        <Text style={[typography.h1, { color: colors.text, marginBottom: spacing.s, marginLeft: spacing.xs }]}>
          Quel vibe aujourd'hui ? 🔥
        </Text>
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <SearchBar
              editable={false}
              value={locationLabel}
              onPress={openAddressPicker}
              rightIcon="📍"
            />
          </View>
          <Pressable
            onPress={() => navigation.navigate("GroupSession")}
            style={[styles.groupBtn, { backgroundColor: isGroupMode ? palette.orange : colors.card }, shadows.soft]}
          >
            <Text style={{ fontSize: 18 }}>{isGroupMode ? "👥" : "🧍"}</Text>
          </Pressable>
        </View>

        <SegmentedControl
          options={[
            { value: "solo", label: "Mode Solo", icon: "🧍" },
            { value: "group", label: "Mode Groupe", icon: "👥" }
          ]}
          value={isGroupMode ? "group" : "solo"}
          onChange={(v) => setGroupMode(v === "group")}
        />

        <FilterChips />
      </SafeAreaView>

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={palette.red} size="large" />
        </View>
      ) : null}

      <BottomSheet
        visible={selectedPlace !== null}
        onClose={() => setSelectedPlaceId(null)}
        height={250}
      >
        {selectedPlace ? (
          <View style={{ paddingHorizontal: spacing.l, gap: spacing.s }}>
            <View style={styles.sheetRow}>
              <View style={{ flex: 1 }}>
                <Text style={[typography.h2, { color: colors.text }]} numberOfLines={1}>
                  {selectedPlace.name}
                </Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  {PLACE_TYPE_META[selectedPlace.type].icon}{" "}
                  {PLACE_TYPE_META[selectedPlace.type].label} · <PriceRangeLabel range={selectedPlace.priceRange} />
                  {"  ·  "}
                  <RatingStars rating={selectedPlace.rating} />
                </Text>
              </View>
              {affluence ? (
                <CrowdBadge level={affluence.level} score={affluence.score} size="s" showGauge={false} />
              ) : null}
            </View>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              📍 {formatDistance(haversineKm(center, selectedPlace.location))}
              {affluence ? ` · attente estimée ~${affluence.waitMinutes} min` : ""}
            </Text>
            <View style={styles.sheetActions}>
              <Button
                title="Voir la fiche"
                variant="outline"
                size="m"
                onPress={() => navigation.navigate("PlaceDetail", { placeId: selectedPlace.id })}
                style={{ flex: 1 }}
              />
              <Button
                title="Y aller 🚀"
                size="m"
                icon="🧭"
                onPress={() => navigation.navigate("PlaceDetail", { placeId: selectedPlace.id })}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        ) : null}
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  dot: {
    borderRadius: 999,
    borderWidth: 2,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    ...shadows.soft
  },
  osmAttr: {
    position: "absolute",
    bottom: 4,
    right: 6,
    fontSize: 9,
    color: "rgba(0,0,0,0.55)",
    backgroundColor: "rgba(255,255,255,0.7)",
    paddingHorizontal: 4,
    borderRadius: 4,
    zIndex: 1
  },
  container: { flex: 1 },
  overlay: { position: "absolute", top: 0, left: 0, right: 0, gap: spacing.s, paddingHorizontal: spacing.l },
  topRow: { flexDirection: "row", gap: spacing.s, alignItems: "center" },
  groupBtn: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center"
  },
  loading: {
    position: "absolute",
    bottom: 100,
    alignSelf: "center",
    backgroundColor: "rgba(255,255,255,0.9)",
    padding: spacing.m,
    borderRadius: radius.pill
  },
  pin: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff"
  },
  pinSelected: { width: 44, height: 44, borderColor: palette.orange, borderWidth: 3 },
  sheetRow: { flexDirection: "row", alignItems: "flex-start", gap: spacing.m },
  sheetActions: { flexDirection: "row", gap: spacing.s, marginTop: spacing.s }
});

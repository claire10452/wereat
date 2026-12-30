import React, { useEffect, useMemo, useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppStackParamList } from "@/navigation/types";
import {
  palette,
  radius,
  shadows,
  spacing,
  typography,
  useAppColors
} from "@/theme";
import { useAppStore } from "@/store/appStore";
import { fetchPlaceById } from "@/services/places";
import { getRoute } from "@/services/routing";
import { formatDistance, formatDuration, haversineKm } from "@/services/location";
import { useAffluence } from "@/hooks/useAffluence";
import { PhotoCarousel } from "@/components/PhotoCarousel";
import { CrowdBadge } from "@/components/CrowdBadge";
import { Button } from "@/components/Button";
import { Chip } from "@/components/Chip";
import { BottomSheet } from "@/components/BottomSheet";
import { PriceRangeLabel, RatingStars, SectionTitle } from "@/components/bits";
import { photoSource } from "@/services/foodPhotos";
import { ProductInfoModal } from "@/components/ProductInfoModal";
import {
  DIET_TAG_META,
  Place,
  RouteResult,
  TRAVEL_MODE_META,
  TravelMode
} from "@/types";

type Props = NativeStackScreenProps<AppStackParamList, "PlaceDetail">;

export function PlaceDetailScreen({ route, navigation }: Props) {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const center = useAppStore((s) => s.center);
  const startNavigation = useAppStore((s) => s.startNavigation);
  const { placeId } = route.params;
  const [place, setPlace] = useState<Place | null>(null);
  const [showGoSheet, setShowGoSheet] = useState(false);
  const [infoItem, setInfoItem] = useState<string | null>(null);
  const [routes, setRoutes] = useState<Record<TravelMode, RouteResult | null>>({
    walking: null,
    driving: null,
    transit: null
  });
  const affluence = useAffluence(place);

  useEffect(() => {
    fetchPlaceById(placeId).then(setPlace);
  }, [placeId]);

  useEffect(() => {
    if (!showGoSheet || !place) return;
    (Object.keys(TRAVEL_MODE_META) as TravelMode[]).forEach((mode) => {
      getRoute(center, place.location, mode).then((r) =>
        setRoutes((prev) => ({ ...prev, [mode]: r }))
      );
    });
  }, [showGoSheet, place, center]);

  const menuCategories = useMemo(() => {
    if (!place) return [];
    const cats = new Set(place.menu.map((m) => m.category));
    return [...cats];
  }, [place]);

  if (!place) return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} />;

  const distanceKm = haversineKm(center, place.location);

  const startTrip = (mode: TravelMode) => {
    setShowGoSheet(false);
    startNavigation(place.id, place.name, mode);
    navigation.navigate("NavigationMode", { placeId: place.id, mode });
  };

  const sharePlace = () => {
    Share.share({
      message: `🍽️ ${place.name} sur Wereat — ${place.address}. Affluence live et itinéraire intégrés ! wereat.app/p/${place.id}`
    }).catch(() => null);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View>
          <PhotoCarousel photos={place.photos} height={250} />
          <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={{ fontSize: 18, color: "#fff", fontWeight: "800" }}>←</Text>
          </Pressable>
        </View>

        <View style={{ padding: spacing.l, gap: spacing.m }}>
          {place.promo ? (
            <View style={[styles.promo, shadows.soft]}>
              <Image source={photoSource(place.promo.imageUrl)} style={styles.promoImg} />
              <View style={{ flex: 1 }}>
                <Text style={[typography.small, { color: palette.orangeDark }]}>🔥 OFFRE DU PARTENAIRE</Text>
                <Text style={[typography.h3, { color: colors.text }]}>{place.promo.title}</Text>
                <Text style={[typography.caption, { color: colors.textMuted }]} numberOfLines={2}>
                  {place.promo.description}
                </Text>
              </View>
            </View>
          ) : null}

          <View style={styles.rowBetween}>
            <Text style={[typography.h1, { color: colors.text, flex: 1 }]}>{place.name}</Text>
            <PriceRangeLabel range={place.priceRange} />
          </View>
          <View style={styles.rowBetween}>
            <RatingStars rating={place.rating} count={place.ratingCount} />
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              📍 {formatDistance(distanceKm)} · {place.openingHours}
            </Text>
          </View>
          <Text style={[typography.body, { color: colors.textMuted }]}>{place.address}</Text>

          <View style={styles.chipsRow}>
            {place.dietTags.map((t) => (
              <Chip key={t} label={DIET_TAG_META[t].label} icon={DIET_TAG_META[t].icon} selected={false} onPress={() => {}} />
            ))}
          </View>

          <View style={[styles.affluenceCard, { backgroundColor: colors.surface }]}>
            <View style={styles.rowBetween}>
              <Text style={[typography.h3, { color: colors.text }]}>Affluence live ⚡</Text>
              {affluence ? (
                <CrowdBadge level={affluence.level} score={affluence.score} waitMinutes={affluence.waitMinutes} />
              ) : null}
            </View>
            {affluence && affluence.waitMinutes > 0 ? (
              <Text style={[typography.caption, { color: palette.orangeDark, fontWeight: "800" }]}>
                ⏱️ Attente estimée : {affluence.waitMinutes}–{affluence.waitMinutes + 3} min
              </Text>
            ) : null}
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Basé sur {affluence?.reportsCount ?? 0} signalement(s) récents + données du lieu.
            </Text>
          </View>

          <View>
            <SectionTitle title="Menu" />
            {menuCategories.map((cat) => (
              <View key={cat} style={{ marginBottom: spacing.m }}>
                <Text style={[typography.caption, { color: palette.red, fontWeight: "800", marginBottom: 6 }]}>
                  {cat.toUpperCase()}
                </Text>
                {place.menu
                  .filter((m) => m.category === cat)
                  .map((m) => (
                    <View key={m.id} style={[styles.menuItem, { borderColor: colors.border }]}>
                      <View style={{ flex: 1 }}>
                        <Text style={[typography.bodyBold, { color: colors.text }]}>
                          {m.name} {!m.available ? <Text style={{ color: palette.red }}>(épuisé)</Text> : null}
                        </Text>
                        <Text style={[typography.caption, { color: colors.textMuted }]} numberOfLines={2}>
                          {m.description}
                        </Text>
                      </View>
                      <View style={{ alignItems: "flex-end", gap: 2 }}>
                        <Text style={[typography.bodyBold, { color: palette.orangeDark }]}>
                          {m.price.toFixed(2)} €
                        </Text>
                        <Pressable onPress={() => setInfoItem(m.name)} hitSlop={6}>
                          <Text style={[typography.caption, { color: palette.red, fontWeight: "800" }]}>
                            ℹ️ infos produit
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  ))}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <SafeAreaView edges={["bottom"]} style={[styles.actions, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <View style={styles.actionsRow}>
          {place.supportsReservation ? (
            <Pressable style={[styles.miniBtn, { borderColor: palette.orange }]} onPress={() => {}}>
              <Text style={{ fontSize: 18 }}>🪑</Text>
              <Text style={[typography.small, { color: palette.orangeDark }]}>Réserver</Text>
            </Pressable>
          ) : null}
          {place.supportsPickup ? (
            <Pressable style={[styles.miniBtn, { borderColor: palette.red }]} onPress={() => {}}>
              <Text style={{ fontSize: 18 }}>🛍️</Text>
              <Text style={[typography.small, { color: palette.red }]}>Commander</Text>
            </Pressable>
          ) : null}
          <Pressable style={[styles.miniBtn, { borderColor: colors.border }]} onPress={sharePlace}>
            <Text style={{ fontSize: 18 }}>🔗</Text>
            <Text style={[typography.small, { color: colors.textMuted }]}>Partager</Text>
          </Pressable>
          <Button title="Y aller 🧭" icon="🚀" onPress={() => setShowGoSheet(true)} style={{ flex: 1 }} />
        </View>
      </SafeAreaView>

      <ProductInfoModal
        visible={infoItem !== null}
        itemName={infoItem ?? ""}
        onClose={() => setInfoItem(null)}
      />

      <BottomSheet visible={showGoSheet} onClose={() => setShowGoSheet(false)} height={330}>
        <View style={{ paddingHorizontal: spacing.l, gap: spacing.m }}>
          <Text style={[typography.h2, { color: colors.text }]}>Y aller à {place.name}</Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            📍 {formatDistance(distanceKm)} depuis ta position
          </Text>
          {(["walking", "driving", "transit"] as TravelMode[]).map((mode) => {
            const meta = TRAVEL_MODE_META[mode];
            const r = routes[mode];
            return (
              <Pressable
                key={mode}
                onPress={() => startTrip(mode)}
                style={[styles.modeRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <Text style={{ fontSize: 24 }}>{meta.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.bodyBold, { color: colors.text }]}>{meta.label}</Text>
                  <Text style={[typography.caption, { color: colors.textMuted }]}>
                    {r
                      ? `${formatDistance(r.distanceMeters / 1000)} · ${formatDuration(r.durationSeconds)}`
                      : "Calcul de l'itinéraire…"}
                  </Text>
                </View>
                <Text style={{ color: palette.red, fontWeight: "900" }}>▶</Text>
              </Pressable>
            );
          })}
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  backBtn: {
    position: "absolute",
    top: 48,
    left: spacing.l,
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center"
  },
  promo: {
    flexDirection: "row",
    gap: spacing.m,
    backgroundColor: palette.orangeSoft,
    borderRadius: radius.l,
    padding: spacing.m,
    alignItems: "center"
  },
  promoImg: { width: 64, height: 64, borderRadius: radius.m },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.s },
  affluenceCard: { borderRadius: radius.l, padding: spacing.l, gap: 6 },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.m,
    paddingVertical: spacing.s,
    borderBottomWidth: 1
  },
  actions: { position: "absolute", bottom: 0, left: 0, right: 0, padding: spacing.l, borderTopWidth: 1 },
  actionsRow: { flexDirection: "row", gap: spacing.s, alignItems: "center" },
  miniBtn: {
    borderWidth: 2,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    alignItems: "center"
  },
  modeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.m,
    padding: spacing.l,
    borderRadius: radius.l,
    borderWidth: 1.5
  }
});

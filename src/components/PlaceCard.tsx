import React from "react";
import { foodKeywordFor, foodPhoto, photoSource } from "@/services/foodPhotos";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Affluence, Place, PLACE_TYPE_META } from "@/types";
import { radius, shadows, spacing, typography, useAppColors } from "@/theme";
import { useAppStore } from "@/store/appStore";
import { CrowdBadge } from "./CrowdBadge";
import { PriceRangeLabel, RatingStars } from "./bits";
import { formatDistance } from "@/services/location";

interface Props {
  place: Place;
  affluence?: Affluence | null;
  distanceKm?: number;
  onPress: () => void;
}

export function PlaceCard({ place, affluence, distanceKm, onPress }: Props) {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const meta = PLACE_TYPE_META[place.type];
  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, { backgroundColor: colors.card }, shadows.card]}
    >
      <Image
        source={photoSource(place.photos[0] ?? foodPhoto(foodKeywordFor(place.type), place.id))}
        style={styles.photo}
      />
      {place.promo ? (
        <View style={styles.promoTag}>
          <Text style={[typography.small, { color: "#fff" }]}>🔥 PROMO</Text>
        </View>
      ) : null}
      <View style={styles.body}>
        <View style={styles.rowBetween}>
          <Text style={[typography.h3, { color: colors.text, flex: 1 }]} numberOfLines={1}>
            {place.name}
          </Text>
          <PriceRangeLabel range={place.priceRange} />
        </View>
        <View style={styles.rowBetween}>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {meta.icon} {meta.label}
            {distanceKm !== undefined ? ` · 📍 ${formatDistance(distanceKm)}` : ""}
          </Text>
          <RatingStars rating={place.rating} count={place.ratingCount} />
        </View>
        {affluence ? (
          <View style={styles.crowdRow}>
            <CrowdBadge
              level={affluence.level}
              score={affluence.score}
              waitMinutes={affluence.waitMinutes}
              size="s"
            />
            <Text style={[typography.small, { color: colors.textMuted }]}>
              {affluence.reportsCount} signalement(s) · ~{affluence.waitMinutes} min
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.l,
    overflow: "hidden",
    marginHorizontal: spacing.l,
    marginBottom: spacing.l
  },
  photo: { width: "100%", height: 150 },
  promoTag: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(232,51,42,0.95)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999
  },
  body: { padding: spacing.m, gap: 6 },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8
  },
  crowdRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 2 }
});

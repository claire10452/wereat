import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { palette, spacing, typography } from "@/theme";
import { PriceRange } from "@/types";

export function PriceRangeLabel({ range }: { range: PriceRange }) {
  return (
    <Text style={[typography.caption, { color: palette.orange, fontWeight: "800" }]}>
      {"€".repeat(range)}
      <Text style={{ color: "#D8D2CB" }}>{"€".repeat(3 - range)}</Text>
    </Text>
  );
}

export function RatingStars({ rating, count }: { rating: number; count?: number }) {
  return (
    <View style={styles.row}>
      <Text style={styles.star}>★</Text>
      <Text style={[typography.caption, { fontWeight: "800" }]}>{rating.toFixed(1)}</Text>
      {count !== undefined ? (
        <Text style={[typography.caption, { color: palette.gray500 }]}>({count})</Text>
      ) : null}
    </View>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={typography.h2}>{title}</Text>
      {action ? (
        <Text onPress={onAction} style={[typography.caption, { color: palette.red, fontWeight: "800" }]}>
          {action}
        </Text>
      ) : null}
    </View>
  );
}

export function EmptyState({ icon, title, subtitle }: { icon: string; title: string; subtitle?: string }) {
  return (
    <View style={styles.empty}>
      <Text style={{ fontSize: 44 }}>{icon}</Text>
      <Text style={[typography.h3, { marginTop: spacing.m }]}>{title}</Text>
      {subtitle ? (
        <Text style={[typography.body, { color: palette.gray500, textAlign: "center", marginTop: 4 }]}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

export function PointsPill({ points, large }: { points: number; large?: boolean }) {
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: palette.orangeSoft, borderColor: palette.orange },
        large && styles.pillLarge
      ]}
    >
      <Text style={{ fontSize: large ? 20 : 14 }}>⭐</Text>
      <Text
        style={[
          { color: palette.orangeDark, fontWeight: "800" },
          large ? { fontSize: 22 } : typography.caption
        ]}
      >
        {points} pts
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 3 },
  star: { color: palette.amber, fontSize: 14 },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.l,
    marginBottom: spacing.s
  },
  empty: { alignItems: "center", paddingVertical: 60, paddingHorizontal: spacing.xl },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.xs + 2,
    borderRadius: 999,
    borderWidth: 1.5
  },
  pillLarge: { paddingHorizontal: spacing.l, paddingVertical: spacing.s }
});

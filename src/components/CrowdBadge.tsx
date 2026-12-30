import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { CrowdLevel, CROWD_META } from "@/types";
import { radius, spacing, typography } from "@/theme";

interface Props {
  level: CrowdLevel;
  score?: number;
  waitMinutes?: number;
  showGauge?: boolean;
  size?: "s" | "m";
}

export function CrowdBadge({ level, score = 0, waitMinutes, showGauge = true, size = "m" }: Props) {
  const meta = CROWD_META[level];
  return (
    <View style={[styles.wrap, size === "s" && styles.wrapS]}>
      <View style={[styles.badge, { backgroundColor: meta.soft }, size === "s" && styles.badgeS]}>
        <View style={[styles.dot, { backgroundColor: meta.color }]} />
        <Text style={[typography.small, { color: meta.color }, size === "s" && { fontSize: 10 }]}>
          {meta.label.toUpperCase()}
        </Text>
      </View>
      {waitMinutes !== undefined && size === "m" ? (
        <Text style={[typography.caption, { color: meta.color, fontWeight: "700" }]}>
          ~{waitMinutes} min d'attente
        </Text>
      ) : null}
      {showGauge ? (
        <View style={styles.gauge}>
          <View
            style={[
              styles.gaugeFill,
              { width: `${Math.min(100, Math.max(4, score))}%`, backgroundColor: meta.color }
            ]}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 4 },
  wrapS: { gap: 2 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 5,
    paddingHorizontal: spacing.s + 2,
    paddingVertical: 4,
    borderRadius: radius.pill
  },
  badgeS: { paddingHorizontal: spacing.s, paddingVertical: 2 },
  dot: { width: 7, height: 7, borderRadius: 99 },
  gauge: {
    width: 90,
    height: 5,
    borderRadius: 99,
    backgroundColor: "#ECE7E1",
    overflow: "hidden"
  },
  gaugeFill: { height: "100%", borderRadius: 99 }
});

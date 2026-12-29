import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { palette, radius, spacing, typography, useAppColors } from "@/theme";
import { useAppStore } from "@/store/appStore";

interface Props {
  label: string;
  icon?: string;
  selected: boolean;
  onPress: () => void;
  accent?: boolean;
}

export function Chip({ label, icon, selected, onPress, accent }: Props) {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected
            ? accent
              ? palette.orange
              : palette.red
            : colors.surface,
          borderColor: selected ? "transparent" : colors.border
        }
      ]}
    >
      {icon ? <Text style={styles.icon}>{icon}</Text> : null}
      <Text
        style={[
          typography.caption,
          { color: selected ? palette.white : colors.text, fontWeight: "700" }
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s + 2,
    borderRadius: radius.pill,
    borderWidth: 1.5
  },
  icon: { fontSize: 13 }
});


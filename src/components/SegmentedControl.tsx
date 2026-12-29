import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { radius, spacing, typography } from "@/theme";
import { useAppStore } from "@/store/appStore";
import { useAppColors } from "@/theme";

interface Option<T extends string> {
  value: T;
  label: string;
  icon?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange
}: {
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
}) {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  return (
    <View style={[styles.track, { backgroundColor: colors.surface }]}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={[styles.option, active && { backgroundColor: colors.card }]}
          >
            {opt.icon ? <Text style={{ fontSize: 14 }}>{opt.icon}</Text> : null}
            <Text
              style={[
                typography.caption,
                { fontWeight: "800", color: active ? colors.text : colors.textMuted }
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    borderRadius: radius.pill,
    padding: 4,
    gap: 4
  },
  option: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 8,
    borderRadius: radius.pill
  }
});

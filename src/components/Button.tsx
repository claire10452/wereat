import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle
} from "react-native";
import { palette, radius, spacing, typography } from "@/theme";

interface Props {
  title: string;
  onPress: () => void;
  variant?: "primary" | "accent" | "outline" | "ghost" | "dark";
  size?: "m" | "l";
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  style?: ViewStyle;
}

export function Button({
  title,
  onPress,
  variant = "primary",
  size = "l",
  disabled,
  loading,
  icon,
  style
}: Props) {
  const bg =
    variant === "primary"
      ? palette.red
      : variant === "accent"
        ? palette.orange
        : variant === "dark"
          ? palette.ink
          : "transparent";
  const fg =
    variant === "outline" || variant === "ghost" ? palette.red : palette.white;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        size === "l" ? styles.l : styles.m,
        { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.88 : 1 },
        variant === "outline" && { borderWidth: 2, borderColor: palette.red },
        style
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon ? <Text style={styles.icon}>{icon}</Text> : null}
          <Text style={[styles.label, { color: fg }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    gap: spacing.s
  },
  l: { height: 56, paddingHorizontal: spacing.xl },
  m: { height: 44, paddingHorizontal: spacing.l },
  icon: { fontSize: 18 },
  label: { ...typography.h3, fontWeight: "800" }
});

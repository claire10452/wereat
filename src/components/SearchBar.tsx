import React from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { radius, shadows, spacing, typography } from "@/theme";
import { useAppStore } from "@/store/appStore";
import { useAppColors } from "@/theme";

interface Props {
  value?: string;
  placeholder?: string;
  onChangeText?: (t: string) => void;
  onPress?: () => void;
  editable?: boolean;
  rightIcon?: string;
}

export function SearchBar({
  value,
  placeholder = "Rechercher un lieu, une adresse…",
  onChangeText,
  onPress,
  editable = true,
  rightIcon
}: Props) {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const inner = (
    <View style={[styles.bar, { backgroundColor: colors.surface }, shadows.soft]}>
      <Text style={styles.icon}>🔍</Text>
      {editable && onChangeText ? (
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { color: colors.text }]}
          autoCorrect={false}
        />
      ) : (
        <Text style={[typography.body, { color: colors.textMuted, flex: 1 }]} numberOfLines={1}>
          {value || placeholder}
        </Text>
      )}
      {rightIcon ? <Text>{rightIcon}</Text> : null}
    </View>
  );
  if (onPress) {
    return <Pressable onPress={onPress}>{inner}</Pressable>;
  }
  return inner;
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.s,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.l,
    height: 48
  },
  icon: { fontSize: 16 },
  input: { flex: 1, fontSize: 15, padding: 0 }
});

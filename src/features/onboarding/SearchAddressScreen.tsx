import React, { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppStackParamList } from "@/navigation/types";
import { SearchBar } from "@/components/SearchBar";
import { palette, spacing, typography, useAppColors } from "@/theme";
import { useAppStore } from "@/store/appStore";
import { searchAddresses } from "@/services/location";
import { AddressSuggestion } from "@/types";

type Props = NativeStackScreenProps<AppStackParamList, "SearchAddress">;

export function SearchAddressScreen({ navigation }: Props) {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const onPickAddress = useAppStore((s) => s.onPickAddress);
  const [query, setQuery] = useState("");
  const results = searchAddresses(query);

  const pick = (a: AddressSuggestion) => {
    onPickAddress?.(a);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
      <View style={styles.header}>
        <Text onPress={() => navigation.goBack()} style={{ fontSize: 22 }}>←</Text>
        <Text style={[typography.h2, { color: colors.text, flex: 1 }]}>Une adresse précise</Text>
      </View>
      <View style={{ paddingHorizontal: spacing.l }}>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Ex : Gare de Lyon, Paris" />
      </View>
      <FlatList
        data={results}
        keyExtractor={(r) => r.label}
        contentContainerStyle={{ padding: spacing.l, gap: spacing.s }}
        ListEmptyComponent={
          <Text style={{ color: colors.textMuted, textAlign: "center", marginTop: spacing.xl }}>
            Aucune adresse trouvée pour « {query} »
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => pick(item)}
            style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={{ fontSize: 20 }}>📌</Text>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyBold, { color: colors.text }]}>{item.label}</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>{item.subLabel}</Text>
            </View>
            <Text style={{ color: palette.red, fontWeight: "800" }}>Choisir</Text>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.m,
    padding: spacing.l
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.m,
    padding: spacing.l,
    borderRadius: 16,
    borderWidth: 1.5
  }
});

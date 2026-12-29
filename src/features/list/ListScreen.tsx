import React, { useMemo } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { CompositeScreenProps } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppStackParamList, MainTabsParamList } from "@/navigation/types";
import { spacing, typography, useAppColors } from "@/theme";
import { useAppStore } from "@/store/appStore";
import { useNearbyPlaces } from "@/hooks/useNearbyPlaces";
import { PlaceCard } from "@/components/PlaceCard";
import { FilterChips } from "@/components/FilterChips";
import { SearchBar } from "@/components/SearchBar";
import { EmptyState } from "@/components/bits";
import { computeAffluence, fetchRecentReports } from "@/services/places";
import { haversineKm } from "@/services/location";
import { useEffect, useState } from "react";
import { Affluence } from "@/types";

type Props = CompositeScreenProps<
  NativeStackScreenProps<MainTabsParamList, "Liste">,
  NativeStackScreenProps<AppStackParamList>
>;

export function ListScreen({ navigation }: Props) {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const center = useAppStore((s) => s.center);
  const { places, loading, refresh } = useNearbyPlaces(4);
  const [query, setQuery] = useState("");
  const [affluences, setAffluences] = useState<Record<string, Affluence>>({});

  useEffect(() => {
    let active = true;
    const load = async () => {
      const entries = await Promise.all(
        places.map(async (p) => [p.id, computeAffluence(p, await fetchRecentReports(p.id))] as const)
      );
      if (active) setAffluences(Object.fromEntries(entries));
    };
    load();
    return () => {
      active = false;
    };
  }, [places]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...places].sort(
      (a, b) => haversineKm(center, a.location) - haversineKm(center, b.location)
    );
    if (!q) return sorted;
    return sorted.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q)
    );
  }, [places, query, center]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
      <View style={styles.header}>
        <Text style={[typography.h1, { color: colors.text }]}>Autour de toi 🔥</Text>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Rechercher un lieu…" />
        <FilterChips />
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ paddingTop: spacing.s, paddingBottom: 100 }}
        refreshing={loading}
        onRefresh={refresh}
        ListEmptyComponent={
          <EmptyState
            icon="🕸️"
            title="Aucun lieu trouvé"
            subtitle="Essaye d'élargir la zone ou de retirer des filtres."
          />
        }
        renderItem={({ item }) => (
          <PlaceCard
            place={item}
            affluence={affluences[item.id] ?? null}
            distanceKm={haversineKm(center, item.location)}
            onPress={() => navigation.navigate("PlaceDetail", { placeId: item.id })}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: spacing.l, gap: spacing.s }
});

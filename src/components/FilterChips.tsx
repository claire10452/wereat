import React from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { DIET_TAG_META, DietTag, PLACE_TYPE_META, PlaceType } from "@/types";
import { spacing } from "@/theme";
import { Chip } from "./Chip";
import { useAppStore } from "@/store/appStore";

const ALL_TYPES: PlaceType[] = [
  "restaurant",
  "fast_food",
  "bakery",
  "kebab",
  "salad_bar",
  "hotel",
  "cafe"
];

const DIET_TAGS: DietTag[] = ["halal", "casher", "vegetarien", "sans_gluten", "vegan", "sans_lactose", "sans_arachides", "sans_huile_de_palme"];

export function FilterChips() {
  const filters = useAppStore((s) => s.filters);
  const toggleDietTag = useAppStore((s) => s.toggleDietTag);
  const toggleType = useAppStore((s) => s.toggleType);
  const clearFilters = useAppStore((s) => s.clearFilters);
  const hasFilters = filters.dietTags.length > 0 || filters.types.length > 0;

  const items: { key: string; label: string; icon?: string; selected: boolean; onPress: () => void; accent?: boolean }[] = [
    ...DIET_TAGS.map((t) => ({
      key: `diet-${t}`,
      label: DIET_TAG_META[t].label,
      icon: DIET_TAG_META[t].icon,
      selected: filters.dietTags.includes(t),
      onPress: () => toggleDietTag(t)
    })),
    ...ALL_TYPES.map((t) => ({
      key: `type-${t}`,
      label: PLACE_TYPE_META[t].label,
      icon: PLACE_TYPE_META[t].icon,
      selected: filters.types.includes(t),
      onPress: () => toggleType(t)
    }))
  ];

  return (
    <View>
      <FlatList
        horizontal
        data={items}
        keyExtractor={(i) => i.key}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Chip
            label={item.label}
            icon={item.icon}
            selected={item.selected}
            onPress={item.onPress}
            accent={item.key.startsWith("diet-")}
          />
        )}
      />
      {hasFilters ? (
        <Chip label="✕ Tout effacer" selected={false} onPress={clearFilters} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.s, paddingHorizontal: spacing.l, paddingVertical: spacing.s }
});

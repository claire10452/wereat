import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { palette, radius, shadows, spacing, typography, useAppColors } from "@/theme";
import { useAppStore } from "@/store/appStore";
import { DIET_TAG_META, DietTag } from "@/types";
import {
  NUTRISCORE_COLORS,
  OffProduct,
  allergenLabel,
  productToDietTags,
  searchProducts
} from "@/services/openFoodFacts";
import { Chip } from "./Chip";

/**
 * Modale « Infos produit » alimentée par Open Food Facts :
 * recherche du plat par nom, puis fiche produit (ingrédients, allergènes,
 * Nutri-Score, labels diététiques -> badges) qui enrichissent les filtres.
 */
export function ProductInfoModal({
  visible,
  itemName,
  onClose
}: {
  visible: boolean;
  itemName: string;
  onClose: () => void;
}) {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<OffProduct[]>([]);
  const [selected, setSelected] = useState<OffProduct | null>(null);

  useEffect(() => {
    if (!visible || !itemName) return;
    setSelected(null);
    setError(null);
    setLoading(true);
    searchProducts(itemName, 6)
      .then(setResults)
      .catch(() => setError("Open Food Facts indisponible pour le moment."))
      .finally(() => setLoading(false));
  }, [visible, itemName]);

  const tags: DietTag[] = selected ? productToDietTags(selected) : [];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: colors.card }, shadows.card]}>
          <View style={styles.header}>
            <Text style={[typography.h3, { color: colors.text, flex: 1 }]} numberOfLines={1}>
              {selected ? selected.product_name ?? "Produit" : `Composition — ${itemName}`}
            </Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Text style={{ fontSize: 18, color: colors.textMuted }}>✕</Text>
            </Pressable>
          </View>
          <Text style={[typography.caption, { color: colors.textMuted, marginBottom: spacing.s }]}>
            Source : Open Food Facts (world.openfoodfacts.org)
          </Text>

          {loading ? (
            <View style={{ padding: spacing.xl }}>
              <ActivityIndicator color={palette.red} />
            </View>
          ) : error ? (
            <Text style={{ color: palette.red }}>{error}</Text>
          ) : !selected ? (
            <ScrollView style={{ maxHeight: 380 }}>
              {results.length === 0 ? (
                <Text style={{ color: colors.textMuted }}>Aucun produit trouvé pour « {itemName} ».</Text>
              ) : null}
              {results.map((p) => (
                <Pressable
                  key={p.code}
                  onPress={() => setSelected(p)}
                  style={[styles.resultRow, { borderColor: colors.border }]}
                >
                  {p.image_front_url ? (
                    <Image source={{ uri: p.image_front_url }} style={styles.thumb} />
                  ) : (
                    <View style={[styles.thumb, { backgroundColor: colors.surface }]} />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.bodyBold, { color: colors.text }]} numberOfLines={1}>
                      {p.product_name}
                    </Text>
                    <Text style={[typography.caption, { color: colors.textMuted }]} numberOfLines={1}>
                      {p.brands ?? ""} {p.quantity ? `· ${p.quantity}` : ""}
                    </Text>
                  </View>
                  {p.nutriscore_grade ? (
                    <View
                      style={[
                        styles.nutri,
                        { backgroundColor: NUTRISCORE_COLORS[p.nutriscore_grade.toLowerCase()] ?? "#999" }
                      ]}
                    >
                      <Text style={{ color: "#fff", fontWeight: "900" }}>
                        {p.nutriscore_grade.toUpperCase()}
                      </Text>
                    </View>
                  ) : null}
                </Pressable>
              ))}
            </ScrollView>
          ) : (
            <ScrollView style={{ maxHeight: 420 }}>
              {selected.image_front_url ? (
                <Image source={{ uri: selected.image_front_url }} style={styles.hero} resizeMode="contain" />
              ) : null}
              <Text style={[typography.body, { color: colors.textMuted }]}>
                {selected.brands} {selected.quantity ? `· ${selected.quantity}` : ""}
              </Text>

              <View style={styles.badgesRow}>
                {selected.nutriscore_grade ? (
                  <View
                    style={[
                      styles.nutri,
                      { backgroundColor: NUTRISCORE_COLORS[selected.nutriscore_grade.toLowerCase()] ?? "#999" }
                    ]}
                  >
                    <Text style={{ color: "#fff", fontWeight: "900" }}>
                      Nutri-Score {selected.nutriscore_grade.toUpperCase()}
                    </Text>
                  </View>
                ) : null}
                {selected.ecoscore_grade ? (
                  <View style={[styles.nutri, { backgroundColor: palette.green }]}>
                    <Text style={{ color: "#fff", fontWeight: "900" }}>
                      Eco-Score {selected.ecoscore_grade.toUpperCase()}
                    </Text>
                  </View>
                ) : null}
              </View>

              {tags.length > 0 ? (
                <View style={styles.chipsWrap}>
                  {tags.map((t) => (
                    <Chip key={t} label={DIET_TAG_META[t].label} icon={DIET_TAG_META[t].icon} selected onPress={() => {}} />
                  ))}
                </View>
              ) : (
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  Aucun label diététique déclaré pour ce produit.
                </Text>
              )}

              {selected.allergens_tags && selected.allergens_tags.length > 0 ? (
                <View style={{ marginTop: spacing.s }}>
                  <Text style={[typography.caption, { color: palette.red, fontWeight: "800" }]}>
                    ALLERGÈNES : {selected.allergens_tags.map(allergenLabel).join(", ")}
                  </Text>
                </View>
              ) : null}

              {selected.ingredients_text ? (
                <View style={{ marginTop: spacing.s }}>
                  <Text style={[typography.caption, { color: colors.text, fontWeight: "800" }]}>
                    INGRÉDIENTS
                  </Text>
                  <Text style={[typography.caption, { color: colors.textMuted, marginTop: 2 }]}>
                    {selected.ingredients_text}
                  </Text>
                </View>
              ) : null}

              <Pressable onPress={() => setSelected(null)} style={{ marginTop: spacing.m }}>
                <Text style={[typography.caption, { color: palette.red, fontWeight: "800" }]}>
                  ← Autres produits
                </Text>
              </Pressable>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end"
  },
  card: { borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.l, maxHeight: "85%" },
  header: { flexDirection: "row", alignItems: "center", gap: spacing.s },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.m,
    paddingVertical: spacing.s,
    borderBottomWidth: 1
  },
  thumb: { width: 44, height: 44, borderRadius: radius.m, backgroundColor: "#eee" },
  hero: { width: "100%", height: 140, borderRadius: radius.m, marginBottom: spacing.s, backgroundColor: "#fff" },
  nutri: { paddingHorizontal: spacing.s, paddingVertical: 4, borderRadius: radius.s, alignSelf: "flex-start" },
  badgesRow: { flexDirection: "row", gap: spacing.s, marginTop: spacing.s, flexWrap: "wrap" },
  chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: spacing.s, marginTop: spacing.s }
});

import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppStackParamList } from "@/navigation/types";
import { Button } from "@/components/Button";
import { palette, radius, shadows, spacing, typography, useAppColors } from "@/theme";
import { useAppStore } from "@/store/appStore";

type Props = NativeStackScreenProps<AppStackParamList, "Premium">;

export type PremiumPlan = "annual" | "monthly";

const PLANS: {
  id: PremiumPlan;
  name: string;
  monthlyPrice: string;
  sub: string;
  badge?: string;
  discount?: string;
  features: string[];
}[] = [
  {
    id: "annual",
    name: "Plan Annuel",
    monthlyPrice: "4,99 €",
    sub: "Facturé 59,88 € / an",
    badge: "LE PLUS POPULAIRE",
    discount: "-20%",
    features: [
      "Affluence live prioritaire",
      "Zéro publicité dans l'app",
      "Points de fidélité doublés",
      "Badges exclusifs sur ton profil"
    ]
  },
  {
    id: "monthly",
    name: "Mensuel",
    monthlyPrice: "6,99 €",
    sub: "Sans engagement",
    features: ["Toutes les avantages Premium", "Annulable à tout moment"]
  }
];

/**
 * Page abonnement Wereat Premium — entièrement en code (maquette de référence :
 * assets/mockups/abonnement-premium.png / abonnement.png, non affichée ici).
 */
export function PremiumScreen({ navigation }: Props) {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const isPremium = useAppStore((s) => s.isPremium);
  const premiumSince = useAppStore((s) => s.premiumSince);
  const [plan, setPlan] = useState<PremiumPlan>("annual");

  const selected = PLANS.find((p) => p.id === plan)!;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 60 }}>
        {/* En-tête orange (dégradé simulé en code : cercles translucides) */}
        <View style={styles.header}>
          <View style={[styles.deco, styles.deco1]} />
          <View style={[styles.deco, styles.deco2]} />
          <View style={[styles.deco, styles.deco3]} />
          <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={{ fontSize: 18, color: "#fff", fontWeight: "800" }}>←</Text>
          </Pressable>
          <Text style={styles.headerTitle}>Wereat Premium</Text>
          <Text style={styles.headerVip}>Deviens un VIP Wereat ⭐</Text>
          <Text style={styles.headerSub}>
            Accède aux meilleures offres et à l'affluence ultra-précise en illimité.
          </Text>
        </View>

        <View style={{ padding: spacing.l, gap: spacing.m }}>
          {isPremium ? (
            <View style={[styles.activeCard, { backgroundColor: palette.greenSoft, borderColor: palette.green }]}>
              <Text style={{ fontSize: 40 }}>⭐</Text>
              <Text style={[typography.h2, { color: palette.green }]}>Premium actif</Text>
              <Text style={[typography.body, { color: colors.textMuted, textAlign: "center" }]}>
                Membre depuis le{" "}
                {premiumSince ? new Date(premiumSince).toLocaleDateString("fr-FR") : "—"}. Merci pour ton
                soutien aux restaurateurs ! 💛
              </Text>
              <Button title="Retour à mon profil" variant="outline" onPress={() => navigation.goBack()} />
            </View>
          ) : (
            <>
              {PLANS.map((p) => {
                const active = p.id === plan;
                return (
                  <Pressable
                    key={p.id}
                    onPress={() => setPlan(p.id)}
                    style={[
                      styles.planCard,
                      {
                        backgroundColor: colors.card,
                        borderColor: active ? palette.orange : colors.border,
                        borderWidth: active ? 2.5 : 1.5
                      },
                      active && shadows.soft
                    ]}
                  >
                    <View style={styles.planHeader}>
                      <Text style={[typography.h3, { color: colors.text }]}>{p.name}</Text>
                      {p.badge ? (
                        <View style={styles.badge}>
                          <Text style={styles.badgeText}>{p.badge}</Text>
                        </View>
                      ) : null}
                    </View>
                    <View style={styles.priceRow}>
                      <Text style={[typography.display, { color: active ? palette.orangeDark : colors.text }]}>
                        {p.monthlyPrice}
                        <Text style={[typography.body, { color: colors.textMuted }]}>/mois</Text>
                      </Text>
                      {p.discount ? (
                        <View style={styles.discount}>
                          <Text style={styles.discountText}>{p.discount}</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={[typography.caption, { color: colors.textMuted }]}>{p.sub}</Text>
                    <View style={{ marginTop: spacing.s, gap: 6 }}>
                      {p.features.map((f) => (
                        <View key={f} style={styles.featureRow}>
                          <Text style={{ color: palette.green, fontWeight: "900" }}>✓</Text>
                          <Text style={[typography.caption, { color: colors.text }]}>{f}</Text>
                        </View>
                      ))}
                    </View>
                    {active ? (
                      <View style={styles.selectedDot}>
                        <Text style={{ color: "#fff", fontWeight: "900" }}>✓</Text>
                      </View>
                    ) : null}
                  </Pressable>
                );
              })}

              <Button
                title={`Je m'abonne maintenant · ${selected.monthlyPrice}/mois`}
                variant="accent"
                onPress={() => navigation.navigate("PremiumPayment", { plan: selected.id })}
              />
              <Text style={[typography.caption, { color: colors.textMuted, textAlign: "center" }]}>
                🔒 Paiement sécurisé. Annulable à tout moment.
              </Text>
            </>
          )}

          <Pressable onPress={() => navigation.goBack()} style={{ alignItems: "center", marginTop: spacing.s }}>
            <Text style={[typography.caption, { color: colors.textMuted, fontWeight: "800" }]}>
              ← Retour à mon profil
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    backgroundColor: palette.orange,
    paddingHorizontal: spacing.l,
    paddingTop: 56,
    paddingBottom: spacing.xl,
    overflow: "hidden",
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl
  },
  deco: { position: "absolute", borderRadius: 999, backgroundColor: "rgba(255,255,255,0.14)" },
  deco1: { width: 220, height: 220, top: -80, right: -60 },
  deco2: { width: 120, height: 120, bottom: -40, left: -30 },
  deco3: { width: 60, height: 60, top: 40, right: 60, backgroundColor: "rgba(255,255,255,0.22)" },
  backBtn: {
    position: "absolute",
    top: 16,
    left: spacing.l,
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: "rgba(0,0,0,0.25)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2
  },
  headerTitle: { ...typography.display, color: "#fff" },
  headerVip: { ...typography.h2, color: "#fff", marginTop: spacing.xs },
  headerSub: { ...typography.body, color: "rgba(255,255,255,0.92)", marginTop: spacing.xs },
  planCard: { borderRadius: radius.l, padding: spacing.l, position: "relative" },
  planHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  badge: { backgroundColor: palette.red, borderRadius: radius.pill, paddingHorizontal: spacing.s, paddingVertical: 3 },
  badgeText: { color: "#fff", fontSize: 10, fontWeight: "900", letterSpacing: 0.5 },
  priceRow: { flexDirection: "row", alignItems: "center", gap: spacing.s, marginTop: spacing.xs },
  discount: { backgroundColor: palette.greenSoft, borderRadius: radius.pill, paddingHorizontal: spacing.s, paddingVertical: 3 },
  discountText: { color: palette.green, fontWeight: "900", fontSize: 11 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: spacing.s },
  selectedDot: {
    position: "absolute",
    top: -10,
    right: -10,
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: palette.orange,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff"
  },
  activeCard: {
    borderWidth: 2,
    borderRadius: radius.l,
    padding: spacing.xl,
    alignItems: "center",
    gap: spacing.s
  }
});

import React from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppStackParamList } from "@/navigation/types";
import { Button } from "@/components/Button";
import { palette, radius, spacing, typography, useAppColors } from "@/theme";
import { useAppStore } from "@/store/appStore";

// Maquette officielle (voir assets/mockups/abonnement.png)
import headerArt from "../../../assets/mockups/abonnement-premium.png";

type Props = NativeStackScreenProps<AppStackParamList, "Premium">;

const FEATURES = [
  { icon: "⚡", title: "Affluence prioritaire", desc: "Accède aux données d'affluence en temps réel, avant tout le monde." },
  { icon: "💰", title: "Points doublés", desc: "Cumule des points Wereat deux fois plus vite à chaque visite." },
  { icon: "🚫", title: "Zéro publicité", desc: "Une expérience fluide, sans aucune interruption publicitaire." }
];

export function PremiumScreen({ navigation }: Props) {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const isPremium = useAppStore((s) => s.isPremium);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 60 }}>
        <View style={styles.header}>
          <Image source={headerArt} style={styles.headerImg} resizeMode="cover" />
          <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={{ fontSize: 18, color: "#fff", fontWeight: "800" }}>←</Text>
          </Pressable>
          <View style={styles.headerText}>
            <Text style={[typography.display, { color: "#fff" }]}>Wereat Premium</Text>
            <Text style={[typography.body, { color: "rgba(255,255,255,0.92)" }]}>
              Les avantages exclusifs pour soutenir tes restaurateurs préférés.
            </Text>
          </View>
        </View>

        <View style={{ padding: spacing.l, gap: spacing.m }}>
          {FEATURES.map((f) => (
            <View key={f.title} style={[styles.featureRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={styles.featureIcon}>{f.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyBold, { color: colors.text }]}>{f.title}</Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>{f.desc}</Text>
              </View>
            </View>
          ))}

          <View style={[styles.offerCard, { borderColor: palette.orange, backgroundColor: palette.orangeSoft }]}>
            <Text style={[typography.caption, { color: palette.orangeDark, fontWeight: "900", letterSpacing: 1 }]}>
              OFFRE DE LANCEMENT
            </Text>
            <Text style={[typography.h1, { color: colors.text }]}>
              4,99 €<Text style={[typography.body, { color: colors.textMuted }]}>/mois</Text>
            </Text>
            <Text style={[typography.caption, { color: colors.textMuted, marginBottom: spacing.s }]}>
              Sans engagement, annulable à tout moment.
            </Text>
            <Text style={[typography.caption, { color: colors.text, fontWeight: "800" }]}>Inclus :</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>✅ Mode Groupe illimité</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>✅ Récompenses partenaires exclusives</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>✅ Badge VIP sur ton profil</Text>

            {isPremium ? (
              <View style={[styles.activeBadge, { backgroundColor: palette.greenSoft, borderColor: palette.green }]}>
                <Text style={{ color: palette.green, fontWeight: "900" }}>⭐ Premium actif</Text>
              </View>
            ) : (
              <Button
                title="Je m'abonne"
                variant="accent"
                onPress={() => navigation.navigate("PremiumPayment")}
                style={{ marginTop: spacing.m }}
              />
            )}
          </View>

          <Pressable onPress={() => navigation.goBack()} style={{ alignItems: "center", marginTop: spacing.s }}>
            <Text style={[typography.caption, { color: colors.textMuted, fontWeight: "800" }]}>
              ← Retour à mon profil
            </Text>
          </Pressable>
          <Text style={[typography.caption, { color: colors.textMuted, textAlign: "center" }]}>
            Paiement sécurisé. Renouvellement automatique, annulable à tout moment.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { height: 190, justifyContent: "flex-end" },
  headerImg: { ...StyleSheet.absoluteFillObject, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  headerText: { padding: spacing.l, gap: 4 },
  backBtn: {
    position: "absolute",
    top: 16,
    left: spacing.l,
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.m,
    padding: spacing.m,
    borderRadius: radius.l,
    borderWidth: 1.5
  },
  featureIcon: { fontSize: 26 },
  offerCard: { borderRadius: radius.l, borderWidth: 2, padding: spacing.l, gap: 4 },
  activeBadge: {
    marginTop: spacing.m,
    alignItems: "center",
    padding: spacing.m,
    borderRadius: radius.m,
    borderWidth: 2
  }
});

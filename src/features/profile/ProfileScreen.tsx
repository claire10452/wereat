import React, { useEffect, useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CompositeScreenProps } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppStackParamList, MainTabsParamList } from "@/navigation/types";
import { palette, radius, shadows, spacing, typography, useAppColors } from "@/theme";
import { useAppStore } from "@/store/appStore";
import { useAuthStore } from "@/store/authStore";
import { clearSession, updateProfile } from "@/services/auth";
import { listVisits } from "@/services/visits";
import { getLedger } from "@/services/points";
import { fetchPlaceById } from "@/services/places";
import { registerPushToken } from "@/services/notifications";
import { PointsLedgerEntry, Visit } from "@/types";
import { SectionTitle } from "@/components/bits";
import { ThemeMode } from "@/theme";

type Props = CompositeScreenProps<
  NativeStackScreenProps<MainTabsParamList, "Profile">,
  NativeStackScreenProps<AppStackParamList>
>;

export function ProfileScreen({ navigation }: Props) {
  const mode = useAppStore((s) => s.themeMode);
  const isPremium = useAppStore((s) => s.isPremium);
  const setThemeMode = useAppStore((s) => s.setThemeMode);
  const colors = useAppColors(mode);
  const session = useAuthStore((s) => s.session);
  const setSession = useAuthStore((s) => s.setSession);
  const setProfile = useAuthStore((s) => s.setProfile);
  const [visits, setVisits] = useState<(Visit & { placeName?: string })[]>([]);
  const [ledger, setLedger] = useState<PointsLedgerEntry[]>([]);
  const [notifEnabled, setNotifEnabled] = useState(true);

  const profile = session?.profile;

  useEffect(() => {
    if (!session) return;
    listVisits(session.userId).then(async (vs) => {
      const withNames = await Promise.all(
        vs.map(async (v) => ({ ...v, placeName: (await fetchPlaceById(v.placeId))?.name ?? v.placeId }))
      );
      setVisits(withNames);
    });
    getLedger(session.userId).then(setLedger);
    registerPushToken(session.userId).catch(() => null);
  }, [session]);

  const logout = async () => {
    await clearSession();
    setSession(null);
  };

  const cycleTheme = () => {
    const next: ThemeMode = mode === "system" ? "light" : mode === "light" ? "dark" : "system";
    setThemeMode(next);
  };

  if (!profile) return null;

  const initials = `${profile.prenoms[0] ?? ""}${profile.nom[0] ?? ""}`.toUpperCase();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={styles.headerRow}>
          <View style={[styles.avatar, { backgroundColor: palette.red }]}>
            <Text style={{ color: "#fff", fontSize: 24, fontWeight: "900" }}>{initials}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[typography.h1, { color: colors.text }]}>
              {profile.prenoms} {profile.nom}
            </Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>{profile.email}</Text>
          </View>
        </View>

        <Pressable onPress={() => navigation.navigate("Main", { screen: "Rewards" })}>
        <View style={[styles.pointsCard, shadows.fab]}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.m }}>
            <Text style={{ fontSize: 38 }}>⭐</Text>
            <View style={{ flex: 1 }}>
              <Text style={[typography.display, { color: "#fff" }]}>{profile.points}</Text>
              <Text style={[typography.caption, { color: "rgba(255,255,255,0.9)", letterSpacing: 1.5 }]}>
                WEREAT POINTS
              </Text>
            </View>
            <Text style={{ color: "#fff", fontWeight: "900", fontSize: 18 }}>›</Text>
          </View>
          <Text style={[typography.caption, { color: "rgba(255,255,255,0.9)" }]}>
            Cagnotte universelle valable chez tous les partenaires 🍔🥐☕
          </Text>
        </View>
        </Pressable>

        <View style={[styles.statsRow, { backgroundColor: colors.card }]}>
          <View style={styles.stat}>
            <Text style={[typography.h2, { color: palette.red }]}>{visits.length}</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>Visites</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[typography.h2, { color: palette.orangeDark }]}>
              {ledger.filter((l) => l.delta > 0).reduce((a, l) => a + l.delta, 0)}
            </Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>Points gagnés</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[typography.h2, { color: palette.green }]}>
              {ledger.filter((l) => l.delta < 0).length}
            </Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>Récompenses</Text>
          </View>
        </View>

        <View style={{ paddingHorizontal: spacing.l, marginTop: spacing.l }}>
          <SectionTitle title="Mes groupes" action="+ Créer" onAction={() => navigation.navigate("GroupSession")} />
          <Pressable
            onPress={() => navigation.navigate("GroupSession")}
            style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <Text style={{ fontSize: 22 }}>👥</Text>
            <Text style={[typography.body, { color: colors.text, flex: 1 }]}>Gérer mes groupes</Text>
            <Text style={{ color: palette.red, fontWeight: "900" }}>›</Text>
          </Pressable>

          <SectionTitle title="Mon abonnement" />
          <Pressable
            onPress={() => navigation.navigate("Premium")}
            style={[styles.row, { backgroundColor: colors.card, borderColor: isPremium ? palette.green : palette.orange }]}
          >
            <Text style={{ fontSize: 22 }}>⭐</Text>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyBold, { color: colors.text }]}>Wereat Premium</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                {isPremium ? "Abonnement actif · 4,99 €/mois" : "Affluence prioritaire, points doublés, zéro pub"}
              </Text>
            </View>
            {isPremium ? (
              <View style={[styles.premiumBadge, { backgroundColor: palette.greenSoft, borderColor: palette.green }]}>
                <Text style={{ color: palette.green, fontWeight: "900", fontSize: 11 }}>PREMIUM</Text>
              </View>
            ) : (
              <Text style={{ color: palette.orangeDark, fontWeight: "800", fontSize: 12 }}>Gérer</Text>
            )}
          </Pressable>
        </View>

        <View style={{ paddingHorizontal: spacing.l, marginTop: spacing.l }}>
          <SectionTitle title="Mes visites" />
        </View>
        <FlatList
          data={visits}
          keyExtractor={(v) => v.id}
          scrollEnabled={false}
          contentContainerStyle={{ paddingHorizontal: spacing.l, gap: spacing.s }}
          ListEmptyComponent={
            <Text style={{ color: colors.textMuted, padding: spacing.l }}>
              Aucune visite validée pour le moment. Va manger quelque part ! 🍜
            </Text>
          }
          renderItem={({ item }) => (
            <View style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={{ fontSize: 22 }}>📍</Text>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyBold, { color: colors.text }]}>{item.placeName}</Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  {new Date(item.arrivedAt).toLocaleDateString("fr-FR")}
                  {item.crowdLevel ? ` · ${item.crowdLevel}` : ""}
                </Text>
              </View>
              <Text style={[typography.caption, { color: palette.orangeDark, fontWeight: "800" }]}>
                +{item.pointsEarned} ⭐
              </Text>
            </View>
          )}
        />

        <View style={{ paddingHorizontal: spacing.l, marginTop: spacing.l }}>
          <SectionTitle title="Historique des points" />
        </View>
        <FlatList
          data={ledger.slice(0, 10)}
          keyExtractor={(l) => l.id}
          scrollEnabled={false}
          contentContainerStyle={{ paddingHorizontal: spacing.l, gap: 6 }}
          renderItem={({ item }) => (
            <View style={[styles.ledgerRow, { borderColor: colors.border }]}>
              <Text style={{ flex: 1, color: colors.text, fontSize: 13 }}>{item.reason}</Text>
              <Text style={{ fontWeight: "900", color: item.delta > 0 ? palette.green : palette.red }}>
                {item.delta > 0 ? "+" : ""}{item.delta} ⭐
              </Text>
            </View>
          )}
        />

        <View style={{ paddingHorizontal: spacing.l, marginTop: spacing.xl }}>
          <SectionTitle title="Réglages" />
          <View style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={{ fontSize: 20 }}>🌙</Text>
            <Text style={[typography.body, { color: colors.text, flex: 1 }]}>Mode sombre</Text>
            <Text onPress={cycleTheme} style={[typography.caption, { color: palette.red, fontWeight: "800" }]}>
              {mode === "system" ? "Auto" : mode === "light" ? "Clair" : "Sombre"}
            </Text>
          </View>
          <View style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={{ fontSize: 20 }}>🔔</Text>
            <Text style={[typography.body, { color: colors.text, flex: 1 }]}>Notifications push</Text>
            <Switch
              value={notifEnabled}
              onValueChange={setNotifEnabled}
              trackColor={{ true: palette.red }}
            />
          </View>
          <Pressable
            onPress={logout}
            style={[styles.row, { backgroundColor: palette.redSoft, borderColor: palette.red, marginTop: spacing.s }]}
          >
            <Text style={{ fontSize: 20 }}>🚪</Text>
            <Text style={[typography.bodyBold, { color: palette.red, flex: 1 }]}>Se déconnecter</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: spacing.l, padding: spacing.xl },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center"
  },
  pointsCard: {
    marginHorizontal: spacing.l,
    backgroundColor: palette.red,
    borderRadius: radius.l,
    padding: spacing.l,
    gap: spacing.s
  },
  statsRow: {
    flexDirection: "row",
    margin: spacing.l,
    borderRadius: radius.l,
    padding: spacing.l,
    justifyContent: "space-around"
  },
  stat: { alignItems: "center", gap: 2 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.m,
    padding: spacing.m,
    borderRadius: radius.m,
    borderWidth: 1.5,
    marginBottom: spacing.s
  },
  ledgerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.s,
    borderBottomWidth: 1
  },
  premiumBadge: {
    paddingHorizontal: spacing.s,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1.5
  }
});

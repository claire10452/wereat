import React, { useEffect, useState } from "react";
import { photoSource } from "@/services/foodPhotos";
import { FlatList, Image, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { MainTabsParamList } from "@/navigation/types";
import { palette, radius, shadows, spacing, typography, useAppColors } from "@/theme";
import { useAppStore } from "@/store/appStore";
import { useAuthStore } from "@/store/authStore";
import { listRewards, listRedemptions, redeemReward } from "@/services/points";
import { EmptyState, PointsPill } from "@/components/bits";
import { Reward, Redemption } from "@/types";

type Props = NativeStackScreenProps<MainTabsParamList, "Rewards">;

export function RewardsScreen({}: Props) {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const session = useAuthStore((s) => s.session);
  const setProfile = useAuthStore((s) => s.setProfile);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [selected, setSelected] = useState<Reward | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<Redemption | null>(null);
  const [loading, setLoading] = useState(false);

  const points = session?.profile.points ?? 0;

  useEffect(() => {
    listRewards().then(setRewards);
    if (session) listRedemptions(session.userId).then(setRedemptions);
  }, [session]);

  const confirmRedeem = async () => {
    if (!selected || !session) return;
    setLoading(true);
    setError(null);
    try {
      const r = await redeemReward(session.userId, selected.id);
      setSuccess(r);
      setSelected(null);
      setProfile({ ...session.profile, points: points - selected.costPoints });
      setRedemptions((prev) => [r, ...prev]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échange impossible");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
      <View style={[styles.header, { backgroundColor: palette.red }]}>
        <Text style={[typography.h1, { color: "#fff" }]}>Récompenses 🎁</Text>
        <Text style={[typography.body, { color: "rgba(255,255,255,0.85)" }]}>
          Tes Wereat Points valent chez tous les partenaires.
        </Text>
        <View style={styles.balance}>
          <Text style={{ fontSize: 30 }}>⭐</Text>
          <View>
            <Text style={[typography.h1, { color: "#fff" }]}>{points}</Text>
            <Text style={[typography.caption, { color: "rgba(255,255,255,0.85)" }]}>WEREAT POINTS</Text>
          </View>
        </View>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={rewards}
        keyExtractor={(r) => r.id}
        numColumns={2}
        contentContainerStyle={{ padding: spacing.l, gap: spacing.m, paddingBottom: 100 }}
        ListEmptyComponent={<EmptyState icon="🎁" title="Aucune récompense" subtitle="Reviens bientôt !" />}
        renderItem={({ item }) => {
          const affordable = points >= item.costPoints;
          return (
            <Pressable
              onPress={() => affordable && setSelected(item)}
              style={[
                styles.rewardCard,
                { backgroundColor: colors.card, opacity: affordable ? 1 : 0.55 },
                shadows.soft
              ]}
            >
              <Image source={photoSource(item.imageUrl)} style={styles.rewardImg} />
              <View style={{ padding: spacing.m, gap: 4 }}>
                <Text style={[typography.caption, { color: palette.red, fontWeight: "800" }]}>{item.partnerName}</Text>
                <Text style={[typography.bodyBold, { color: colors.text }]} numberOfLines={2}>{item.title}</Text>
                <PointsPill points={item.costPoints} />
              </View>
            </Pressable>
          );
        }}
      />

      <Modal visible={selected !== null} transparent animationType="slide" onRequestClose={() => setSelected(null)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            {selected ? (
              <>
                <Text style={[typography.h2, { color: colors.text }]}>{selected.title}</Text>
                <Text style={[typography.caption, { color: palette.red, fontWeight: "800" }]}>{selected.partnerName}</Text>
                <Text style={[typography.body, { color: colors.textMuted, marginVertical: spacing.s }]}>
                  {selected.description}
                </Text>
                <Text style={[typography.h3, { color: palette.orangeDark }]}>⭐ {selected.costPoints} points</Text>
                <View style={{ flexDirection: "row", gap: spacing.s, marginTop: spacing.xl }}>
                  <Pressable onPress={() => setSelected(null)} style={[styles.modalBtn, { borderColor: colors.border, borderWidth: 1.5 }]}>
                    <Text style={{ color: colors.text, fontWeight: "800" }}>Annuler</Text>
                  </Pressable>
                  <Pressable
                    onPress={confirmRedeem}
                    disabled={loading}
                    style={[styles.modalBtn, { backgroundColor: palette.red, flex: 1 }]}
                  >
                    <Text style={{ color: "#fff", fontWeight: "800" }}>{loading ? "…" : "Échanger"}</Text>
                  </Pressable>
                </View>
              </>
            ) : null}
          </View>
        </View>
      </Modal>

      <Modal visible={success !== null} transparent animationType="fade" onRequestClose={() => setSuccess(null)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.card, alignItems: "center" }]}>
            <Text style={{ fontSize: 48 }}>🎟️</Text>
            <Text style={[typography.h2, { color: colors.text, marginTop: spacing.s }]}>{success?.rewardTitle}</Text>
            <Text style={[typography.body, { color: colors.textMuted }]}>{success?.partnerName}</Text>
            <View style={[styles.codeBox, { backgroundColor: colors.surface }]}>
              <Text style={[typography.h1, { color: palette.red, letterSpacing: 2 }]}>{success?.code}</Text>
            </View>
            <Text style={[typography.caption, { color: colors.textMuted, textAlign: "center" }]}>
              Présente ce code en caisse chez le partenaire.
            </Text>
            <Pressable onPress={() => setSuccess(null)} style={[styles.modalBtn, { backgroundColor: palette.red, marginTop: spacing.l, paddingHorizontal: spacing.xl }]}>
              <Text style={{ color: "#fff", fontWeight: "800" }}>Compris !</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: spacing.xl, paddingTop: spacing.xl + 8, gap: spacing.s, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  balance: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.m,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignSelf: "flex-start",
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.s,
    borderRadius: radius.pill,
    marginTop: spacing.s
  },
  error: { color: palette.red, fontWeight: "700", padding: spacing.l },
  rewardCard: { flex: 1, borderRadius: radius.l, overflow: "hidden", margin: spacing.xs },
  rewardImg: { width: "100%", height: 110 },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalCard: { borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.xl },
  modalBtn: { paddingVertical: spacing.m, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  codeBox: { paddingHorizontal: spacing.xl, paddingVertical: spacing.m, borderRadius: radius.m, marginTop: spacing.m }
});

import React, { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { palette, radius, shadows, spacing, typography, useAppColors } from "@/theme";
import { useAppStore } from "@/store/appStore";
import { useAuthStore } from "@/store/authStore";
import { validateVisit } from "@/services/visits";
import { getCurrentPosition } from "@/services/location";
import { CROWD_META, CrowdLevel } from "@/types";

const OPTIONS: { level: CrowdLevel; icon: string }[] = [
  { level: "low", icon: "😌" },
  { level: "moderate", icon: "🙂" },
  { level: "high", icon: "😰" }
];

export function ArrivalModal() {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const prompt = useAppStore((s) => s.arrivalPrompt);
  const clearArrivalPrompt = useAppStore((s) => s.clearArrivalPrompt);
  const flashCrowd = useAppStore((s) => s.flashCrowd);
  const session = useAuthStore((s) => s.session);
  const setProfile = useAuthStore((s) => s.setProfile);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const visible = prompt !== null;

  const answer = async (level: CrowdLevel) => {
    if (!prompt || !session) return;
    setLoading(true);
    try {
      const pos = await getCurrentPosition();
      const { points } = await validateVisit(session.userId, prompt.placeId, level, pos);
      flashCrowd(prompt.placeId, level);
      setDone(true);
      setTimeout(() => {
        clearArrivalPrompt();
        setDone(false);
      }, 1800);
      const profile = session.profile;
      setProfile({ ...profile, points: profile.points + points });
    } catch {
      clearArrivalPrompt();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={clearArrivalPrompt}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: colors.card }, shadows.card]}>
          {done ? (
            <>
              <Text style={{ fontSize: 52 }}>🎉</Text>
              <Text style={[typography.h1, { color: colors.text, textAlign: "center" }]}>
                Merci pour ton signalement !
              </Text>
              <Text style={[typography.h2, { color: palette.orangeDark, marginTop: spacing.s }]}>
                +15 ⭐ Wereat Points
              </Text>
            </>
          ) : (
            <>
              <Text style={{ fontSize: 52 }}>🏃💨</Text>
              <Text style={[typography.h1, { color: colors.text, textAlign: "center" }]}>
                Ouff, enfin arrivé !
              </Text>
              <Text style={[typography.h3, { color: palette.red, textAlign: "center", marginTop: 4 }]}>
                Alors c'est comment sur place ?
              </Text>
              <View style={styles.options}>
                {OPTIONS.map((o) => {
                  const meta = CROWD_META[o.level];
                  return (
                    <Pressable
                      key={o.level}
                      disabled={loading}
                      onPress={() => answer(o.level)}
                      style={[styles.option, { backgroundColor: meta.soft, borderColor: meta.color }]}
                    >
                      <Text style={{ fontSize: 30 }}>{o.icon}</Text>
                      <Text style={[typography.caption, { color: meta.color, fontWeight: "800", textAlign: "center" }]}>
                        {meta.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={[typography.caption, { color: colors.textMuted, textAlign: "center" }]}>
                Ta réponse alimente l'affluence en temps réel et te rapporte des points ⭐
              </Text>
            </>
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
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl
  },
  card: { width: "100%", borderRadius: radius.xl, padding: spacing.xl, alignItems: "center", gap: spacing.m },
  options: { flexDirection: "row", gap: spacing.s, width: "100%" },
  option: {
    flex: 1,
    borderRadius: radius.l,
    borderWidth: 2,
    paddingVertical: spacing.l,
    alignItems: "center",
    gap: 4
  }
});

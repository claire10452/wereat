import React, { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { palette, radius, shadows, spacing, typography, useAppColors } from "@/theme";
import { useAppStore } from "@/store/appStore";
import { useAuthStore } from "@/store/authStore";
import { validateVisit } from "@/services/visits";
import { getCurrentPosition } from "@/services/location";
import { CROWD_META, CrowdLevel } from "@/types";

// Maquette officielle : assets/mockups/arrival-gamification.png
const OPTIONS: { level: CrowdLevel; icon: string; sub: string }[] = [
  { level: "low", icon: "😌", sub: "Calme & rapide" },
  { level: "moderate", icon: "🙂", sub: "Ambiance idéale" },
  { level: "high", icon: "😰", sub: "Beaucoup de monde" }
];

export function ArrivalModal() {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const prompt = useAppStore((s) => s.arrivalPrompt);
  const clearArrivalPrompt = useAppStore((s) => s.clearArrivalPrompt);
  const flashCrowd = useAppStore((s) => s.flashCrowd);
  const session = useAuthStore((s) => s.session);
  const setProfile = useAuthStore((s) => s.setProfile);
  const [selected, setSelected] = useState<CrowdLevel | null>(null);
  const [earned, setEarned] = useState(0);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const visible = prompt !== null;

  const confirm = async () => {
    if (!prompt || !session || !selected) return;
    setLoading(true);
    try {
      const pos = await getCurrentPosition();
      const { points } = await validateVisit(session.userId, prompt.placeId, selected, pos);
      flashCrowd(prompt.placeId, selected);
      setEarned(points);
      setDone(true);
      setTimeout(() => {
        clearArrivalPrompt();
        setDone(false);
        setSelected(null);
      }, 2200);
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
              <Text style={{ fontSize: 52 }}>🏆</Text>
              <Text style={[typography.h1, { color: colors.text, textAlign: "center" }]}>
                Merci pour ta contribution !
              </Text>
              <Text style={[typography.h2, { color: palette.orangeDark, marginTop: spacing.s }]}>
                +{earned} ⛁ Wereat Points
              </Text>
            </>
          ) : (
            <>
              <Text style={{ fontSize: 52 }}>🏃💨</Text>
              <Text style={[typography.h1, { color: palette.red, textAlign: "center" }]}>
                Ouff, enfin arrivé !
              </Text>
              <Text style={[typography.h3, { color: colors.text, textAlign: "center", marginTop: 4 }]}>
                Alors, c'est comment sur place ?
              </Text>
              <View style={styles.options}>
                {OPTIONS.map((o) => {
                  const meta = CROWD_META[o.level];
                  const active = selected === o.level;
                  return (
                    <Pressable
                      key={o.level}
                      disabled={loading}
                      onPress={() => setSelected(o.level)}
                      style={[
                        styles.option,
                        {
                          backgroundColor: active ? meta.color : meta.soft,
                          borderColor: meta.color,
                          borderWidth: active ? 3 : 2
                        }
                      ]}
                    >
                      <Text style={{ fontSize: 30 }}>{o.icon}</Text>
                      <Text
                        style={[
                          typography.caption,
                          { color: active ? "#fff" : meta.color, fontWeight: "800", textAlign: "center" }
                        ]}
                      >
                        {meta.label}
                      </Text>
                      <Text
                        style={[
                          typography.small,
                          { color: active ? "rgba(255,255,255,0.9)" : colors.textMuted, textAlign: "center" }
                        ]}
                      >
                        {o.sub}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={[typography.caption, { color: palette.orangeDark, fontWeight: "800", textAlign: "center" }]}>
                🏆 +50 ⛁ Wereat Points pour ta contribution à la communauté
              </Text>
              <Pressable
                disabled={!selected || loading}
                onPress={confirm}
                style={[
                  styles.confirmBtn,
                  { backgroundColor: selected ? palette.orange : colors.border, opacity: selected ? 1 : 0.6 }
                ]}
              >
                <Text style={{ color: "#fff", fontWeight: "900" }}>
                  {loading ? "Envoi…" : "Confirmer et gagner mes points"}
                </Text>
              </Pressable>
              <Pressable onPress={clearArrivalPrompt} disabled={loading}>
                <Text style={[typography.caption, { color: colors.textMuted, fontWeight: "700" }]}>Pas maintenant</Text>
              </Pressable>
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
    paddingVertical: spacing.l,
    alignItems: "center",
    gap: 4
  },
  confirmBtn: {
    width: "100%",
    paddingVertical: spacing.m,
    borderRadius: radius.pill,
    alignItems: "center"
  }
});

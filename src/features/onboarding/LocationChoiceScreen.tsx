import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppStackParamList } from "@/navigation/types";
import { palette, radius, shadows, spacing, typography, useAppColors } from "@/theme";
import { useAppStore } from "@/store/appStore";
import { getCurrentPosition } from "@/services/location";
import { updateProfile } from "@/services/auth";
import { useAuthStore } from "@/store/authStore";

type Props = NativeStackScreenProps<AppStackParamList, "LocationChoice">;

export function LocationChoiceScreen({ navigation }: Props) {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const setCenter = useAppStore((s) => s.setCenter);
  const setLocationLabel = useAppStore((s) => s.setLocationLabel);
  const requestAddressPick = useAppStore((s) => s.requestAddressPick);
  const session = useAuthStore((s) => s.session);
  const setProfile = useAuthStore((s) => s.setProfile);
  const [loading, setLoading] = useState(false);

  const finish = async () => {
    if (session) {
      const profile = await updateProfile(session.userId, { hasOnboarded: true });
      setProfile(profile);
    }
    navigation.popToTop();
    navigation.navigate("Main", { screen: "Carte" });
  };

  const useMyPosition = async () => {
    setLoading(true);
    try {
      const pos = await getCurrentPosition();
      setCenter(pos);
      setLocationLabel("Ma position actuelle");
      await finish();
    } finally {
      setLoading(false);
    }
  };

  const enterAddress = () => {
    requestAddressPick((a) => {
      setCenter(a.location);
      setLocationLabel(a.label);
      finish();
    });
    navigation.navigate("SearchAddress");
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={styles.emoji}>📍</Text>
      <Text style={[typography.h1, { color: colors.text, textAlign: "center" }]}>
        Où es-tu, maintenant ?
      </Text>
      <Text style={[typography.body, { color: colors.textMuted, textAlign: "center", marginBottom: spacing.xl }]}>
        Wereat affiche les lieux autour de toi avec leur affluence en temps réel.
      </Text>

      <Pressable
        onPress={useMyPosition}
        disabled={loading}
        style={[styles.card, { backgroundColor: palette.red }, shadows.fab]}
      >
        <Text style={{ fontSize: 30 }}>🎯</Text>
        <View>
          <Text style={[typography.h3, { color: "#fff" }]}>Utiliser ma position actuelle</Text>
          <Text style={[typography.caption, { color: "rgba(255,255,255,0.85)" }]}>
            {loading ? "Localisation en cours…" : "Géolocalisation GPS activée"}
          </Text>
        </View>
      </Pressable>

      <Pressable
        onPress={enterAddress}
        style={[styles.card, { backgroundColor: colors.card, borderColor: palette.orange, borderWidth: 2 }, shadows.soft]}
      >
        <Text style={{ fontSize: 30 }}>⌨️</Text>
        <View>
          <Text style={[typography.h3, { color: colors.text }]}>Entrer une adresse précise</Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            Autocomplétion de l'adresse souhaitée
          </Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.xl, justifyContent: "center" },
  emoji: { fontSize: 52, textAlign: "center", marginBottom: spacing.m },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.l,
    borderRadius: radius.l,
    padding: spacing.l,
    marginTop: spacing.l
  }
});

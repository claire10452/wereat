import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppStackParamList } from "@/navigation/types";
import { Button } from "@/components/Button";
import { palette, radius, spacing, typography, useAppColors } from "@/theme";
import { useAppStore } from "@/store/appStore";

type Props = NativeStackScreenProps<AppStackParamList, "PremiumPayment">;

// Maquette officielle (voir assets/mockups/paiement-abonnement.png)
export function PremiumPaymentScreen({ navigation, route }: Props) {
  const plan = route.params?.plan ?? "annual";
  const price = plan === "annual" ? "4,99 €" : "6,99 €";
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const setPremium = useAppStore((s) => s.setPremium);
  const [card, setCard] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const subscribe = () => {
    setLoading(true);
    setTimeout(() => {
      setPremium(true);
      setLoading(false);
      setDone(true);
    }, 900);
  };

  if (done) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
        <View style={styles.doneBox}>
          <Text style={{ fontSize: 56 }}>🎉</Text>
          <Text style={[typography.h1, { color: colors.text, textAlign: "center" }]}>
            Bienvenue dans Wereat Premium !
          </Text>
          <Text style={[typography.body, { color: colors.textMuted, textAlign: "center" }]}>
            Ton abonnement de {price}/mois est actif. Tes points sont désormais doublés ⭐
          </Text>
          <Button title="Retour à mon profil" onPress={() => navigation.popToTop()} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: spacing.m }} keyboardShouldPersistTaps="handled">
          <Text style={[typography.h1, { color: colors.text }]}>Paiement</Text>
          <Text style={[typography.body, { color: colors.textMuted }]}>
            Wereat Premium · {plan === "annual" ? "facturation annuelle" : "facturation mensuelle"} · <Text style={{ fontWeight: "900", color: palette.orangeDark }}>{price}</Text>
          </Text>

          <View style={styles.payRow}>
            <Pressable style={styles.walletBtn} onPress={subscribe}>
              <Text style={{ color: "#fff", fontWeight: "800" }}> G Pay</Text>
            </Pressable>
            <Pressable style={styles.walletBtn} onPress={subscribe}>
              <Text style={{ color: "#fff", fontWeight: "800" }}>🍎 Pay</Text>
            </Pressable>
          </View>

          <View style={[styles.cardSection, { borderColor: palette.orange }]}>
            <Text style={[typography.caption, { color: palette.orangeDark, fontWeight: "900", letterSpacing: 1 }]}>
              CARTE BANCAIRE
            </Text>
            <Text style={[styles.label, { color: colors.text }]}>Numéro de carte</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
              placeholder="0000 0000 0000 0000"
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              value={card}
              onChangeText={setCard}
            />
            <View style={{ flexDirection: "row", gap: spacing.m }}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: colors.text }]}>Expiration</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
                  placeholder="MM/AA"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="number-pad"
                  value={expiry}
                  onChangeText={setExpiry}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: colors.text }]}>CVC</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
                  placeholder="123"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="number-pad"
                  secureTextEntry
                  value={cvc}
                  onChangeText={setCvc}
                />
              </View>
            </View>
            <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.s }]}>
              🔒 Paiement 100 % sécurisé et chiffré
            </Text>
          </View>

          <Button title={`S'abonner maintenant · ${price}`} variant="accent" onPress={subscribe} loading={loading} />
          <Pressable onPress={() => navigation.goBack()} style={{ alignItems: "center" }}>
            <Text style={[typography.caption, { color: colors.textMuted, fontWeight: "800" }]}>Annuler</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  payRow: { flexDirection: "row", gap: spacing.m },
  walletBtn: {
    flex: 1,
    height: 48,
    borderRadius: radius.m,
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center"
  },
  cardSection: { borderWidth: 2, borderRadius: radius.l, padding: spacing.l, gap: spacing.s },
  label: { ...typography.caption, fontWeight: "800", marginBottom: 6 },
  input: {
    height: 52,
    borderRadius: radius.m,
    paddingHorizontal: spacing.l,
    fontSize: 15,
    borderWidth: 1.5
  },
  doneBox: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.m, padding: spacing.xl }
});

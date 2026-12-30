import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "@/navigation/types";
import { Button } from "@/components/Button";
import { palette, radius, spacing, typography, useAppColors } from "@/theme";
import { useAppStore } from "@/store/appStore";
import { verifyOtp } from "@/services/auth";
import { useAuthStore } from "@/store/authStore";
import { DEV_OTP } from "@/services/mockBackend";
import { isSupabaseConfigured } from "@/services/supabaseClient";

type Props = NativeStackScreenProps<AuthStackParamList, "Otp">;

export function OtpScreen({ route, navigation }: Props) {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const setSession = useAuthStore((s) => s.setSession);
  const { contact } = route.params;
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const t = setInterval(() => setCountdown((c) => (c > 0 ? c - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  const submit = async () => {
    setError(null);
    setLoading(true);
    try {
      const session = await verifyOtp(contact, code.trim());
      setSession(session);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Code invalide");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={styles.emoji}>📲</Text>
      <Text style={[typography.h1, { color: colors.text }]}>Vérifie ton identité</Text>
      <Text style={[typography.body, { color: colors.textMuted, textAlign: "center" }]}>
        Un code à 6 chiffres a été envoyé à <Text style={{ fontWeight: "800", color: colors.text }}>{contact}</Text>
        {!isSupabaseConfigured ? (
          <Text>{" "}(démo : {DEV_OTP})</Text>
        ) : null}
      </Text>

      <TextInput
        ref={inputRef}
        style={[styles.codeInput, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
        value={code}
        onChangeText={(t) => setCode(t.replace(/[^0-9]/g, "").slice(0, 6))}
        keyboardType="number-pad"
        maxLength={6}
        placeholder="------"
        placeholderTextColor={colors.textMuted}
        textAlign="center"
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button title="Vérifier le code" onPress={submit} loading={loading} disabled={code.length !== 6} />
      <Text
        style={[typography.caption, { color: countdown > 0 ? colors.textMuted : palette.red, fontWeight: "800", marginTop: spacing.m }]}
        onPress={countdown === 0 ? () => setCountdown(30) : undefined}
      >
        {countdown > 0 ? `Renvoyer le code dans ${countdown}s` : "Renvoyer le code"}
      </Text>
      <Text
        style={[typography.caption, { color: colors.textMuted, marginTop: spacing.s }]}
        onPress={() => navigation.goBack()}
      >
        ← Modifier le contact
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.xl, justifyContent: "center", alignItems: "center" },
  emoji: { fontSize: 48, marginBottom: spacing.m },
  codeInput: {
    width: "100%",
    height: 64,
    borderRadius: radius.m,
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: 10,
    marginVertical: spacing.l,
    borderWidth: 1.5
  },
  error: { color: palette.red, marginBottom: spacing.s, fontWeight: "700" }
});

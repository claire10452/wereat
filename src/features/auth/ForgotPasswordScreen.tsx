import React, { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "@/navigation/types";
import { Button } from "@/components/Button";
import { palette, radius, spacing, typography, useAppColors } from "@/theme";
import { useAppStore } from "@/store/appStore";
import { requestPasswordReset, resetPassword } from "@/services/auth";
import { DEV_OTP } from "@/services/mockBackend";
import { isSupabaseConfigured } from "@/services/supabaseClient";

type Props = NativeStackScreenProps<AuthStackParamList, "ForgotPassword">;

export function ForgotPasswordScreen({ navigation }: Props) {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const [contact, setContact] = useState("");
  const [step, setStep] = useState<"request" | "code">("request");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const sendCode = async () => {
    setError(null);
    setLoading(true);
    try {
      await requestPasswordReset(contact.trim());
      setStep("code");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setLoading(false);
    }
  };

  const confirm = async () => {
    setError(null);
    setLoading(true);
    try {
      await resetPassword(contact.trim(), code.trim(), password);
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Code invalide");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={styles.emoji}>🔑</Text>
      <Text style={[typography.h1, { color: colors.text, textAlign: "center" }]}>
        {done ? "C'est bon !" : step === "request" ? "Mot de passe oublié ?" : "Nouveau mot de passe"}
      </Text>

      {done ? (
        <>
          <Text style={[typography.body, { color: colors.textMuted, textAlign: "center" }]}>
            Ton mot de passe a été mis à jour. Connecte-toi avec tes nouveaux identifiants.
          </Text>
          <Button title="Retour à la connexion" onPress={() => navigation.navigate("Login")} />
        </>
      ) : step === "request" ? (
        <>
          <Text style={[typography.body, { color: colors.textMuted, textAlign: "center" }]}>
            Indique ton e-mail ou ton téléphone, on t'envoie un code de réinitialisation.
          </Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
            placeholder="E-mail ou téléphone"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            value={contact}
            onChangeText={setContact}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button title="Envoyer le code" onPress={sendCode} loading={loading} disabled={!contact} />
        </>
      ) : (
        <>
          <Text style={[typography.body, { color: colors.textMuted, textAlign: "center" }]}>
            Code envoyé à {contact} {!isSupabaseConfigured ? `(démo : ${DEV_OTP})` : ""}
          </Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
            placeholder="Code à 6 chiffres"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            maxLength={6}
            value={code}
            onChangeText={setCode}
          />
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
            placeholder="Nouveau mot de passe"
            placeholderTextColor={colors.textMuted}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button title="Réinitialiser" onPress={confirm} loading={loading} disabled={code.length !== 6 || password.length < 6} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.xl, justifyContent: "center" },
  emoji: { fontSize: 48, textAlign: "center", marginBottom: spacing.m },
  input: {
    height: 52,
    borderRadius: radius.m,
    paddingHorizontal: spacing.l,
    fontSize: 15,
    borderWidth: 1.5,
    marginTop: spacing.l
  },
  error: { color: palette.red, marginTop: spacing.s, fontWeight: "700" }
});

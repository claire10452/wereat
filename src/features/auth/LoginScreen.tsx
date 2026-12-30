import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "@/navigation/types";
import { Button } from "@/components/Button";
import { palette, radius, spacing, typography, useAppColors } from "@/theme";
import { useAppStore } from "@/store/appStore";
import { signIn } from "@/services/auth";
import { useAuthStore } from "@/store/authStore";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const setSession = useAuthStore((s) => s.setSession);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError(null);
    setLoading(true);
    try {
      const session = await signIn(identifier.trim(), password);
      setSession(session);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={[styles.logo, { color: palette.red }]}>wereat<Text style={{ color: palette.orange }}>.</Text></Text>
        <Text style={[typography.h1, { color: colors.text }]}>Bon retour 👋</Text>
        <Text style={[typography.body, { color: colors.textMuted, marginBottom: spacing.l }]}>
          Connecte-toi avec ton e-mail ou ton téléphone.
        </Text>

        <Text style={[styles.label, { color: colors.text }]}>E-mail ou téléphone</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
          placeholder="lea@exemple.com ou +336…"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          keyboardType="email-address"
          value={identifier}
          onChangeText={setIdentifier}
        />
        <Text style={[styles.label, { color: colors.text }]}>Mot de passe</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
          placeholder="••••••••"
          placeholderTextColor={colors.textMuted}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Text
          onPress={() => navigation.navigate("ForgotPassword")}
          style={[typography.caption, { color: palette.red, fontWeight: "800", textAlign: "right", marginVertical: spacing.s }]}
        >
          Mot de passe oublié ?
        </Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button title="Se connecter" onPress={submit} loading={loading} disabled={!identifier || !password} />
        <View style={styles.footer}>
          <Text style={{ color: colors.textMuted }}>Pas encore de compte ? </Text>
          <Text style={{ color: palette.red, fontWeight: "800" }} onPress={() => navigation.navigate("Register")}>
            Inscris-toi
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: spacing.xl, justifyContent: "center" },
  logo: { fontSize: 34, fontWeight: "900", letterSpacing: -1, marginBottom: spacing.l },
  label: { ...typography.caption, fontWeight: "800", marginBottom: 6, marginTop: spacing.m },
  input: {
    height: 52,
    borderRadius: radius.m,
    paddingHorizontal: spacing.l,
    fontSize: 15,
    borderWidth: 1.5
  },
  error: { color: palette.red, marginBottom: spacing.s, fontWeight: "700" },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: spacing.l }
});

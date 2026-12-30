import React, { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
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

// Maquette officielle (voir assets/mockups/splash-screen-2.png)
import heroArt from "../../../assets/mockups/splash-screen-2.png";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

const DEMO_ID = "lea.martin@example.com";
const DEMO_PWD = "wereat-demo";

export function LoginScreen({ navigation }: Props) {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const setSession = useAuthStore((s) => s.setSession);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const doSignIn = async (id: string, pwd: string) => {
    setError(null);
    setLoading(true);
    try {
      const session = await signIn(id.trim(), pwd);
      setSession(session);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  const submit = () => doSignIn(identifier, password);
  const quickDemo = () => doSignIn(DEMO_ID, DEMO_PWD);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Image source={heroArt} style={styles.hero} resizeMode="contain" />
        <Text style={[typography.h1, { color: colors.text, textAlign: "center" }]}>Content de te revoir 👋</Text>
        <Text style={[typography.body, { color: colors.textMuted, textAlign: "center", marginBottom: spacing.l }]}>
          Connecte-toi pour voir le vibe autour de toi.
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
        <View style={[styles.input, styles.pwdRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <TextInput
            style={{ flex: 1, color: colors.text, fontSize: 15 }}
            placeholder="Ton mot de passe"
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showPwd}
            value={password}
            onChangeText={setPassword}
          />
          <Pressable onPress={() => setShowPwd((v) => !v)} hitSlop={8}>
            <Text style={{ fontSize: 18 }}>{showPwd ? "🙈" : "👁️"}</Text>
          </Pressable>
        </View>

        <Text
          onPress={() => navigation.navigate("ForgotPassword")}
          style={[typography.caption, { color: palette.red, fontWeight: "800", textAlign: "right", marginVertical: spacing.s }]}
        >
          Mot de passe oublié ?
        </Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button title="Se connecter" onPress={submit} loading={loading} disabled={!identifier || !password} />

        <View style={styles.divider}>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
          <Text style={[typography.caption, { color: colors.textMuted }]}>OU CONTINUER AVEC</Text>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
        </View>
        <View style={styles.socialRow}>
          <Pressable style={[styles.socialBtn, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={quickDemo}>
            <Text style={{ fontSize: 18, fontWeight: "900", color: "#4285F4" }}>G</Text>
            <Text style={[typography.caption, { color: colors.text, fontWeight: "700" }]}>Google</Text>
          </Pressable>
          <Pressable style={[styles.socialBtn, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={quickDemo}>
            <Text style={{ fontSize: 18, color: colors.text }}>🍎</Text>
            <Text style={[typography.caption, { color: colors.text, fontWeight: "700" }]}>Apple</Text>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={{ color: colors.textMuted }}>Pas encore de compte ? </Text>
          <Text style={{ color: palette.red, fontWeight: "800" }} onPress={() => navigation.navigate("Register")}>
            Inscris-toi
          </Text>
        </View>
        <Text style={[styles.brand, { color: palette.orange }]}>WEREAT</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: spacing.xl, justifyContent: "center" },
  hero: { width: "100%", height: 150, marginBottom: spacing.m },
  label: { ...typography.caption, fontWeight: "800", marginBottom: 6, marginTop: spacing.m },
  input: {
    height: 52,
    borderRadius: radius.m,
    paddingHorizontal: spacing.l,
    fontSize: 15,
    borderWidth: 1.5
  },
  pwdRow: { flexDirection: "row", alignItems: "center", gap: spacing.s },
  error: { color: palette.red, marginBottom: spacing.s, fontWeight: "700" },
  divider: { flexDirection: "row", alignItems: "center", gap: spacing.m, marginVertical: spacing.l },
  dividerLine: { flex: 1, height: 1 },
  socialRow: { flexDirection: "row", gap: spacing.m },
  socialBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 48,
    borderRadius: radius.m,
    borderWidth: 1.5
  },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: spacing.l },
  brand: { textAlign: "center", fontWeight: "900", letterSpacing: 4, marginTop: spacing.l, fontSize: 13 }
});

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
import { signUp } from "@/services/auth";

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

function Field({
  label,
  ...props
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "email-address" | "phone-pad" | "numeric";
  secureTextEntry?: boolean;
  colors: any;
}) {
  return (
    <View>
      <Text style={[styles.label, { color: props.colors.text }]}>{label}</Text>
      <TextInput
        style={[styles.input, { backgroundColor: props.colors.surface, color: props.colors.text, borderColor: props.colors.border }]}
        placeholder={props.placeholder}
        placeholderTextColor={props.colors.textMuted}
        value={props.value}
        onChangeText={props.onChangeText}
        keyboardType={props.keyboardType ?? "default"}
        secureTextEntry={props.secureTextEntry}
        autoCapitalize={label === "E-mail" ? "none" : "words"}
      />
    </View>
  );
}

export function RegisterScreen({ navigation }: Props) {
  const colors = useAppColors(useAppStore((s) => s.themeMode));
  const [nom, setNom] = useState("");
  const [prenoms, setPrenoms] = useState("");
  const [dateNaissance, setDateNaissance] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const valid =
    nom && prenoms && /^\d{4}-\d{2}-\d{2}$/.test(dateNaissance) && email.includes("@") &&
    telephone.length >= 8 && password.length >= 6 && password === confirm;

  const submit = async () => {
    setError(null);
    if (password !== confirm) {
      setError("Les mots de passe ne correspondent pas");
      return;
    }
    setLoading(true);
    try {
      const { contact } = await signUp({ nom, prenoms, dateNaissance, email, telephone, password });
      navigation.navigate("Otp", { contact });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur d'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={[typography.h1, { color: colors.text }]}>Créer un compte ✨</Text>
        <Text style={[typography.body, { color: colors.textMuted, marginBottom: spacing.m }]}>
          Rejoins Wereat et cumule des points partout où tu manges.
        </Text>

        <Field label="Nom" value={nom} onChangeText={setNom} placeholder="Martin" colors={colors} />
        <Field label="Prénoms" value={prenoms} onChangeText={setPrenoms} placeholder="Léa" colors={colors} />
        <Field label="Date de naissance" value={dateNaissance} onChangeText={setDateNaissance} placeholder="AAAA-MM-JJ" keyboardType="numeric" colors={colors} />
        <Field label="E-mail" value={email} onChangeText={setEmail} placeholder="lea@exemple.com" keyboardType="email-address" colors={colors} />
        <Field label="Numéro de téléphone" value={telephone} onChangeText={setTelephone} placeholder="+33 6 12 34 56 78" keyboardType="phone-pad" colors={colors} />
        <Field label="Mot de passe" value={password} onChangeText={setPassword} placeholder="6 caractères min." secureTextEntry colors={colors} />
        <Field label="Confirmer le mot de passe" value={confirm} onChangeText={setConfirm} placeholder="••••••••" secureTextEntry colors={colors} />

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={{ height: spacing.l }} />
        <Button title="Inscription" onPress={submit} loading={loading} disabled={!valid} />
        <View style={styles.footer}>
          <Text style={{ color: colors.textMuted }}>Déjà un compte ? </Text>
          <Text style={{ color: palette.red, fontWeight: "800" }} onPress={() => navigation.goBack()}>
            Connecte-toi
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: spacing.xl, justifyContent: "center" },
  label: { ...typography.caption, fontWeight: "800", marginBottom: 6, marginTop: spacing.m },
  input: { height: 52, borderRadius: radius.m, paddingHorizontal: spacing.l, fontSize: 15, borderWidth: 1.5 },
  error: { color: palette.red, marginTop: spacing.m, fontWeight: "700" },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: spacing.l }
});

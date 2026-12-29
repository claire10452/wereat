import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "@/navigation/types";
import { Button } from "@/components/Button";
import { palette, spacing, typography } from "@/theme";

type Props = NativeStackScreenProps<AuthStackParamList, "Splash">;

export function SplashScreen({ navigation }: Props) {
  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(rise, { toValue: 0, damping: 14, useNativeDriver: true })
    ]).start();
  }, [fade, rise]);

  return (
    <View style={styles.container}>
      <Animated.View style={{ opacity: fade, transform: [{ translateY: rise }] }}>
        <Text style={styles.logo}>
          wereat<Text style={{ color: palette.orange }}>.</Text>
        </Text>
        <Text style={styles.tagline}>
          Découvre où manger maintenant, sans faire la queue.
        </Text>
        <Text style={styles.sub}>
          Affluence en temps réel · Navigation intégrée · Fidélité universelle
        </Text>
      </Animated.View>

      <Animated.View style={[styles.actions, { opacity: fade }]}>
        <Button
          title="Connexion"
          onPress={() => navigation.navigate("Login")}
          size="l"
        />
        <Button
          title="Inscription"
          variant="outline"
          onPress={() => navigation.navigate("Register")}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.white,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
    gap: 80
  },
  logo: { fontSize: 52, fontWeight: "900", color: palette.red, letterSpacing: -2, textAlign: "center" },
  tagline: { ...typography.h2, textAlign: "center", marginTop: spacing.m, color: palette.ink },
  sub: { ...typography.caption, textAlign: "center", marginTop: spacing.s, color: palette.gray500 },
  actions: { width: "100%", gap: spacing.m }
});

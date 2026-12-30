import React, { useEffect, useRef } from "react";
import { Animated, Image, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "@/navigation/types";
import { Button } from "@/components/Button";
import { palette, spacing, typography } from "@/theme";

// Maquette officielle (voir assets/mockups/splash-screen.png)
import splashLogo from "../../../assets/mockups/splash-screen.png";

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
      <Animated.View style={{ opacity: fade, transform: [{ translateY: rise }], alignItems: "center" }}>
        <Image source={splashLogo} style={styles.logo} resizeMode="contain" />
        <Text style={styles.tagline}>
          Découvre où manger maintenant, sans faire la queue.
        </Text>
        <Text style={styles.sub}>
          Affluence en temps réel · Navigation intégrée · Fidélité universelle
        </Text>
      </Animated.View>

      <Animated.View style={[styles.actions, { opacity: fade }]}>
        <Button
          title="Créer un compte"
          onPress={() => navigation.navigate("Register")}
          size="l"
        />
        <Button
          title="J'ai déjà un compte"
          variant="outline"
          onPress={() => navigation.navigate("Login")}
        />
        <Text style={styles.demo}>
          Démo : lea.martin@example.com / wereat-demo · OTP 123456
        </Text>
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
  logo: { width: 220, height: 220 },
  tagline: { ...typography.h2, textAlign: "center", marginTop: spacing.m, color: palette.ink },
  sub: { ...typography.caption, textAlign: "center", marginTop: spacing.s, color: palette.gray500 },
  actions: { width: "100%", gap: spacing.m },
  demo: { ...typography.caption, textAlign: "center", color: palette.gray500, marginTop: spacing.s }
});

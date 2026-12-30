import { useColorScheme } from "react-native";

export const palette = {
  red: "#E8332A",
  redDark: "#C2231B",
  redSoft: "#FDECEA",
  orange: "#FF7A1A",
  orangeDark: "#E86A00",
  orangeSoft: "#FFF1E4",
  green: "#1FA971",
  greenSoft: "#E4F6EE",
  amber: "#F5A623",
  amberSoft: "#FDF3DF",
  ink: "#191410",
  gray900: "#3B342E",
  gray500: "#8A8178",
  gray300: "#D8D2CB",
  gray100: "#F4F1ED",
  white: "#FFFFFF",
  black: "#000000"
} as const;

export interface ThemeColors {
  background: string;
  surface: string;
  card: string;
  text: string;
  textMuted: string;
  primary: string;
  primarySoft: string;
  accent: string;
  accentSoft: string;
  border: string;
  tabBar: string;
  danger: string;
  success: string;
  warning: string;
}

export const lightColors: ThemeColors = {
  background: palette.white,
  surface: palette.gray100,
  card: palette.white,
  text: palette.ink,
  textMuted: palette.gray500,
  primary: palette.red,
  primarySoft: palette.redSoft,
  accent: palette.orange,
  accentSoft: palette.orangeSoft,
  border: "#EFEAE3",
  tabBar: palette.white,
  danger: palette.red,
  success: palette.green,
  warning: palette.amber
};

export const darkColors: ThemeColors = {
  background: "#14100D",
  surface: "#1E1915",
  card: "#241E19",
  text: "#FBF7F2",
  textMuted: "#A79E94",
  primary: "#FF5147",
  primarySoft: "#3A1B18",
  accent: palette.orange,
  accentSoft: "#3A2716",
  border: "#332B24",
  tabBar: "#1E1915",
  danger: "#FF5147",
  success: "#3BC98A",
  warning: palette.amber
};

export const radius = {
  s: 10,
  m: 16,
  l: 24,
  xl: 32,
  pill: 999
} as const;

export const spacing = {
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 24,
  xxl: 32
} as const;

export const typography = {
  display: { fontSize: 34, fontWeight: "800" as const, letterSpacing: -0.5 },
  h1: { fontSize: 26, fontWeight: "800" as const, letterSpacing: -0.4 },
  h2: { fontSize: 20, fontWeight: "800" as const },
  h3: { fontSize: 17, fontWeight: "700" as const },
  body: { fontSize: 15, fontWeight: "400" as const },
  bodyBold: { fontSize: 15, fontWeight: "700" as const },
  caption: { fontSize: 13, fontWeight: "500" as const },
  small: { fontSize: 11, fontWeight: "600" as const, letterSpacing: 0.4 }
};

export const shadows = {
  soft: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3
  },
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6
  },
  fab: {
    shadowColor: palette.red,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8
  }
} as const;

export type ThemeMode = "light" | "dark" | "system";

export function useAppColors(mode: ThemeMode): ThemeColors {
  const system = useColorScheme();
  const resolved = mode === "system" ? system : mode;
  return resolved === "dark" ? darkColors : lightColors;
}

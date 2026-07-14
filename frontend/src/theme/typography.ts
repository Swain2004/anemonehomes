import { Platform } from "react-native";

export const typography = {
  hero: { fontSize: 36, fontWeight: "300" as const, letterSpacing: 0.8, lineHeight: 44 },
  h1: { fontSize: 28, fontWeight: "400" as const, letterSpacing: 0.5, lineHeight: 36 },
  h2: { fontSize: 22, fontWeight: "500" as const, letterSpacing: 0.3, lineHeight: 28 },
  h3: { fontSize: 18, fontWeight: "500" as const, letterSpacing: 0.2, lineHeight: 24 },
  body: { fontSize: 15, fontWeight: "400" as const, lineHeight: 24, letterSpacing: 0.1 },
  caption: { fontSize: 12, fontWeight: "400" as const, letterSpacing: 0.5, lineHeight: 18 },
  label: { fontSize: 12, fontWeight: "600" as const, letterSpacing: 1.2, textTransform: "uppercase" as const },
};

export const spacing = {
  xs: 6,
  sm: 12,
  md: 20,
  lg: 32,
  xl: 48,
  xxl: 64,
};

export const radii = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  pill: 999,
};

export const shadows = {
  soft: Platform.select({
    ios: { shadowColor: "#8C6A45", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 24 },
    android: { elevation: 4 },
    web: { boxShadow: "0px 8px 24px rgba(140, 106, 69, 0.08)" },
  }),
  medium: Platform.select({
    ios: { shadowColor: "#151515", shadowOffset: { width: 0, height: 16 }, shadowOpacity: 0.12, shadowRadius: 40 },
    android: { elevation: 10 },
    web: { boxShadow: "0px 16px 40px rgba(21, 21, 21, 0.12)" },
  }),
  glass: Platform.select({
    ios: { shadowColor: "#000000", shadowOffset: { width: 0, height: 24 }, shadowOpacity: 0.2, shadowRadius: 60 },
    android: { elevation: 20 },
    web: { boxShadow: "0px 24px 60px rgba(0, 0, 0, 0.2)" },
  }),
};

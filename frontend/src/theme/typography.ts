import { Platform } from "react-native";

export const typography = {
  hero:    { fontSize: 36, fontWeight: "300" as const, letterSpacing: 0.8,  lineHeight: 44 },
  h1:      { fontSize: 28, fontWeight: "400" as const, letterSpacing: 0.5,  lineHeight: 36 },
  h2:      { fontSize: 22, fontWeight: "500" as const, letterSpacing: 0.3,  lineHeight: 28 },
  h3:      { fontSize: 18, fontWeight: "500" as const, letterSpacing: 0.2,  lineHeight: 24 },
  body:    { fontSize: 15, fontWeight: "400" as const, lineHeight: 24,      letterSpacing: 0.1 },
  bodySmall: { fontSize: 13, fontWeight: "400" as const, lineHeight: 20,    letterSpacing: 0.1 },
  caption: { fontSize: 12, fontWeight: "400" as const, letterSpacing: 0.5,  lineHeight: 18 },
  label:   { fontSize: 12, fontWeight: "600" as const, letterSpacing: 1.2,  textTransform: "uppercase" as const },
  micro:   { fontSize: 10, fontWeight: "500" as const, letterSpacing: 0.8,  lineHeight: 14 },
};

// ─── 8-pt spacing system ─────────────────────────────────────────────────────
export const spacing = {
  xxs: 4,
  xs:  8,
  sm:  12,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
  xxxl: 64,
  section: 80,
};

// ─── Border radii ────────────────────────────────────────────────────────────
export const radii = {
  xs:   4,
  sm:   8,
  md:   12,
  lg:   16,
  xl:   20,
  xxl:  28,
  pill:  999,
};

// ─── Shadows — platform-adaptive with bronze tint ────────────────────────────
export const shadows = {
  subtle: Platform.select({
    ios: { shadowColor: "#8C6A45", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8 },
    android: { elevation: 2 },
    web: { boxShadow: "0px 2px 8px rgba(140, 106, 69, 0.04)" },
  }),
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
  elevated: Platform.select({
    ios: { shadowColor: "#151515", shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.16, shadowRadius: 48 },
    android: { elevation: 16 },
    web: { boxShadow: "0px 20px 48px rgba(21, 21, 21, 0.16)" },
  }),
  glass: Platform.select({
    ios: { shadowColor: "#000000", shadowOffset: { width: 0, height: 24 }, shadowOpacity: 0.2, shadowRadius: 60 },
    android: { elevation: 20 },
    web: { boxShadow: "0px 24px 60px rgba(0, 0, 0, 0.2)" },
  }),
};

// ─── Touch target sizes (accessibility) ──────────────────────────────────────
export const touchTargets = {
  minimum: 44,    // Apple HIG minimum
  comfortable: 48,
  large: 56,
};

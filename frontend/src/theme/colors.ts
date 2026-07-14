// ==========================================================
// 9 ANEMONE HEIGHTS — COLOR THEME (PREMIUM LUXURY REDESIGN)
// ==========================================================

export const palette = {
  warmIvory: "#FAF7F2",
  champagneGold: "#C8A97E",
  softBeige: "#EFEBE1",
  charcoal: "#151515",
  bronze: "#8C6A45",
  forestGreen: "#1E3A2F",
  white: "#FFFFFF",
  black: "#0A0A0A",
  // Extended luxury palette
  deepCharcoal: "#1C1C1C",
  mist: "#F5F2ED",
  sand: "#D4C5AB",
  warmGray: "#9E978D",
  slate: "#3A3833",
  cream: "#FDF8F0",
  // Feedback colours — muted luxury tones
  success: "#3D7A56",
  warning: "#C08B3F",
  error: "#B35045",
  info: "#5B7FA0",
};

export const statusColors = {
  available: palette.forestGreen,
  reserved: palette.champagneGold,
  sold: palette.bronze,
};

export const lightTheme = {
  background: palette.warmIvory,
  surface: palette.white,
  surfaceAlt: palette.softBeige,
  surfaceElevated: palette.cream,
  textPrimary: palette.charcoal,
  textSecondary: "#6E6A62",
  textTertiary: "#A09B92",
  accent: palette.champagneGold,
  accentSecondary: palette.bronze,
  accentMuted: palette.sand,
  border: "#E0D7C9",
  borderSubtle: "#EBE6DC",
  divider: "#E8E2D8",
  overlay: "rgba(21, 21, 21, 0.5)",
  shimmerBase: "#EBE6DC",
  shimmerHighlight: "#F5F2ED",
  cardShadow: "rgba(140, 106, 69, 0.06)",
  ...statusColors,
};

export const darkTheme = {
  background: palette.black,
  surface: "#1A1A18",
  surfaceAlt: "#242321",
  surfaceElevated: "#2C2B28",
  textPrimary: palette.warmIvory,
  textSecondary: "#A8A399",
  textTertiary: "#6E6A62",
  accent: palette.champagneGold,
  accentSecondary: palette.bronze,
  accentMuted: "#5A4E3E",
  border: "#36332C",
  borderSubtle: "#2A2824",
  divider: "#302D26",
  overlay: "rgba(0, 0, 0, 0.7)",
  shimmerBase: "#242321",
  shimmerHighlight: "#36332C",
  cardShadow: "rgba(0, 0, 0, 0.3)",
  ...statusColors,
};

export type ThemeColors = typeof lightTheme;

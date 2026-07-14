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
  textPrimary: palette.charcoal,
  textSecondary: "#6E6A62",
  accent: palette.champagneGold,
  accentSecondary: palette.bronze,
  border: "#E0D7C9",
  ...statusColors,
};

export const darkTheme = {
  background: palette.black,
  surface: "#1A1A18",
  surfaceAlt: "#242321",
  textPrimary: palette.warmIvory,
  textSecondary: "#A8A399",
  accent: palette.champagneGold,
  accentSecondary: palette.bronze,
  border: "#36332C",
  ...statusColors,
};

export type ThemeColors = typeof lightTheme;

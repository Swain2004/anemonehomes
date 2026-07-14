import { useColorScheme } from "react-native";
import { lightTheme, darkTheme, palette, statusColors, ThemeColors } from "./colors";
import { typography, spacing, radii, shadows, touchTargets } from "./typography";

export { palette, statusColors, typography, spacing, radii, shadows, touchTargets };
export type { ThemeColors };

export function useTheme() {
  // 9 Anemone Heights is a premium luxury app designed exclusively in dark mode.
  const colors: ThemeColors = darkTheme;
  return { colors, typography, spacing, radii, shadows, touchTargets, isDark: true };
}

export function statusColor(status: "AVAILABLE" | "RESERVED" | "SOLD") {
  switch (status) {
    case "AVAILABLE":
      return statusColors.available;
    case "RESERVED":
      return statusColors.reserved;
    case "SOLD":
      return statusColors.sold;
  }
}

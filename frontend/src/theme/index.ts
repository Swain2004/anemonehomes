import { useColorScheme } from "react-native";
import { lightTheme, darkTheme, palette, statusColors, ThemeColors } from "./colors";
import { typography, spacing, radii, shadows } from "./typography";

export { palette, statusColors, typography, spacing, radii, shadows };
export type { ThemeColors };

export function useTheme() {
  const scheme = useColorScheme();
  const colors: ThemeColors = scheme === "dark" ? darkTheme : lightTheme;
  return { colors, typography, spacing, radii, shadows, isDark: scheme === "dark" };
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

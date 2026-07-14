import React, { useRef } from "react";
import { View, ViewProps, StyleSheet } from "react-native";
import { useTheme } from "@/theme";

export function AppCard({ style, children, ...rest }: ViewProps) {
  const { colors, radii, spacing, shadows } = useTheme();
  return (
    <View
      style={[
        styles.base,
        shadows.soft,
        {
          backgroundColor: colors.surface,
          borderRadius: radii.lg,
          padding: spacing.lg,
          borderColor: colors.border,
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: StyleSheet.hairlineWidth,
  },
});

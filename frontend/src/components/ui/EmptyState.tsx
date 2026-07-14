import React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { useTheme } from "@/theme";
import { AppText } from "./AppText";
import { AppButton } from "./AppButton";

interface Props {
  /** Decorative icon/emoji displayed above the title */
  icon?: string;
  /** Heading text */
  title: string;
  /** Descriptive body text below the heading */
  subtitle?: string;
  /** Optional CTA button */
  actionLabel?: string;
  /** CTA callback */
  onAction?: () => void;
  /** Style overrides */
  style?: ViewStyle;
}

/**
 * Premium empty state — every empty screen should feel intentional
 * and beautiful, not bare. Uses elegant spacing, soft accents,
 * and optional action buttons.
 */
export function EmptyState({
  icon = "◇",
  title,
  subtitle,
  actionLabel,
  onAction,
  style,
}: Props) {
  const { colors, spacing, radii } = useTheme();

  return (
    <Animated.View
      entering={FadeInUp.duration(600).springify().damping(20)}
      style={[styles.container, style]}
    >
      {/* Decorative icon ring */}
      <View
        style={[
          styles.iconRing,
          {
            backgroundColor: colors.accent + "0D",
            borderColor: colors.accent + "22",
            borderRadius: radii.pill,
          },
        ]}
      >
        <AppText
          variant="hero"
          color={colors.accent}
          style={{ fontSize: 32, lineHeight: 40 }}
        >
          {icon}
        </AppText>
      </View>

      <AppText
        variant="h3"
        color={colors.textPrimary}
        center
        style={{ marginTop: spacing.lg }}
      >
        {title}
      </AppText>

      {subtitle && (
        <AppText
          variant="body"
          color={colors.textSecondary}
          center
          style={{
            marginTop: spacing.xs,
            maxWidth: 280,
            lineHeight: 22,
          }}
        >
          {subtitle}
        </AppText>
      )}

      {actionLabel && onAction && (
        <View style={{ marginTop: spacing.xl }}>
          <AppButton
            label={actionLabel}
            onPress={onAction}
            variant="outline"
          />
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  iconRing: {
    width: 80,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
});

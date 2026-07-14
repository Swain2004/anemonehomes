import React, { useRef } from "react";
import { View, Pressable, Animated, ActivityIndicator, StyleSheet, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/theme";
import { AppText } from "./AppText";

interface Props {
  label: string;
  onPress: () => void;
  variant?: "primary" | "outline" | "ghost";
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export function AppButton({ label, onPress, variant = "primary", loading, disabled, style }: Props) {
  const { colors, radii, spacing, shadows } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;

  function pressIn() {
    Animated.spring(scale, { toValue: 0.96, damping: 20, stiffness: 300, useNativeDriver: true }).start();
  }
  function pressOut() {
    Animated.spring(scale, { toValue: 1, damping: 15, stiffness: 250, useNativeDriver: true }).start();
  }

  const isPrimary = variant === "primary";

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style, isPrimary && shadows.medium]}>
      <Pressable
        onPressIn={pressIn}
        onPressOut={pressOut}
        onPress={onPress}
        disabled={disabled || loading}
        style={({ pressed }) => [
          styles.base,
          {
            borderRadius: radii.pill,
            opacity: disabled ? 0.5 : 1,
            overflow: "hidden",
            borderWidth: variant === "outline" ? 1 : 0,
            borderColor: variant === "outline" ? colors.accent : "transparent",
            backgroundColor: variant === "outline" && pressed ? colors.accent + "11" : "transparent",
          },
        ]}
      >
        {isPrimary ? (
          <LinearGradient
            colors={[colors.accent, colors.accentSecondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.gradient, { paddingVertical: spacing.md, paddingHorizontal: spacing.xl }]}
          >
            {loading ? (
              <ActivityIndicator color={colors.background} />
            ) : (
              <AppText variant="label" color={colors.background} style={{ letterSpacing: 1.5 }}>
                {label}
              </AppText>
            )}
          </LinearGradient>
        ) : (
          <View style={[styles.gradient, { paddingVertical: spacing.md, paddingHorizontal: spacing.xl }]}>
            {loading ? (
              <ActivityIndicator color={colors.accent} />
            ) : (
              <AppText variant="label" color={colors.accent} style={{ letterSpacing: 1.5 }}>
                {label}
              </AppText>
            )}
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
  },
  gradient: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
});

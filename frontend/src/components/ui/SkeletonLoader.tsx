import React, { useRef, useEffect } from "react";
import { View, Animated, StyleSheet, ViewStyle } from "react-native";
import { useTheme } from "@/theme";

interface Props {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

/**
 * Premium shimmer skeleton — replaces plain spinners with an elegant
 * pulsing placeholder that matches the luxury aesthetic.
 */
export function SkeletonLoader({ width = "100%", height = 16, borderRadius = 8, style }: Props) {
  const { colors } = useTheme();
  const shimmer = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, {
          toValue: 0.85,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmer, {
          toValue: 0.4,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: colors.shimmerBase,
          opacity: shimmer,
        },
        style,
      ]}
    />
  );
}

/**
 * Skeleton card — a full card-shaped loading placeholder.
 */
export function SkeletonCard({ style }: { style?: ViewStyle }) {
  const { colors, radii, spacing } = useTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderRadius: radii.lg,
          borderColor: colors.borderSubtle,
          padding: spacing.lg,
        },
        style,
      ]}
    >
      <SkeletonLoader width="40%" height={10} borderRadius={4} />
      <View style={{ height: spacing.md }} />
      <SkeletonLoader width="70%" height={20} borderRadius={6} />
      <View style={{ height: spacing.lg }} />
      <SkeletonLoader width="100%" height={12} borderRadius={4} />
      <View style={{ height: spacing.xs }} />
      <SkeletonLoader width="85%" height={12} borderRadius={4} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
  },
});

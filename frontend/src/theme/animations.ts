/**
 * ─── Premium Animation Utilities ──────────────────────────────────────────────
 * Reusable animation presets for a luxury feel across the app.
 * Uses react-native Animated API for broad compatibility.
 */
import { Animated, Easing } from "react-native";

// ─── Spring presets ──────────────────────────────────────────────────────────
export const SPRING = {
  gentle: { damping: 24, stiffness: 120, useNativeDriver: true },
  snappy: { damping: 18, stiffness: 200, useNativeDriver: true },
  bouncy: { damping: 12, stiffness: 180, useNativeDriver: true },
  stiff:  { damping: 30, stiffness: 280, useNativeDriver: true },
} as const;

// ─── Timing presets ──────────────────────────────────────────────────────────
export const TIMING = {
  fast:   { duration: 200, easing: Easing.bezier(0.25, 0.1, 0.25, 1), useNativeDriver: true },
  normal: { duration: 350, easing: Easing.bezier(0.25, 0.1, 0.25, 1), useNativeDriver: true },
  slow:   { duration: 600, easing: Easing.bezier(0.16, 1, 0.3, 1), useNativeDriver: true },
  luxury: { duration: 800, easing: Easing.bezier(0.22, 1, 0.36, 1), useNativeDriver: true },
} as const;

// ─── Shimmer effect for loading states ──────────────────────────────────────
export function createShimmer(value: Animated.Value) {
  return Animated.loop(
    Animated.sequence([
      Animated.timing(value, {
        toValue: 1,
        duration: 1200,
        easing: Easing.bezier(0.4, 0, 0.6, 1),
        useNativeDriver: true,
      }),
      Animated.timing(value, {
        toValue: 0,
        duration: 1200,
        easing: Easing.bezier(0.4, 0, 0.6, 1),
        useNativeDriver: true,
      }),
    ])
  );
}

// ─── Staggered entrance for lists ───────────────────────────────────────────
export function staggerEntrance(
  values: Animated.Value[],
  config: {
    baseDelay?: number;
    staggerMs?: number;
    toValue?: number;
    duration?: number;
  } = {}
) {
  const { baseDelay = 100, staggerMs = 60, toValue = 1, duration = 450 } = config;
  return Animated.stagger(
    staggerMs,
    values.map((v) =>
      Animated.timing(v, {
        toValue,
        duration,
        delay: baseDelay,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
        useNativeDriver: true,
      })
    )
  );
}

// ─── Scale press feedback ───────────────────────────────────────────────────
export function pressIn(scale: Animated.Value, to = 0.96) {
  Animated.spring(scale, { toValue: to, ...SPRING.snappy }).start();
}

export function pressOut(scale: Animated.Value) {
  Animated.spring(scale, { toValue: 1, ...SPRING.gentle }).start();
}

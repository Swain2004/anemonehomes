import React, { useRef } from "react";
import { Pressable, Animated, StyleSheet, ActivityIndicator } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { AppText } from "@/components/ui/AppText";

interface Props {
  label: string;
  onPress: () => void;
  accent: string;
  variant?: "fill" | "outline" | "ghost";
  loading?: boolean;
  disabled?: boolean;
  small?: boolean;
}

export function LuxuryButton({
  label, onPress, accent, variant = "fill", loading, disabled, small,
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  function pressIn() {
    Animated.spring(scale, { toValue: 0.94, damping: 20, stiffness: 300, useNativeDriver: true }).start();
  }
  function pressOut() {
    Animated.spring(scale, { toValue: 1, damping: 15, stiffness: 250, useNativeDriver: true }).start();
  }

  const py = small ? 7 : 11;
  const px = small ? 14 : 20;

  return (
    <Animated.View style={{ transform: [{ scale }], opacity: disabled ? 0.45 : 1 }}>
      <Pressable
        onPressIn={pressIn}
        onPressOut={pressOut}
        onPress={onPress}
        disabled={disabled || loading}
      >
        {variant === "fill" ? (
          <LinearGradient
            colors={[accent, accent + "BB"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.base, { paddingVertical: py, paddingHorizontal: px, borderRadius: 999 }]}
          >
            {loading
              ? <ActivityIndicator color="#0A0806" size="small" />
              : <AppText variant="label" color="#0A0806" style={{ fontSize: 11 }}>{label}</AppText>}
          </LinearGradient>
        ) : (
          <Animated.View
            style={[
              styles.base,
              {
                paddingVertical: py,
                paddingHorizontal: px,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: accent,
                backgroundColor: variant === "outline" ? accent + "11" : "transparent",
              },
            ]}
          >
            {loading
              ? <ActivityIndicator color={accent} size="small" />
              : <AppText variant="label" color={accent} style={{ fontSize: 11 }}>{label}</AppText>}
          </Animated.View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: "center", justifyContent: "center" },
});

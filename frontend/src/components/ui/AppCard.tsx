import React, { useRef } from "react";
import { View, Pressable, Animated, StyleSheet, ViewStyle, Platform } from "react-native";
import { useTheme } from "@/theme";
import { pressIn, pressOut } from "@/theme/animations";
import { BlurView } from "expo-blur";

interface Props {
  style?: ViewStyle;
  children: React.ReactNode;
  variant?: "default" | "elevated" | "glass" | "outline";
  onPress?: () => void;
}

export function AppCard({ style, children, variant = "default", onPress, ...rest }: Props) {
  const { colors, radii, spacing, shadows } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;

  const isPressable = !!onPress;

  const handlePressIn = () => isPressable && pressIn(scale, 0.98);
  const handlePressOut = () => isPressable && pressOut(scale);

  // ─── Variants ───
  let cardStyle: any = {
    borderRadius: radii.xl,
    padding: spacing.lg,
  };

  if (variant === "default") {
    cardStyle = {
      ...cardStyle,
      backgroundColor: colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.borderSubtle,
      ...shadows.subtle,
    };
  } else if (variant === "elevated") {
    cardStyle = {
      ...cardStyle,
      backgroundColor: colors.surfaceElevated,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.borderSubtle,
      ...shadows.elevated,
    };
  } else if (variant === "outline") {
    cardStyle = {
      ...cardStyle,
      backgroundColor: "transparent",
      borderWidth: 1,
      borderColor: colors.borderSubtle,
    };
  } else if (variant === "glass") {
    cardStyle = {
      ...cardStyle,
      backgroundColor: Platform.OS === "web" ? "rgba(255,255,255,0.05)" : "transparent",
      borderWidth: 1,
      borderColor: colors.borderSubtle,
      overflow: "hidden", // for blur view
    };
  }

  const InnerContent = () => (
    <>
      {variant === "glass" && Platform.OS !== "web" && (
        <BlurView
          intensity={40}
          tint={colors.background === "#0A0A0A" ? "dark" : "light"}
          style={StyleSheet.absoluteFillObject}
        />
      )}
      {/* Semi-transparent overlay to ensure contrast on glass cards */}
      {variant === "glass" && (
         <View style={[StyleSheet.absoluteFillObject, { backgroundColor: colors.background, opacity: 0.4 }]} />
      )}
      <View style={{ zIndex: 1 }}>{children}</View>
    </>
  );

  return (
    <Animated.View style={[{ transform: [{ scale }] }, cardStyle, style]} {...rest}>
      {isPressable ? (
        <Pressable
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={onPress}
          style={styles.pressable}
        >
          <InnerContent />
        </Pressable>
      ) : (
        <InnerContent />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pressable: {
    flex: 1,
  },
});


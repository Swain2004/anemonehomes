import React from "react";
import { Pressable, StyleSheet, ViewStyle } from "react-native";
import { useTheme } from "@/theme";

interface Props {
  label: string;
  style: ViewStyle;
  onPress: () => void;
}

export function Hotspot({ style, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.wrapper,
        style,
        {
          backgroundColor: pressed ? "rgba(255, 255, 255, 0.2)" : "rgba(255, 255, 255, 0.05)",
          borderWidth: 1,
          borderColor: "rgba(255, 255, 255, 0.3)",
          borderRadius: 8,
        }
      ]}
    />
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
  },
});

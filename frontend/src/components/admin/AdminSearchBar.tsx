import React, { useRef } from "react";
import {
  View, TextInput, Pressable, Animated, StyleSheet,
} from "react-native";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";

interface Props {
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  accent?: string;
}

export function AdminSearchBar({ value, onChangeText, placeholder = "Search…", accent }: Props) {
  const { colors, spacing, radii } = useTheme();
  const focused = useRef(new Animated.Value(0)).current;
  const accentColor = accent ?? colors.accent;

  function onFocus() {
    Animated.timing(focused, { toValue: 1, duration: 200, useNativeDriver: false }).start();
  }
  function onBlur() {
    Animated.timing(focused, { toValue: 0, duration: 200, useNativeDriver: false }).start();
  }

  const borderColor = focused.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.border, accentColor],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          borderColor,
          borderRadius: radii.pill,
          backgroundColor: colors.surface,
          paddingHorizontal: spacing.md,
        },
      ]}
    >
      <AppText variant="body" color={colors.textSecondary} style={{ marginRight: 8 }}>
        ⌕
      </AppText>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        style={[styles.input, { color: colors.textPrimary }]}
        onFocus={onFocus}
        onBlur={onBlur}
      />
      {value.length > 0 && (
        <Pressable onPress={() => onChangeText("")}>
          <AppText variant="caption" color={colors.textSecondary}>✕</AppText>
        </Pressable>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    height: 44,
  },
  input: { flex: 1, fontSize: 14 },
});

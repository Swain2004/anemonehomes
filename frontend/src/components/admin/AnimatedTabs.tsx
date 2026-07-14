import React, { useRef } from "react";
import { View, Pressable, Animated, StyleSheet, useWindowDimensions } from "react-native";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";

export interface Tab {
  key: string;
  label: string;
  accentColor: string;
}

interface Props {
  tabs: Tab[];
  activeKey: string;
  onChange: (key: string) => void;
}

export function AnimatedTabs({ tabs, activeKey, onChange }: Props) {
  const { colors, radii, spacing } = useTheme();
  const { width: W } = useWindowDimensions();
  const activeIdx = tabs.findIndex((t) => t.key === activeKey);
  const tabW = (W - spacing.lg * 2) / tabs.length;
  const slideAnim = useRef(new Animated.Value(activeIdx * tabW)).current;

  function handlePress(tab: Tab, idx: number) {
    Animated.spring(slideAnim, {
      toValue: idx * tabW,
      damping: 20,
      stiffness: 200,
      useNativeDriver: true,
    }).start();
    onChange(tab.key);
  }

  const activeTab = tabs.find((t) => t.key === activeKey)!;

  return (
    <View
      style={[
        styles.container,
        {
          marginHorizontal: spacing.lg,
          backgroundColor: colors.surface,
          borderRadius: radii.lg,
          borderColor: colors.border,
        },
      ]}
    >
      {/* Sliding pill */}
      <Animated.View
        style={[
          styles.pill,
          {
            width: tabW - 8,
            borderRadius: radii.md,
            backgroundColor: activeTab.accentColor + "22",
            borderColor: activeTab.accentColor + "55",
            transform: [{ translateX: slideAnim }],
          },
        ]}
      />
      {/* Tab labels */}
      {tabs.map((tab, i) => {
        const isActive = tab.key === activeKey;
        return (
          <Pressable
            key={tab.key}
            style={[styles.tab, { width: tabW }]}
            onPress={() => handlePress(tab, i)}
          >
            <AppText
              variant="label"
              color={isActive ? tab.accentColor : colors.textSecondary}
              style={{ fontSize: 13 }}
            >
              {tab.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    borderWidth: 1,
    padding: 4,
    position: "relative",
  },
  pill: {
    position: "absolute",
    top: 4,
    left: 4,
    bottom: 4,
    borderWidth: 1,
  },
  tab: {
    alignItems: "center",
    paddingVertical: 12,
    zIndex: 1,
  },
});

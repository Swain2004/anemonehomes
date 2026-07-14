import React, { useRef, useEffect } from "react";
import { View, Animated, StyleSheet } from "react-native";
import { useTheme } from "@/theme";

export function SkeletonRow({ columns = 5 }: { columns?: number }) {
  const { colors } = useTheme();
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(shimmer, { toValue: 0, duration: 900, useNativeDriver: true }),
      ]),
    ).start();
  }, []);

  const opacity = shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.7] });

  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      {Array.from({ length: columns }).map((_, i) => (
        <Animated.View
          key={i}
          style={[
            styles.cell,
            {
              backgroundColor: colors.surfaceAlt,
              opacity,
              flex: i === columns - 1 ? 1 : 1.2,
              borderRadius: 6,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  cell: { height: 14 },
});

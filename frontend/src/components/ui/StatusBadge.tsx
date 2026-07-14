import React from "react";
import { View, StyleSheet } from "react-native";
import { statusColor } from "@/theme";
import { AppText } from "./AppText";

type FlatStatus = "AVAILABLE" | "RESERVED" | "SOLD";

const labels: Record<FlatStatus, string> = {
  AVAILABLE: "Available",
  RESERVED: "Reserved",
  SOLD: "Sold",
};

export function StatusBadge({ status }: { status: FlatStatus }) {
  const color = statusColor(status);
  return (
    <View style={[styles.badge, { backgroundColor: `${color}22`, borderColor: color }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <AppText variant="caption" color={color}>
        {labels[status]}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});

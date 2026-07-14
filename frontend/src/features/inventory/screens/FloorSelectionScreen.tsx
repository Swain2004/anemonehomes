import React from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { AppCard } from "@/components/ui/AppCard";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import type {
  FloorSelectionRoute,
  CustomerInventoryNavigation,
} from "@/navigation/types/CustomerInventoryStackTypes";

// ─── Placeholder screen ───────────────────────────────────────────────────────
// This screen will show the floor picker for a selected category:
//   - List of floors (minFloor → maxFloor)
//   - Available unit count per floor
//   - Tap a floor → FlatSelection
//
// Navigation wiring is complete and ready.

export function FloorSelectionScreen() {
  const { colors, spacing, radii } = useTheme();
  const route = useRoute<FloorSelectionRoute>();
  const navigation = useNavigation<CustomerInventoryNavigation>();

  const { categoryName, categoryId, buildingId, minFloor, maxFloor } = route.params;

  // Generate a list of floor numbers descending (top floor shown first)
  const floors = Array.from(
    { length: maxFloor - minFloor + 1 },
    (_, i) => maxFloor - i,
  );

  function handleFloorTap(floorNumber: number) {
    navigation.navigate("FlatSelection", {
      categoryName,
      categoryId,
      buildingId,
      floorNumber,
    });
  }

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={[styles.scroll, { padding: spacing.lg, paddingBottom: spacing.xxl }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Breadcrumb */}
        <AppText variant="label" color={colors.accent} style={styles.breadcrumb}>
          Inventory · {categoryName} · Floor Selection
        </AppText>

        <AppText variant="hero" style={{ marginTop: spacing.xs }}>
          Select Floor
        </AppText>
        <AppText variant="body" color={colors.textSecondary} style={{ marginTop: spacing.sm }}>
          Floor cards and availability counts will be implemented here.
        </AppText>

        {/* Architecture info card */}
        <AppCard style={{ marginTop: spacing.xl }}>
          <InfoRow label="Category" value={categoryName} colors={colors} />
          <InfoRow label="Floor range" value={`${minFloor}–${maxFloor}`} colors={colors} />
          <InfoRow label="Next screen" value="FlatSelection" colors={colors} last />
        </AppCard>

        {/* Stubbed floor list — tappable, navigates forward */}
        <AppText variant="label" color={colors.accent} style={{ marginTop: spacing.xl, marginBottom: spacing.sm }}>
          Floors ({floors.length})
        </AppText>

        {floors.map((floor) => (
          <View
            key={floor}
            style={[
              styles.floorRow,
              {
                borderColor: colors.border,
                borderRadius: radii.md,
                backgroundColor: colors.surface,
                marginBottom: spacing.sm,
              },
            ]}
          >
            <View style={{ flex: 1 }}>
              <AppText variant="h3">Floor {floor}</AppText>
              <AppText variant="caption" color={colors.textSecondary} style={{ marginTop: 2 }}>
                Unit availability count — coming soon
              </AppText>
            </View>
            <AppText
              variant="label"
              color={colors.accent}
              onPress={() => handleFloorTap(floor)}
              style={{ paddingLeft: spacing.md }}
            >
              →
            </AppText>
          </View>
        ))}
      </ScrollView>
    </ScreenContainer>
  );
}

function InfoRow({
  label,
  value,
  colors,
  last,
}: {
  label: string;
  value: string;
  colors: any;
  last?: boolean;
}) {
  return (
    <View
      style={[
        styles.row,
        !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
      ]}
    >
      <AppText variant="caption" color={colors.textSecondary} style={{ flex: 1 }}>
        {label}
      </AppText>
      <AppText variant="body" style={{ flex: 1, textAlign: "right" }}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1 },
  breadcrumb: { marginBottom: 4 },
  row: { flexDirection: "row", paddingVertical: 10 },
  floorRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
});

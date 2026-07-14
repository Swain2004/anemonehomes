import React from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { AppCard } from "@/components/ui/AppCard";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import type {
  FlatSelectionRoute,
  CustomerInventoryNavigation,
} from "@/navigation/types/CustomerInventoryStackTypes";

// ─── Placeholder screen ───────────────────────────────────────────────────────
// This screen will show the flat grid for a floor × category combination:
//   - Grid of flat cards with colour-coded availability
//   - Tap a flat → FlatDetails
//
// Navigation wiring is complete and ready.

// Stub flat number generator — produces realistic flat numbers from inventory spec.
// e.g. Majestic Floor 12 → 1201, 1202, 1203
// Real data comes from the API (flatsApi.search).
function stubFlatNumbers(categoryName: string, floorNumber: number): string[] {
  const base = floorNumber * 100;
  const suffixMap: Record<string, number[]> = {
    Majestic:      [1, 2],
    Imperial:      [3, 4],
    Palacia:       [6, 7],
    "Smart Living": [1, 2, 3, 4, 5],
  };
  const suffixes = suffixMap[categoryName] ?? [1, 2];
  return suffixes.map((s) => `${base + s}`);
}

export function FlatSelectionScreen() {
  const { colors, spacing, radii } = useTheme();
  const route = useRoute<FlatSelectionRoute>();
  const navigation = useNavigation<CustomerInventoryNavigation>();

  const { categoryName, categoryId, buildingId, floorNumber } = route.params;

  const flatNumbers = stubFlatNumbers(categoryName, floorNumber);

  // In real implementation: navigate with the API-resolved flatId.
  // For now, navigate with a placeholder to demonstrate the chain.
  function handleFlatTap(flatNumber: string) {
    navigation.navigate("FlatDetails", {
      flatId: `STUB_${flatNumber}`,  // replaced with real UUID from API in real impl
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
          Inventory · {categoryName} · Floor {floorNumber}
        </AppText>

        <AppText variant="hero" style={{ marginTop: spacing.xs }}>
          Floor {floorNumber}
        </AppText>
        <AppText variant="body" color={colors.textSecondary} style={{ marginTop: spacing.sm }}>
          Colour-coded flat availability grid will be implemented here.
        </AppText>

        {/* Architecture info card */}
        <AppCard style={{ marginTop: spacing.xl }}>
          <InfoRow label="Category" value={categoryName} colors={colors} />
          <InfoRow label="Floor" value={String(floorNumber)} colors={colors} />
          <InfoRow label="Stub flats" value={flatNumbers.join(", ")} colors={colors} />
          <InfoRow label="Next screen" value="FlatDetails" colors={colors} last />
        </AppCard>

        {/* Stub flat grid */}
        <AppText variant="label" color={colors.accent} style={{ marginTop: spacing.xl, marginBottom: spacing.sm }}>
          Flats on Floor {floorNumber}
        </AppText>
        <View style={styles.grid}>
          {flatNumbers.map((fn) => (
            <View
              key={fn}
              style={[
                styles.flatCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.accent + "44",
                  borderRadius: radii.md,
                },
              ]}
            >
              <AppText variant="h3" style={{ textAlign: "center" }}>{fn}</AppText>
              <AppText
                variant="caption"
                color={colors.accent}
                style={{ textAlign: "center", marginTop: 6 }}
                onPress={() => handleFlatTap(fn)}
              >
                View →
              </AppText>
            </View>
          ))}
        </View>

        <AppText variant="caption" color={colors.textSecondary} style={{ marginTop: spacing.lg }}>
          * Stub data. Real flat numbers, availability, and pricing will come from the API.
        </AppText>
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
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  flatCard: {
    width: "30%",
    aspectRatio: 1,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
  },
});

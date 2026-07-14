import React from "react";
import { View, ScrollView, Pressable, ActivityIndicator, StyleSheet } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { AppCard } from "@/components/ui/AppCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { useFloorDetail } from "../hooks/useInventory";
import { FloorCategoryGroup, Flat } from "../types";

/**
 * IMPORTANT: This screen contains NO conditional logic like
 * "if floorNumber <= 11 show Smart Living". It simply renders
 * whatever category groups the backend returns for this floor —
 * which floors have which categories is entirely a backend/data
 * concern (see FlatCategory model). This keeps the UI correct
 * automatically if the business changes the floor/category split.
 */
export function FloorScreen() {
  const { colors, spacing, radii } = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { buildingId, floorNumber } = route.params;

  const { data: floor, isLoading } = useFloorDetail(buildingId, floorNumber);

  if (isLoading || !floor) {
    return (
      <ScreenContainer>
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl }}>
        <AppText variant="label" color={colors.accent}>
          Floor
        </AppText>
        <AppText variant="hero" style={{ marginBottom: spacing.lg }}>
          {floor.floorNumber}
        </AppText>

        {floor.categories.map((group: FloorCategoryGroup) => (
          <View key={group.categoryId} style={{ marginBottom: spacing.xl }}>
            <View style={styles.categoryHeader}>
              <View
                style={[
                  styles.categoryDot,
                  { backgroundColor: group.colorHex ?? colors.accent, borderRadius: radii.pill },
                ]}
              />
              <AppText variant="h3">{group.name}</AppText>
            </View>

            <View style={styles.grid}>
              {group.flats.map((flat: Flat) => (
                <Pressable
                  key={flat.id}
                  style={styles.gridItem}
                  onPress={() => navigation.navigate("FlatDetails", { flatId: flat.id })}
                >
                  <AppCard style={{ paddingVertical: spacing.md }}>
                    <AppText variant="h3">{flat.flatNumber}</AppText>
                    <AppText variant="caption" color={colors.textSecondary} style={{ marginTop: 2 }}>
                      {flat.areaSqft.toLocaleString()} sq.ft
                    </AppText>
                    <View style={{ marginTop: spacing.sm }}>
                      <StatusBadge status={flat.status} />
                    </View>
                  </AppCard>
                </Pressable>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  categoryDot: {
    width: 8,
    height: 8,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  gridItem: {
    width: "47%",
  },
});

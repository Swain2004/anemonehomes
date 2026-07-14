import React from "react";
import { FlatList, Pressable, View, ActivityIndicator, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { AppCard } from "@/components/ui/AppCard";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { useCurrentBuilding } from "../hooks/useCurrentBuilding";
import { useFloorList } from "../hooks/useInventory";

export function BuildingScreen() {
  const { colors, spacing, radii } = useTheme();
  const navigation = useNavigation<any>();
  const { building, isLoading: buildingLoading } = useCurrentBuilding();
  const { data: floors, isLoading: floorsLoading } = useFloorList(building?.id);

  const isLoading = buildingLoading || floorsLoading;

  // Display floors top-down (18 at top), matching real building orientation.
  const orderedFloors = floors ? [...floors].sort((a, b) => b.floorNumber - a.floorNumber) : [];

  return (
    <ScreenContainer>
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm }}>
        <AppText variant="label" color={colors.accent}>
          Explore
        </AppText>
        <AppText variant="h1" style={{ marginTop: spacing.xs }}>
          {building?.name ?? "9 Anemone Heights"}
        </AppText>
        <AppText variant="caption" color={colors.textSecondary} style={{ marginTop: spacing.xs }}>
          Select a floor to view its residences
        </AppText>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={orderedFloors}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm }}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => navigation.navigate("Floor", { buildingId: building.id, floorNumber: item.floorNumber })}
            >
              <AppCard style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <View>
                  <AppText variant="h3">Floor {item.floorNumber}</AppText>
                  <AppText variant="caption" color={colors.textSecondary} style={{ marginTop: 4 }}>
                    {item._count.flats} residences
                  </AppText>
                </View>
                <AppText variant="h2" color={colors.accent}>
                  →
                </AppText>
              </AppCard>
            </Pressable>
          )}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
});

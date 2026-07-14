import React from "react";
import { View, ScrollView, ActivityIndicator, StyleSheet, Pressable, Image } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { useBuildingOverview, useCategoryFlats } from "../hooks/useInventory";
import { useCurrentBuilding } from "../hooks/useCurrentBuilding";
import { LinearGradient } from "expo-linear-gradient";
import { S3_IMAGES } from "@/config/s3Assets";

export function CategoryScreen() {
  const { colors, spacing, radii } = useTheme();
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { categoryName } = route.params;

  const { building, isLoading: isBuildingLoading } = useCurrentBuilding();
  
  const { data: overview, isLoading: isOverviewLoading } = useBuildingOverview(building?.id ?? "");
  
  const categoryId = overview?.flatCategories.find((c: any) => c.name === categoryName)?.id;
  const categoryDetails = overview?.flatCategories.find((c: any) => c.name === categoryName);

  const { data: flats, isLoading: isFlatsLoading } = useCategoryFlats(building?.id ?? "", categoryId);

  const isLoading = isBuildingLoading || isOverviewLoading || isFlatsLoading;

  if (isLoading) {
    return (
      <ScreenContainer>
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      </ScreenContainer>
    );
  }

  if (!categoryDetails || !flats) {
    return (
      <ScreenContainer>
        <View style={styles.center}>
          <AppText>Category not found</AppText>
        </View>
      </ScreenContainer>
    );
  }

  // Group flats by floor number
  const groupedByFloor = flats.reduce((acc: any, flat: any) => {
    const fn = flat.floor.floorNumber;
    if (!acc[fn]) acc[fn] = [];
    acc[fn].push(flat);
    return acc;
  }, {});

  const floorNumbers = Object.keys(groupedByFloor).map(Number).sort((a, b) => b - a);

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xxl }}>
        {/* Added Hero Image for the category as requested */}
        <View style={{ width: "100%", height: 250, backgroundColor: colors.surfaceAlt, marginBottom: spacing.md }}>
          <Image 
            source={{ uri: S3_IMAGES.building }} 
            style={{ width: "100%", height: "100%" }} 
            resizeMode="cover" 
          />
          {/* Subtle gradient overlay to make text readable if it was placed here, but we put text below */}
          <LinearGradient
            colors={["rgba(0,0,0,0)", "rgba(10,10,10,0.8)"]}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={{ position: "absolute", bottom: spacing.md, left: spacing.lg }}>
             <AppText variant="hero" color="#FFF">
              {categoryName}
            </AppText>
            <AppText variant="body" color="rgba(255,255,255,0.8)">
              {categoryDetails.areaSqft} Sq.Ft Residences • Floors {categoryDetails.minFloor} to {categoryDetails.maxFloor}
            </AppText>
          </View>
        </View>

        <View style={{ paddingHorizontal: spacing.lg }}>
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: "#4CAF50" }]} />
              <AppText variant="caption">Available</AppText>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: "#8D6E63" }]} />
              <AppText variant="caption">Sold / Reserved</AppText>
            </View>
          </View>

        {floorNumbers.map((floorNum) => (
          <View key={floorNum} style={{ marginBottom: spacing.xl }}>
            <AppText variant="h3" style={{ marginBottom: spacing.sm }}>
              Floor {floorNum}
            </AppText>
            <View style={styles.grid}>
              {groupedByFloor[floorNum].map((flat: any) => {
                const isAvailable = flat.status === "AVAILABLE";
                // Colors as requested: Green for not sold, Brown for sold
                const gradientColors = isAvailable 
                  ? ["#4CAF50", "#2E7D32"] as const 
                  : ["#8D6E63", "#5D4037"] as const;

                return (
                  <Pressable
                    key={flat.id}
                    style={styles.gridItem}
                    onPress={() => navigation.navigate("FlatDetails", { flatId: flat.id })}
                  >
                    <LinearGradient
                      colors={gradientColors}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={[styles.flatCard, { borderRadius: radii.md }]}
                    >
                      <AppText variant="h3" color="#FFF">{flat.flatNumber}</AppText>
                      <AppText variant="caption" color="rgba(255,255,255,0.8)" style={{ marginTop: 2 }}>
                        {flat.status}
                      </AppText>
                    </LinearGradient>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  legend: { flexDirection: "row", gap: 16, marginBottom: 24, paddingVertical: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: "rgba(255,255,255,0.1)" },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 12, height: 12, borderRadius: 6 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  gridItem: {
    width: "31%", // 3 columns
    aspectRatio: 1,
  },
  flatCard: {
    flex: 1,
    padding: 12,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
});

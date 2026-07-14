import React, { useEffect, useRef } from "react";
import { View, ScrollView, StyleSheet, Pressable, Image, Animated } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";

import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { AppCard } from "@/components/ui/AppCard";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { SkeletonLoader } from "@/components/ui/SkeletonLoader";
import { EmptyState } from "@/components/ui/EmptyState";
import { useBuildingOverview, useCategoryFlats } from "../hooks/useInventory";
import { useCurrentBuilding } from "../hooks/useCurrentBuilding";
import { S3_ASSETS } from "@/config/s3Assets";
import { staggerEntrance } from "@/theme/animations";

export function CategoryScreen() {
  const { colors, spacing, radii, shadows } = useTheme();
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { categoryName } = route.params;

  const { building, isLoading: isBuildingLoading } = useCurrentBuilding();
  const { data: overview, isLoading: isOverviewLoading } = useBuildingOverview(building?.id ?? "");
  
  const categoryDetails = overview?.flatCategories.find((c: any) => c.name === categoryName);
  const categoryId = categoryDetails?.id;
  const { data: flats, isLoading: isFlatsLoading } = useCategoryFlats(building?.id ?? "", categoryId);

  const isLoading = isBuildingLoading || isOverviewLoading || isFlatsLoading;

  // Stagger animation setup
  const contentAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!isLoading) {
      Animated.timing(contentAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();
    }
  }, [isLoading]);

  if (isLoading) {
    return (
      <ScreenContainer>
        <ScrollView contentContainerStyle={{ paddingBottom: spacing.xxl }} showsVerticalScrollIndicator={false}>
           <SkeletonLoader height={250} borderRadius={0} />
           <View style={{ padding: spacing.lg, gap: spacing.xl }}>
             <View style={{ gap: spacing.md }}>
               <SkeletonLoader width={100} height={24} />
               <View style={styles.grid}>
                 {Array.from({ length: 6 }).map((_, i) => (
                    <View key={i} style={styles.gridItem}>
                      <SkeletonLoader height={100} borderRadius={radii.md} />
                    </View>
                 ))}
               </View>
             </View>
           </View>
        </ScrollView>
      </ScreenContainer>
    );
  }

  if (!categoryDetails || !flats || flats.length === 0) {
    return (
      <ScreenContainer>
         <EmptyState
            icon="🏢"
            title="No Residences Found"
            subtitle={`We couldn't find any inventory data for ${categoryName}. Please check back later.`}
            actionLabel="GO BACK"
            onAction={() => navigation.goBack()}
         />
      </ScreenContainer>
    );
  }

  // Group flats by floor number
  const groupedByFloor = flats.reduce((acc: any, flat: any) => {
    const fn = flat.floor?.floorNumber || 0;
    if (!acc[fn]) acc[fn] = [];
    acc[fn].push(flat);
    return acc;
  }, {});

  const floorNumbers = Object.keys(groupedByFloor).map(Number).sort((a, b) => b - a);

  // Derive an image for the category (fallback to building if none)
  // For demonstration, you could map specific category names to specific images in S3_ASSETS
  const heroImageUri = S3_ASSETS.images.building; 

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xxl }} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: contentAnim }}>
          {/* Hero Image */}
          <View style={{ width: "100%", height: 280, backgroundColor: colors.surfaceAlt, marginBottom: spacing.lg }}>
            <Image 
              source={{ uri: heroImageUri }} 
              style={{ width: "100%", height: "100%" }} 
              resizeMode="cover" 
            />
            {/* Deep gradient for text legibility */}
            <LinearGradient
              colors={["transparent", "rgba(10,10,10,0.6)", colors.background]}
              locations={[0, 0.6, 1]}
              style={StyleSheet.absoluteFillObject}
            />
            <View style={{ position: "absolute", bottom: spacing.md, left: spacing.lg, right: spacing.lg }}>
               <AppText variant="label" color={colors.accent} style={{ letterSpacing: 2 }}>
                  RESIDENCES
               </AppText>
               <AppText variant="hero" color={colors.textPrimary} style={{ marginTop: 4 }}>
                {categoryName}
              </AppText>
              <AppText variant="body" color={colors.textSecondary} style={{ marginTop: 8 }}>
                {categoryDetails.areaSqft} Sq.Ft • Floors {categoryDetails.minFloor} to {categoryDetails.maxFloor}
              </AppText>
            </View>
          </View>

          <View style={{ paddingHorizontal: spacing.lg }}>
            <View style={[styles.legend, { borderColor: colors.divider }]}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.available }]} />
                <AppText variant="caption" color={colors.textSecondary}>Available</AppText>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.sold }]} />
                <AppText variant="caption" color={colors.textSecondary}>Sold / Reserved</AppText>
              </View>
            </View>

            {floorNumbers.map((floorNum) => (
              <View key={floorNum} style={{ marginBottom: spacing.xxl }}>
                <View style={{ flexDirection: "row", alignItems: "center", marginBottom: spacing.md, gap: spacing.sm }}>
                  <AppText variant="h3" color={colors.textPrimary}>
                    Floor {floorNum}
                  </AppText>
                  <View style={{ flex: 1, height: 1, backgroundColor: colors.divider }} />
                </View>
                
                <View style={styles.grid}>
                  {groupedByFloor[floorNum].map((flat: any) => {
                    const isAvailable = flat.status === "AVAILABLE";
                    const statusColor = isAvailable ? colors.available : colors.sold;
                    
                    return (
                      <Pressable
                        key={flat.id}
                        style={styles.gridItem}
                        onPress={() => navigation.navigate("FlatDetails", { flatId: flat.id })}
                      >
                        <AppCard
                          variant="glass"
                          style={[
                            styles.flatCard,
                            { 
                              borderColor: isAvailable ? colors.borderSubtle : "transparent",
                              padding: spacing.md,
                            }
                          ]}
                        >
                          <View style={{ alignItems: "flex-end", marginBottom: spacing.sm }}>
                             <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                          </View>
                          
                          <AppText variant="h2" color={colors.textPrimary} style={{ textAlign: "center" }}>
                            {flat.flatNumber}
                          </AppText>
                          <AppText 
                            variant="micro" 
                            color={isAvailable ? colors.available : colors.textTertiary} 
                            style={{ textAlign: "center", marginTop: 4, letterSpacing: 0.5 }}
                          >
                            {flat.status}
                          </AppText>
                        </AppCard>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>
        </Animated.View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  legend: { 
    flexDirection: "row", 
    gap: 20, 
    marginBottom: 32, 
    paddingVertical: 16, 
    borderTopWidth: 1, 
    borderBottomWidth: 1, 
    justifyContent: "center"
  },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  gridItem: {
    width: "31%", // roughly 3 columns
    aspectRatio: 0.9, // slightly taller than wide
  },
  flatCard: {
    flex: 1,
    justifyContent: "space-between",
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});


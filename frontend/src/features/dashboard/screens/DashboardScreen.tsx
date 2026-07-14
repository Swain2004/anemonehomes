import React from "react";
import { View, StyleSheet, ScrollView, useWindowDimensions } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { BuildingHero } from "../components/BuildingHero";
import { Hotspot } from "../components/Hotspot";
import { useAuthStore } from "@/store/authStore";

const HOTSPOTS: Array<{ label: string; top: string; left: string; width: string; height: string; route: string; params?: any }> = [
  { label: "Rooftop Garden", top: "5%", left: "40%", width: "20%", height: "15%", route: "Amenities" },
  { label: "Majestic", top: "50%", left: "30%", width: "20%", height: "15%", route: "Category", params: { categoryName: "Majestic" } },
  { label: "Palacia", top: "15%", left: "65%", width: "20%", height: "15%", route: "Category", params: { categoryName: "Palacia" } },
  { label: "Imperial", top: "15%", left: "15%", width: "20%", height: "15%", route: "Category", params: { categoryName: "Imperial" } },
  { label: "Smart Living", top: "70%", left: "40%", width: "20%", height: "20%", route: "Category", params: { categoryName: "Smart Living" } },
];

export function DashboardScreen() {
  const { colors, spacing } = useTheme();
  const navigation = useNavigation<any>();
  const { width: windowWidth } = useWindowDimensions();
  
  // Make the image BIG as requested, fully responsive across all devices
  const HERO_WIDTH = windowWidth * 0.95;
  const HERO_HEIGHT = HERO_WIDTH / 1.5;
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xxl }}>
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
          <AppText variant="label" color={colors.accent}>
            Welcome{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
          </AppText>
          <AppText variant="hero" style={{ marginTop: spacing.xs }}>
            9 Anemone Heights
          </AppText>
        </View>

        <View
          style={{
            width: HERO_WIDTH,
            height: HERO_HEIGHT,
            alignSelf: "center",
            marginTop: spacing.xl,
          }}
        >
          <BuildingHero width={HERO_WIDTH} height={HERO_HEIGHT} />
          {HOTSPOTS.map((spot) => (
            <Hotspot
              key={spot.label}
              label={spot.label}
              style={{ top: spot.top as any, left: spot.left as any, width: spot.width as any, height: spot.height as any }}
              onPress={() => {
                if (spot.route === "Category") {
                  navigation.navigate("Category", spot.params);
                } else {
                  // Placeholder for Amenities
                  navigation.navigate("Building");
                }
              }}
            />
          ))}
        </View>

        <AppText variant="caption" color={colors.textSecondary} center style={{ marginTop: spacing.lg, paddingHorizontal: spacing.xl }}>
          Tap any hotspot to explore that part of the residence.
        </AppText>

        <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.xxl }}>
          <AppText variant="caption" color={colors.textSecondary} onPress={logout}>
            Sign out
          </AppText>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({});

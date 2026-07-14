import React, { useState } from "react";
import { View, Image, StyleSheet, Platform, Alert, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { AnimatedTabs, Tab } from "@/components/admin/AnimatedTabs";
import { InventoryModule } from "../components/InventoryModule";
import { SalesModule } from "../components/SalesModule";
import { useCurrentBuilding } from "@/features/inventory/hooks/useCurrentBuilding";
import { useAuthStore } from "@/store/authStore";
import { S3_IMAGES } from "@/config/s3Assets";
import { SkeletonLoader } from "@/components/ui/SkeletonLoader";

// ─── Tab config — add new modules here only ───────────────────────────────────
const TABS: Tab[] = [
  { key: "inventory", label: "Inventory",  accentColor: "#2F6B3F" },
  { key: "sales",     label: "Sales",      accentColor: "#8C6A45" },
];

export function AdminDashboardScreen() {
  const { colors, spacing, radii } = useTheme();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { building } = useCurrentBuilding();
  const [activeTab, setActiveTab] = useState("inventory");

  function handleSignOut() {
    if (Platform.OS === "web") {
      if (window.confirm("Are you sure you want to sign out?")) {
        logout();
      }
    } else {
      Alert.alert("Sign Out", "Are you sure you want to sign out?", [
        { text: "Cancel", style: "cancel" },
        { text: "Sign Out", style: "destructive", onPress: () => logout() },
      ]);
    }
  }

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  });

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* ── Premium Header ── */}
      <Animated.View
        entering={FadeInDown.duration(600)}
        style={[
          styles.header,
          {
            paddingTop: insets.top + 10,
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
            ...Platform.select({
              ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
              android: { elevation: 4 },
            }),
          },
        ]}
      >
        <View style={styles.headerLeft}>
          <Image source={{ uri: S3_IMAGES.logo }} style={styles.logo} resizeMode="contain" />
          <View>
            <AppText variant="label" color={colors.accent}>9 Anemone Heights</AppText>
            <AppText variant="caption" color={colors.textSecondary}>
              Sales Team · {today}
            </AppText>
          </View>
        </View>
        <Pressable 
          style={styles.headerRight} 
          onPress={handleSignOut}
          hitSlop={8}
        >
          <View style={{ alignItems: "flex-end", marginRight: 10 }}>
            <AppText variant="label" color={colors.accent} style={{ fontSize: 13 }}>
              {user?.name?.split(" ")[0] ?? "Admin"}
            </AppText>
            <AppText variant="caption" color={colors.textSecondary} style={{ fontSize: 10 }}>
              Sign Out
            </AppText>
          </View>
          <View style={[styles.avatarRing, { borderColor: colors.accent + "55", borderRadius: radii.pill }]}>
            <AppText variant="label" color={colors.accent} style={{ fontSize: 13 }}>
              {user?.name?.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() ?? "A"}
            </AppText>
          </View>
        </Pressable>
      </Animated.View>

      {/* ── Greeting strip ── */}
      <Animated.View
        entering={FadeInDown.duration(500).delay(120)}
        style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.md }}
      >
        <AppText variant="h3" color={colors.textPrimary}>
          Good {getTimeOfDay()},{" "}
          <AppText variant="h3" color={colors.accent}>
            {user?.name?.split(" ")[0] ?? "Team"}
          </AppText>
        </AppText>
        <AppText variant="caption" color={colors.textSecondary} style={{ marginTop: 2 }}>
          {building?.name ?? "9 Anemone Heights"} — Sales Dashboard
        </AppText>
      </Animated.View>

      {/* ── Module tabs ── */}
      <Animated.View entering={FadeInDown.duration(500).delay(200)}>
        <AnimatedTabs tabs={TABS} activeKey={activeTab} onChange={setActiveTab} />
      </Animated.View>

      {/* ── Module content ── */}
      <View style={{ flex: 1, marginTop: spacing.md }}>
        {building?.id ? (
          activeTab === "inventory" ? (
            <InventoryModule buildingId={building.id} />
          ) : (
            <SalesModule buildingId={building.id} />
          )
        ) : (
          <View style={{ padding: spacing.xl, gap: spacing.md }}>
            <SkeletonLoader width="40%" height={24} />
            <SkeletonLoader width="100%" height={100} borderRadius={radii.md} />
            <SkeletonLoader width="100%" height={100} borderRadius={radii.md} />
          </View>

        )}
      </View>
    </View>
  );
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  headerRight: { flexDirection: "row", alignItems: "center" },
  logo: { width: 40, height: 26, borderRadius: 6 },
  avatarRing: {
    width: 38, height: 38,
    borderWidth: 1.5,
    alignItems: "center", justifyContent: "center",
  },
  loadingCenter: { flex: 1, alignItems: "center", justifyContent: "center" },
});

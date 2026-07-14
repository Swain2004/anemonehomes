import React, { useEffect, useRef } from "react";
import { View, ScrollView, StyleSheet, Image, Alert, Platform, Pressable, Animated } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { AppButton } from "@/components/ui/AppButton";
import { AppCard } from "@/components/ui/AppCard";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { useAuthStore } from "@/store/authStore";
import { S3_ASSETS } from "@/config/s3Assets";
import { staggerEntrance } from "@/theme/animations";

export function ProfileScreen() {
  const { colors, spacing, radii } = useTheme();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const headerAnim = useRef(new Animated.Value(0)).current;
  const cardAnim = useRef(new Animated.Value(0)).current;
  const brandAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    staggerEntrance([headerAnim, cardAnim, brandAnim], { staggerMs: 150 }).start();
  }, []);

  function handleSignOut() {
    if (Platform.OS === "web") {
      if (window.confirm("Are you sure you want to sign out?")) {
        logout();
      }
    } else {
      Alert.alert("Sign Out", "Are you sure you want to sign out?", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign Out",
          style: "destructive",
          onPress: () => logout(),
        },
      ]);
    }
  }

  const initials = user?.name
    ? user.name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()
    : "?";

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: spacing.xxl }]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, marginBottom: spacing.xl, opacity: headerAnim, transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}
        >
          <AppText variant="label" color={colors.accent}>
            Account
          </AppText>
          <AppText variant="hero" color={colors.textPrimary} style={{ marginTop: spacing.xs }}>
            Profile
          </AppText>
        </Animated.View>

        <Animated.View style={[styles.avatarSection, { opacity: cardAnim, transform: [{ translateY: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }]}>
          <LinearGradient
            colors={[colors.accent, colors.accentSecondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.avatarRing, { borderRadius: radii.pill }]}
          >
            <View
              style={[
                styles.avatarInner,
                { backgroundColor: colors.surface, borderRadius: radii.pill },
              ]}
            >
              <AppText variant="h1" color={colors.accent}>
                {initials}
              </AppText>
            </View>
          </LinearGradient>

          <AppText variant="h2" color={colors.textPrimary} style={{ marginTop: spacing.md, textAlign: "center" }}>
            {user?.name ?? "Resident"}
          </AppText>
          <AppText variant="caption" color={colors.textSecondary} style={{ marginTop: 4 }}>
            9 Anemone Heights · {user?.role === "ADMIN" ? "Sales Team" : "Resident"}
          </AppText>
        </Animated.View>

        <Animated.View
          style={{ paddingHorizontal: spacing.lg, marginTop: spacing.xl, opacity: cardAnim, transform: [{ translateY: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}
        >
          <AppText variant="label" color={colors.textSecondary} style={{ marginBottom: spacing.sm, marginLeft: spacing.xs }}>
            Contact Information
          </AppText>
          <AppCard variant="default">
            {user?.email && (
              <InfoRow
                label="Email"
                value={user.email}
                colors={colors}
                isLast={!user?.mobile}
              />
            )}
            {user?.mobile && (
              <InfoRow
                label="Mobile"
                value={user.mobile}
                colors={colors}
                isLast
              />
            )}
            {!user?.email && !user?.mobile && (
              <AppText variant="caption" color={colors.textSecondary}>
                No contact information on file.
              </AppText>
            )}
          </AppCard>
        </Animated.View>

        <Animated.View
          style={[styles.brandRow, { marginTop: spacing.xxl, opacity: brandAnim, transform: [{ translateY: brandAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }]}
        >
          <Image source={{ uri: S3_ASSETS.images.logo }} style={styles.logo} resizeMode="contain" />
          <AppText variant="caption" color={colors.textSecondary} center style={{ marginTop: 8 }}>
            9 Anemone Heights
          </AppText>
        </Animated.View>

        <Animated.View
          style={{ paddingHorizontal: spacing.lg, marginTop: spacing.xl, opacity: brandAnim, transform: [{ translateY: brandAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}
        >
          <AppButton
            label="SIGN OUT"
            onPress={handleSignOut}
            variant="outline"
          />
        </Animated.View>
      </ScrollView>
    </ScreenContainer>
  );
}

function InfoRow({
  label,
  value,
  colors,
  isLast,
}: {
  label: string;
  value: string;
  colors: any;
  isLast?: boolean;
}) {
  return (
    <View
      style={[
        styles.infoRow,
        !isLast && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderSubtle },
      ]}
    >
      <AppText variant="bodySmall" color={colors.textSecondary}>
        {label}
      </AppText>
      <AppText variant="body" color={colors.textPrimary}>{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1 },
  avatarSection: {
    alignItems: "center",
    paddingHorizontal: 24,
  },
  avatarRing: {
    width: 96,
    height: 96,
    alignItems: "center",
    justifyContent: "center",
    padding: 3,
  },
  avatarInner: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  brandRow: {
    alignItems: "center",
    paddingHorizontal: 24,
  },
  logo: {
    width: 90,
    height: 56,
    borderRadius: 10,
    opacity: 0.7,
  },
});


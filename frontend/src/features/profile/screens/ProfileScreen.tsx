import React from "react";
import { View, ScrollView, StyleSheet, Image, Alert, Platform, Pressable } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { AppButton } from "@/components/ui/AppButton";
import { AppCard } from "@/components/ui/AppCard";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { useAuthStore } from "@/store/authStore";
import { S3_IMAGES } from "@/config/s3Assets";

/**
 * Customer Profile screen.
 * Shows user identity info from the auth store and provides sign-out.
 */
export function ProfileScreen() {
  const { colors, spacing, radii } = useTheme();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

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

  /** Derive initials for the avatar placeholder */
  const initials = user?.name
    ? user.name
        .split(" ")
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
    : "?";

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: spacing.xxl }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Page header */}
        <Animated.View
          entering={FadeInDown.duration(500)}
          style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, marginBottom: spacing.lg }}
        >
          <AppText variant="label" color={colors.accent}>
            Account
          </AppText>
          <AppText variant="hero" style={{ marginTop: spacing.xs }}>
            Profile
          </AppText>
        </Animated.View>

        {/* Avatar hero */}
        <Animated.View entering={FadeInDown.duration(500).delay(100)} style={styles.avatarSection}>
          <LinearGradient
            colors={["#C9A76A", "#8C6A45"]}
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

          <AppText variant="h2" style={{ marginTop: spacing.md, textAlign: "center" }}>
            {user?.name ?? "Resident"}
          </AppText>
          <AppText variant="caption" color={colors.textSecondary} style={{ marginTop: 4 }}>
            9 Anemone Heights · Resident
          </AppText>
        </Animated.View>

        {/* Contact info card */}
        <Animated.View
          entering={FadeInUp.duration(500).delay(150)}
          style={{ paddingHorizontal: spacing.lg, marginTop: spacing.xl }}
        >
          <AppText variant="label" color={colors.accent} style={{ marginBottom: spacing.sm }}>
            Contact Information
          </AppText>
          <AppCard>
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

        {/* Branding watermark */}
        <Animated.View
          entering={FadeInUp.duration(500).delay(250)}
          style={[styles.brandRow, { marginTop: spacing.xxl }]}
        >
          <Image source={{ uri: S3_IMAGES.logo }} style={styles.logo} resizeMode="contain" />
          <AppText variant="caption" color={colors.textSecondary} center style={{ marginTop: 8 }}>
            9 Anemone Heights
          </AppText>
        </Animated.View>

        {/* Sign out */}
        <Animated.View
          entering={FadeInUp.duration(500).delay(300)}
          style={{ paddingHorizontal: spacing.lg, marginTop: spacing.xl }}
        >
          <Pressable
            onPress={handleSignOut}
            style={({ pressed }) => [
              styles.signOutBtn,
              {
                borderColor: colors.accent,
                backgroundColor: pressed ? colors.accent + "11" : "transparent",
                borderRadius: radii.pill,
              }
            ]}
          >
            <AppText variant="label" color={colors.accent} style={{ letterSpacing: 1.5 }}>
              SIGN OUT
            </AppText>
          </Pressable>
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
        !isLast && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
      ]}
    >
      <AppText variant="caption" color={colors.textSecondary}>
        {label}
      </AppText>
      <AppText variant="body">{value}</AppText>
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
  signOutBtn: {
    borderWidth: 1,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
});

import React from "react";
import { View, ScrollView, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { ScreenContainer } from "@/components/ui/ScreenContainer";

/**
 * Sales module stub screen.
 *
 * This screen intentionally contains no business logic.
 * When the Sales module is built, replace the body of this component
 * with the real implementation — the navigator and tab bar wiring
 * require zero changes.
 */
export function SalesScreen() {
  const { colors, spacing, radii } = useTheme();

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={[styles.scroll, { padding: spacing.lg, paddingBottom: spacing.xxl }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Page header */}
        <Animated.View entering={FadeInDown.duration(500)}>
          <AppText variant="label" color={colors.accent}>
            Your Account
          </AppText>
          <AppText variant="hero" style={{ marginTop: spacing.xs, marginBottom: spacing.lg }}>
            Sales & Payments
          </AppText>
        </Animated.View>

        {/* Decorative coming-soon card */}
        <Animated.View entering={FadeInUp.duration(600).delay(100)}>
          <LinearGradient
            colors={["#1E1A14", "#2C2419"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.heroCard, { borderRadius: radii.lg, borderColor: colors.border }]}
          >
            {/* Gold accent stripe */}
            <View
              style={[
                styles.goldStripe,
                { backgroundColor: colors.accent, borderRadius: radii.sm },
              ]}
            />

            <AppText variant="label" color={colors.accent} style={{ marginTop: spacing.lg }}>
              Coming Soon
            </AppText>
            <AppText
              variant="h2"
              color="#FAF6EF"
              style={{ marginTop: spacing.sm, marginBottom: spacing.md }}
            >
              Your purchase details{"\n"}&amp; payment history
            </AppText>
            <AppText
              variant="body"
              color="rgba(250,246,239,0.6)"
              style={{ lineHeight: 22, maxWidth: 280 }}
            >
              Once your sales record is created by the team, your installment schedule,
              payment receipts, and documents will appear right here.
            </AppText>

            {/* Decorative divider */}
            <View style={[styles.divider, { backgroundColor: "rgba(201,167,106,0.2)" }]} />

            {/* Feature preview pills */}
            {PREVIEW_FEATURES.map((label) => (
              <View
                key={label}
                style={[
                  styles.featurePill,
                  {
                    borderColor: "rgba(201,167,106,0.3)",
                    borderRadius: radii.pill,
                    marginBottom: spacing.sm,
                  },
                ]}
              >
                <View style={[styles.featureDot, { backgroundColor: colors.accent }]} />
                <AppText variant="body" color="rgba(250,246,239,0.75)">
                  {label}
                </AppText>
              </View>
            ))}
          </LinearGradient>
        </Animated.View>

        {/* Subtitle */}
        <Animated.View entering={FadeInUp.duration(600).delay(300)}>
          <AppText
            variant="caption"
            color={colors.textSecondary}
            center
            style={{ marginTop: spacing.xl, paddingHorizontal: spacing.md }}
          >
            Contact your sales advisor for any payment-related queries.
          </AppText>
        </Animated.View>
      </ScrollView>
    </ScreenContainer>
  );
}

const PREVIEW_FEATURES = [
  "Installment schedule &amp; due dates",
  "Payment receipts &amp; confirmations",
  "Sale agreement documents",
  "Balance &amp; outstanding summary",
];

const styles = StyleSheet.create({
  scroll: { flexGrow: 1 },
  heroCard: {
    padding: 28,
    borderWidth: 1,
    overflow: "hidden",
  },
  goldStripe: {
    position: "absolute",
    top: 0,
    left: 28,
    right: 28,
    height: 3,
  },
  divider: {
    height: 1,
    marginVertical: 24,
  },
  featurePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  featureDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});

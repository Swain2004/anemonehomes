import React, { useRef, useEffect } from "react";
import { View, ScrollView, StyleSheet, Animated } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { AppCard } from "@/components/ui/AppCard";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { staggerEntrance } from "@/theme/animations";

export function SalesScreen() {
  const { colors, spacing, radii } = useTheme();

  const headerAnim = useRef(new Animated.Value(0)).current;
  const cardAnim = useRef(new Animated.Value(0)).current;
  const footerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    staggerEntrance([headerAnim, cardAnim, footerAnim], { staggerMs: 150 }).start();
  }, []);

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={[styles.scroll, { padding: spacing.lg, paddingBottom: spacing.xxl }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Page header */}
        <Animated.View style={{ opacity: headerAnim, transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}>
          <AppText variant="label" color={colors.accent}>
            Your Account
          </AppText>
          <AppText variant="hero" color={colors.textPrimary} style={{ marginTop: spacing.xs, marginBottom: spacing.lg }}>
            Sales & Payments
          </AppText>
        </Animated.View>

        {/* Decorative coming-soon card */}
        <Animated.View style={{ opacity: cardAnim, transform: [{ translateY: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}>
          <AppCard variant="elevated" style={styles.heroCard}>
            {/* Gold accent stripe */}
            <View
              style={[
                styles.goldStripe,
                { backgroundColor: colors.accent, borderRadius: radii.sm },
              ]}
            />

            <AppText variant="label" color={colors.accent} style={{ marginTop: spacing.md }}>
              Coming Soon
            </AppText>
            <AppText
              variant="h2"
              color={colors.textPrimary}
              style={{ marginTop: spacing.sm, marginBottom: spacing.md }}
            >
              Your purchase details{"\n"}& payment history
            </AppText>
            <AppText
              variant="body"
              color={colors.textSecondary}
              style={{ lineHeight: 22, maxWidth: 280 }}
            >
              Once your sales record is created by the team, your installment schedule,
              payment receipts, and documents will appear right here.
            </AppText>

            {/* Decorative divider */}
            <View style={[styles.divider, { backgroundColor: colors.divider }]} />

            {/* Feature preview pills */}
            {PREVIEW_FEATURES.map((label) => (
              <View
                key={label}
                style={[
                  styles.featurePill,
                  {
                    borderColor: colors.borderSubtle,
                    backgroundColor: colors.surfaceAlt,
                    borderRadius: radii.pill,
                    marginBottom: spacing.sm,
                  },
                ]}
              >
                <View style={[styles.featureDot, { backgroundColor: colors.accent }]} />
                <AppText variant="bodySmall" color={colors.textSecondary}>
                  {label}
                </AppText>
              </View>
            ))}
          </AppCard>
        </Animated.View>

        {/* Subtitle */}
        <Animated.View style={{ opacity: footerAnim, transform: [{ translateY: footerAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}>
          <AppText
            variant="caption"
            color={colors.textTertiary}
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
  "Installment schedule & due dates",
  "Payment receipts & confirmations",
  "Sale agreement documents",
  "Balance & outstanding summary",
];

const styles = StyleSheet.create({
  scroll: { flexGrow: 1 },
  heroCard: {
    padding: 28,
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


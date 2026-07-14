import React, { useEffect, useRef } from "react";
import { View, FlatList, StyleSheet, Animated } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { AppCard } from "@/components/ui/AppCard";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { SkeletonCard } from "@/components/ui/SkeletonLoader";
import { EmptyState } from "@/components/ui/EmptyState";
import { paymentsApi } from "@/api/endpoints";

const statusLabel: Record<string, string> = {
  PENDING: "Pending",
  PARTIAL: "Partially Paid",
  PAID: "Paid",
  OVERDUE: "Overdue",
};

export function PaymentsScreen() {
  const { colors, spacing } = useTheme();
  const { data: payments, isLoading } = useQuery({
    queryKey: ["payments", "mine"],
    queryFn: paymentsApi.mine,
  });

  const headerAnim = useRef(new Animated.Value(0)).current;
  const listAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(150, [
      Animated.timing(headerAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(listAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  const statusTone: Record<string, string> = {
    PENDING: colors.warning,
    PARTIAL: colors.accent,
    PAID: colors.success,
    OVERDUE: colors.error,
  };

  return (
    <ScreenContainer>
      <Animated.View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm, opacity: headerAnim, transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}>
        <AppText variant="label" color={colors.accent}>
          Your Account
        </AppText>
        <AppText variant="hero" color={colors.textPrimary} style={{ marginTop: spacing.xs }}>
          Payments
        </AppText>
      </Animated.View>

      <Animated.View style={{ flex: 1, opacity: listAnim, transform: [{ translateY: listAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}>
        {isLoading ? (
          <View style={{ padding: spacing.lg, gap: spacing.md }}>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </View>
        ) : (
          <FlatList
            data={payments ?? []}
            keyExtractor={(item: any) => item.id}
            contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
            ListEmptyComponent={
              <EmptyState
                icon="💳"
                title="No Payments Yet"
                subtitle="When you make payments towards your property, receipts and schedules will appear here."
              />
            }
            renderItem={({ item }: any) => (
              <AppCard variant="default">
                <View style={styles.row}>
                  <AppText variant="h3" color={colors.textPrimary}>{item.label ?? `Installment ${item.installmentNo}`}</AppText>
                  <AppText variant="caption" color={statusTone[item.status]}>
                    {statusLabel[item.status]}
                  </AppText>
                </View>
                <AppText variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 6 }}>
                  Due {new Date(item.dueDate).toLocaleDateString()}
                </AppText>
                <View style={[styles.amountRow, { borderTopColor: colors.borderSubtle, borderTopWidth: 1, marginTop: spacing.sm, paddingTop: spacing.sm }]}>
                  <View>
                     <AppText variant="micro" color={colors.textSecondary}>AMOUNT PAID</AppText>
                     <AppText variant="body" color={colors.textPrimary}>₹{Number(item.amountPaid).toLocaleString()}</AppText>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                     <AppText variant="micro" color={colors.textSecondary}>AMOUNT DUE</AppText>
                     <AppText variant="body" color={colors.textPrimary}>₹{Number(item.amountDue).toLocaleString()}</AppText>
                  </View>
                </View>
              </AppCard>
            )}
          />
        )}
      </Animated.View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  amountRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
});


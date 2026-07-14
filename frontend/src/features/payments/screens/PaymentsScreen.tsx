import React from "react";
import { View, FlatList, ActivityIndicator, StyleSheet } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { AppCard } from "@/components/ui/AppCard";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { paymentsApi } from "@/api/endpoints";

const statusLabel: Record<string, string> = {
  PENDING: "Pending",
  PARTIAL: "Partially Paid",
  PAID: "Paid",
  OVERDUE: "Overdue",
};

const statusTone: Record<string, string> = {
  PENDING: "#C77B2B",
  PARTIAL: "#B08D57",
  PAID: "#2F6B3F",
  OVERDUE: "#B0413E",
};

export function PaymentsScreen() {
  const { colors, spacing } = useTheme();
  const { data: payments, isLoading } = useQuery({
    queryKey: ["payments", "mine"],
    queryFn: paymentsApi.mine,
  });

  return (
    <ScreenContainer>
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm }}>
        <AppText variant="label" color={colors.accent}>
          Your Account
        </AppText>
        <AppText variant="h1" style={{ marginTop: spacing.xs }}>
          Payments
        </AppText>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={payments ?? []}
          keyExtractor={(item: any) => item.id}
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm }}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
          ListEmptyComponent={
            <AppText variant="caption" color={colors.textSecondary} center>
              No payment records yet.
            </AppText>
          }
          renderItem={({ item }: any) => (
            <AppCard>
              <View style={styles.row}>
                <AppText variant="h3">{item.label ?? `Installment ${item.installmentNo}`}</AppText>
                <AppText variant="caption" color={statusTone[item.status]}>
                  {statusLabel[item.status]}
                </AppText>
              </View>
              <AppText variant="body" color={colors.textSecondary} style={{ marginTop: 6 }}>
                Due {new Date(item.dueDate).toLocaleDateString()}
              </AppText>
              <View style={styles.amountRow}>
                <AppText variant="caption" color={colors.textSecondary}>
                  Paid ₹{Number(item.amountPaid).toLocaleString()} of ₹{Number(item.amountDue).toLocaleString()}
                </AppText>
              </View>
            </AppCard>
          )}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  amountRow: { marginTop: 8 },
});

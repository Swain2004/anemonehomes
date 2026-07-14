import React from "react";
import { View, FlatList, ActivityIndicator, StyleSheet } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { AppCard } from "@/components/ui/AppCard";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { notificationsApi } from "@/api/endpoints";

export function NotificationsScreen() {
  const { colors, spacing } = useTheme();
  const { data: notifications, isLoading } = useQuery({
    queryKey: ["notifications", "mine"],
    queryFn: notificationsApi.mine,
  });

  return (
    <ScreenContainer>
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm }}>
        <AppText variant="label" color={colors.accent}>
          Updates
        </AppText>
        <AppText variant="h1" style={{ marginTop: spacing.xs }}>
          Notifications
        </AppText>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={notifications ?? []}
          keyExtractor={(item: any) => item.id}
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm }}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
          ListEmptyComponent={
            <AppText variant="caption" color={colors.textSecondary} center>
              You're all caught up.
            </AppText>
          }
          renderItem={({ item }: any) => (
            <AppCard style={{ opacity: item.read ? 0.6 : 1 }}>
              <AppText variant="h3">{item.title}</AppText>
              <AppText variant="body" color={colors.textSecondary} style={{ marginTop: 4 }}>
                {item.body}
              </AppText>
              <AppText variant="caption" color={colors.textSecondary} style={{ marginTop: 8 }}>
                {new Date(item.createdAt).toLocaleDateString()}
              </AppText>
            </AppCard>
          )}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
});

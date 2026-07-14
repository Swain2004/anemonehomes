import React, { useEffect, useRef } from "react";
import { View, FlatList, StyleSheet, Animated } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/theme";
import { AppText } from "@/components/ui/AppText";
import { AppCard } from "@/components/ui/AppCard";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { SkeletonCard } from "@/components/ui/SkeletonLoader";
import { EmptyState } from "@/components/ui/EmptyState";
import { notificationsApi } from "@/api/endpoints";
import { staggerEntrance } from "@/theme/animations";

export function NotificationsScreen() {
  const { colors, spacing } = useTheme();
  const { data: notifications, isLoading } = useQuery({
    queryKey: ["notifications", "mine"],
    queryFn: notificationsApi.mine,
  });

  const headerAnim = useRef(new Animated.Value(0)).current;
  const listAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    staggerEntrance([headerAnim, listAnim], { staggerMs: 150 }).start();
  }, []);

  return (
    <ScreenContainer>
      <Animated.View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm, opacity: headerAnim, transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}>
        <AppText variant="label" color={colors.accent}>
          Updates
        </AppText>
        <AppText variant="hero" color={colors.textPrimary} style={{ marginTop: spacing.xs }}>
          Notifications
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
            data={notifications ?? []}
            keyExtractor={(item: any) => item.id}
            contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing.xxxl }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <EmptyState
                icon="🔔"
                title="You're all caught up"
                subtitle="When there are updates about your property, they will appear here."
              />
            }
            renderItem={({ item }: any) => (
              <AppCard variant="default" style={{ opacity: item.read ? 0.6 : 1, borderColor: item.read ? colors.borderSubtle : colors.accent }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <AppText variant="h3" color={colors.textPrimary} style={{ flex: 1, paddingRight: 12 }}>{item.title}</AppText>
                  {!item.read && <View style={[styles.unreadDot, { backgroundColor: colors.accent }]} />}
                </View>
                <AppText variant="body" color={colors.textSecondary} style={{ marginTop: 8 }}>
                  {item.body}
                </AppText>
                <AppText variant="caption" color={colors.textTertiary} style={{ marginTop: 12 }}>
                  {new Date(item.createdAt).toLocaleDateString()}
                </AppText>
              </AppCard>
            )}
          />
        )}
      </Animated.View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  unreadDot: { width: 8, height: 8, borderRadius: 4, marginTop: 6 },
});


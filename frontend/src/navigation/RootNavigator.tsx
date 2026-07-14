import React, { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { ActivityIndicator, View } from "react-native";
import { useAuthStore } from "@/store/authStore";
import { AuthNavigator } from "./AuthNavigator";
import { MainNavigator } from "./MainNavigator";
import { CustomerNavigator } from "./CustomerNavigator";
import { AdminNavigator } from "./AdminNavigator";
import { useTheme } from "@/theme";

export function RootNavigator() {
  const { colors } = useTheme();
  const { token, user, isLoading, hydrate } = useAuthStore();

  useEffect(() => {
    hydrate();
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  /**
   * Role-based routing:
   *   ADMIN    → AdminNavigator    (sales team dashboard: Inventory + Sales)
   *   CUSTOMER → CustomerNavigator (Inventory / Sales / Profile tabs)
   *   (other)  → MainNavigator    (fallback)
   *
   * To add a new role, insert another branch here — no other files need editing.
   */
  function renderAuthenticatedNavigator() {
    if (user?.role === "ADMIN")    return <AdminNavigator />;
    if (user?.role === "CUSTOMER") return <CustomerNavigator />;
    return <MainNavigator />;
  }

  return (
    <NavigationContainer>
      {token ? renderAuthenticatedNavigator() : <AuthNavigator />}
    </NavigationContainer>
  );
}

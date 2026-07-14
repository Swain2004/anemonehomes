import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useTheme } from "@/theme";
import { useAuthStore } from "@/store/authStore";
import { InventoryStackNavigator } from "./InventoryStackNavigator";
import { PaymentsScreen } from "@/features/payments/screens/PaymentsScreen";
import { CustomerDashboardScreen } from "@/features/customerDashboard/screens/CustomerDashboardScreen";
import { NotificationsScreen } from "@/features/notifications/screens/NotificationsScreen";

const Tab = createBottomTabNavigator();

export function MainNavigator() {
  const { colors } = useTheme();
  const role = useAuthStore((s) => s.user?.role);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
      }}
    >
      <Tab.Screen name="Explore" component={InventoryStackNavigator} />
      {role === "CUSTOMER" && (
        <>
          <Tab.Screen name="MyHome" component={CustomerDashboardScreen} options={{ title: "My Home" }} />
          <Tab.Screen name="Payments" component={PaymentsScreen} />
        </>
      )}
      <Tab.Screen name="Notifications" component={NotificationsScreen} />
    </Tab.Navigator>
  );
}

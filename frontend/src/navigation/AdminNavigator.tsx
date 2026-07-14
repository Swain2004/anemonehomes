import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { AdminDashboardScreen } from "@/features/adminDashboard/screens/AdminDashboardScreen";

export type AdminStackParamList = {
  /** Main sales-team dashboard (Inventory + Sales tabs) */
  AdminDashboard: undefined;
  // Future admin screens registered here:
  // FlatDetail: { flatId: string };
  // BookingFlow: { flatId: string };
  // Reports: undefined;
  // CustomerDetail: { customerId: string };
};

const Stack = createNativeStackNavigator<AdminStackParamList>();

/**
 * Navigator for the Sales Team (Admin) role.
 *
 * Architecture:
 *   AdminDashboard (entry) → Inventory tab / Sales tab (internal)
 *
 * To add a new top-level admin screen:
 *   1. Add route + params to AdminStackParamList above.
 *   2. Create the screen.
 *   3. Add <Stack.Screen> below.
 *   Nothing else changes.
 */
export function AdminNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
    </Stack.Navigator>
  );
}

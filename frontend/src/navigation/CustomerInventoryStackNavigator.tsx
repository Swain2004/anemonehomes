import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTheme } from "@/theme";

// ─── Types (single source of truth) ──────────────────────────────────────────
import type { CustomerInventoryStackParamList } from "./types/CustomerInventoryStackTypes";
export type { CustomerInventoryStackParamList } from "./types/CustomerInventoryStackTypes";

// ─── Screens ─────────────────────────────────────────────────────────────────
import { CustomerDashboardScreen } from "@/features/customerDashboard/screens/CustomerDashboardScreen";
import { ApartmentCategoryScreen } from "@/features/inventory/screens/ApartmentCategoryScreen";
import { FloorSelectionScreen } from "@/features/inventory/screens/FloorSelectionScreen";
import { FlatSelectionScreen } from "@/features/inventory/screens/FlatSelectionScreen";
import { FlatDetailsScreen } from "@/features/flatDetails/screens/FlatDetailsScreen";

const Stack = createNativeStackNavigator<CustomerInventoryStackParamList>();

/**
 * Customer Inventory navigation stack.
 *
 * Hierarchy:
 *   CustomerDashboard → ApartmentCategory → FloorSelection → FlatSelection → FlatDetails
 *
 * To add a new level:
 *   1. Add route + params to CustomerInventoryStackTypes.ts
 *   2. Create the screen component
 *   3. Add a <Stack.Screen> entry below
 *   No other files change.
 */
export function CustomerInventoryStackNavigator() {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerTransparent: true,
        headerTitle: "",
        headerTintColor: colors.accent,
        headerBackTitle: "",
        headerBackButtonMenuEnabled: false,
      }}
    >
      {/* Level 0 — Hotspot presentation (no header needed) */}
      <Stack.Screen
        name="CustomerDashboard"
        component={CustomerDashboardScreen}
        options={{ headerShown: false }}
      />

      {/* Level 1 — Apartment Category overview */}
      <Stack.Screen
        name="ApartmentCategory"
        component={ApartmentCategoryScreen}
        options={{ headerShown: false }}
      />

      {/* Level 2 — Floor picker within a category */}
      <Stack.Screen
        name="FloorSelection"
        component={FloorSelectionScreen}
      />

      {/* Level 3 — Flat grid for a floor × category */}
      <Stack.Screen
        name="FlatSelection"
        component={FlatSelectionScreen}
      />

      {/* Level 4 — Individual flat detail */}
      <Stack.Screen
        name="FlatDetails"
        component={FlatDetailsScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}

import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { DashboardScreen } from "@/features/dashboard/screens/DashboardScreen";
import { BuildingScreen } from "@/features/inventory/screens/BuildingScreen";
import { FloorScreen } from "@/features/inventory/screens/FloorScreen";
import { CategoryScreen } from "@/features/inventory/screens/CategoryScreen";
import { FlatDetailsScreen } from "@/features/flatDetails/screens/FlatDetailsScreen";
import { useTheme } from "@/theme";

const Stack = createNativeStackNavigator();

export function InventoryStackNavigator() {
  const { colors } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerTransparent: true,
        headerTitle: "",
        headerTintColor: colors.textPrimary,
        headerBackTitle: "",
      }}
    >
      <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Building" component={BuildingScreen} />
      <Stack.Screen name="Floor" component={FloorScreen} />
      <Stack.Screen name="Category" component={CategoryScreen} />
      <Stack.Screen name="FlatDetails" component={FlatDetailsScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}

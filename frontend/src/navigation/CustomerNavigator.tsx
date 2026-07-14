import React from "react";
import { View, StyleSheet, Platform } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Svg, { Path, Rect, Circle } from "react-native-svg";
import { useTheme } from "@/theme";
import { CustomerInventoryStackNavigator } from "./CustomerInventoryStackNavigator";
import { SalesStackNavigator } from "./SalesStackNavigator";
import { ProfileScreen } from "@/features/profile/screens/ProfileScreen";

// ---------------------------------------------------------------------------
// Tab configuration — add/remove Customer tabs here only.
// Nothing else needs to change when tabs evolve.
// ---------------------------------------------------------------------------

/**
 * Inline SVG icon components — avoids adding a new icon library dependency.
 * All icons are 24×24, stroked with the active/inactive color passed in.
 */

function InventoryIcon({ color, size = 24 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Building outline */}
      <Path
        d="M3 21V7l9-4 9 4v14"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Rect x={9} y={13} width={6} height={8} rx={1} stroke={color} strokeWidth={1.6} />
      <Rect x={5} y={10} width={3} height={3} rx={0.5} fill={color} opacity={0.6} />
      <Rect x={16} y={10} width={3} height={3} rx={0.5} fill={color} opacity={0.6} />
      <Rect x={5} y={15} width={3} height={3} rx={0.5} fill={color} opacity={0.6} />
      <Rect x={16} y={15} width={3} height={3} rx={0.5} fill={color} opacity={0.6} />
    </Svg>
  );
}

function SalesIcon({ color, size = 24 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Credit card outline */}
      <Rect x={2} y={5} width={20} height={14} rx={3} stroke={color} strokeWidth={1.6} />
      <Path d="M2 10h20" stroke={color} strokeWidth={1.6} />
      <Rect x={5} y={14} width={4} height={2} rx={1} fill={color} opacity={0.7} />
      <Circle cx={17} cy={15} r={1.2} fill={color} opacity={0.7} />
      <Circle cx={14} cy={15} r={1.2} fill={color} opacity={0.4} />
    </Svg>
  );
}

function ProfileIcon({ color, size = 24 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Person outline */}
      <Circle cx={12} cy={8} r={4} stroke={color} strokeWidth={1.6} />
      <Path
        d="M4 20c0-4 3.6-7 8-7s8 3 8 7"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    </Svg>
  );
}

// ---------------------------------------------------------------------------

const TAB_CONFIG = [
  {
    name: "Inventory" as const,
    label: "Inventory",
    component: CustomerInventoryStackNavigator,
    Icon: InventoryIcon,
  },
  {
    name: "Sales" as const,
    label: "Sales",
    component: SalesStackNavigator,
    Icon: SalesIcon,
  },
  {
    name: "Profile" as const,
    label: "Profile",
    component: ProfileScreen,
    Icon: ProfileIcon,
  },
] as const;

type CustomerTabParamList = {
  [K in typeof TAB_CONFIG[number]["name"]]: undefined;
};

const Tab = createBottomTabNavigator<CustomerTabParamList>();

/**
 * Customer-exclusive bottom tab navigator.
 * Customers see ONLY Inventory / Sales / Profile.
 *
 * To add a new Customer tab in future:
 *   1. Create the screen / stack navigator.
 *   2. Add an entry to TAB_CONFIG above.
 *   3. Nothing else changes.
 */
import { BlurView } from "expo-blur";

export function CustomerNavigator() {
  const { colors, isDark } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: Platform.OS === "web" ? colors.surface : "transparent",
          borderTopWidth: 0,
          elevation: 0,
          bottom: 0,
          left: 0,
          right: 0,
          paddingBottom: Platform.OS === "ios" ? 28 : 12,
          paddingTop: 12,
          height: Platform.OS === "ios" ? 90 : 70,
        },
        tabBarBackground: () =>
          Platform.OS !== "web" ? (
            <BlurView
              tint={isDark ? "dark" : "light"}
              intensity={Platform.OS === "android" ? 40 : 80}
              style={StyleSheet.absoluteFillObject}
            >
              <View style={[StyleSheet.absoluteFillObject, { backgroundColor: colors.background, opacity: 0.5 }]} />
              <View style={[StyleSheet.absoluteFillObject, { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.borderSubtle }]} />
            </BlurView>
          ) : null,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "600",
          letterSpacing: 0.5,
          marginTop: 4,
        },
        tabBarIcon: ({ color, focused }) => {
          const tab = TAB_CONFIG.find((t) => t.name === route.name);
          if (!tab) return null;
          return (
            <View style={{ alignItems: "center", justifyContent: "center" }}>
              <tab.Icon color={color} size={24} />
              {focused && (
                <View
                  style={[
                    styles.activePip,
                    { backgroundColor: colors.accent },
                  ]}
                />
              )}
            </View>
          );
        },
      })}
    >
      {TAB_CONFIG.map((tab) => (
        <Tab.Screen
          key={tab.name}
          name={tab.name}
          component={tab.component}
          options={{ tabBarLabel: tab.label }}
        />
      ))}
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  activePip: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 3,
  },
});

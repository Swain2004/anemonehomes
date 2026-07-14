import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SalesScreen } from "@/features/sales/screens/SalesScreen";

export type SalesStackParamList = {
  Sales: undefined;
  // Add future Sales sub-screens here, e.g.:
  // PaymentDetail: { paymentId: string };
  // SaleAgreement: { saleId: string };
};

const Stack = createNativeStackNavigator<SalesStackParamList>();

/**
 * Stack navigator for the Sales tab.
 *
 * Currently contains only the SalesScreen placeholder.
 * To integrate the real Sales module, add screens here — the
 * CustomerNavigator tab wiring requires no changes.
 */
export function SalesStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Sales" component={SalesScreen} />
    </Stack.Navigator>
  );
}

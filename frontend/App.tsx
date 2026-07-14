import "react-native-gesture-handler";
import React from "react";
import { StatusBar } from "expo-status-bar";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { RootNavigator } from "@/navigation/RootNavigator";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { WebPhoneWrapper } from "@/components/ui/WebPhoneWrapper";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <WebPhoneWrapper>
        <SafeAreaProvider>
          <QueryClientProvider client={queryClient}>
            <ErrorBoundary>
              <StatusBar style="auto" />
              <RootNavigator />
            </ErrorBoundary>
          </QueryClientProvider>
        </SafeAreaProvider>
      </WebPhoneWrapper>
    </GestureHandlerRootView>
  );
}

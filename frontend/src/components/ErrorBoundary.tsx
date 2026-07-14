import React from "react";
import { View, Text, ScrollView, StyleSheet, Pressable } from "react-native";

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  info: string | null;
}

/**
 * Catches render/runtime errors anywhere in the component tree and renders
 * a readable error screen instead of a blank white screen. Also logs the
 * full error + component stack to the console (Metro / browser devtools).
 */
export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Surface the error loudly in Metro logs and browser console.
    console.error("[ErrorBoundary] Uncaught error:", error);
    console.error("[ErrorBoundary] Component stack:", info.componentStack);
    this.setState({ info: info.componentStack ?? null });
  }

  reset = () => this.setState({ hasError: false, error: null, info: null });

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <ScrollView
        style={styles.root}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.title}>Something went wrong</Text>
        <Text style={styles.message}>
          {this.state.error?.message ?? "Unknown error"}
        </Text>

        {this.state.error?.stack ? (
          <>
            <Text style={styles.label}>Stack</Text>
            <Text style={styles.trace}>{this.state.error.stack}</Text>
          </>
        ) : null}

        {this.state.info ? (
          <>
            <Text style={styles.label}>Component stack</Text>
            <Text style={styles.trace}>{this.state.info}</Text>
          </>
        ) : null}

        <Pressable style={styles.button} onPress={this.reset}>
          <Text style={styles.buttonText}>Try again</Text>
        </Pressable>
      </ScrollView>
    );
  }
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#1A0A0A" },
  content: { padding: 24, paddingTop: 80 },
  title: { color: "#FF6B6B", fontSize: 22, fontWeight: "700", marginBottom: 12 },
  message: { color: "#FFD8D8", fontSize: 15, marginBottom: 24, lineHeight: 22 },
  label: {
    color: "#C8A97E",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    marginTop: 16,
    marginBottom: 6,
  },
  trace: { color: "rgba(255,255,255,0.7)", fontSize: 11, fontFamily: "monospace", lineHeight: 16 },
  button: {
    marginTop: 32,
    backgroundColor: "#C8A97E",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: { color: "#0A0A0A", fontSize: 15, fontWeight: "700" },
});

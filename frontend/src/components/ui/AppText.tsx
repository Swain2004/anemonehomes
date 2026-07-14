import React from "react";
import { Text, TextProps } from "react-native";
import { useTheme } from "@/theme";

type Variant = "hero" | "h1" | "h2" | "h3" | "body" | "caption" | "label";

interface Props extends TextProps {
  variant?: Variant;
  color?: string;
  center?: boolean;
}

export function AppText({ variant = "body", color, center, style, children, ...rest }: Props) {
  const { colors, typography } = useTheme();
  return (
    <Text
      style={[
        typography[variant],
        { color: color ?? colors.textPrimary, textAlign: center ? "center" : undefined },
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}

import React from "react";
import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from "react-native";
import { palette, typography } from "@/theme";

type Variant = keyof typeof typography;
type Color = "primary" | "secondary" | "tertiary" | "gold" | "success" | "warning" | "error";

const COLORS: Record<Color, string> = {
  primary: palette.textPrimary,
  secondary: palette.textSecondary,
  tertiary: palette.textTertiary,
  gold: palette.gold,
  success: palette.success,
  warning: palette.warning,
  error: palette.error,
};

export interface TextProps extends RNTextProps {
  variant?: Variant;
  color?: Color;
  center?: boolean;
  style?: TextStyle | TextStyle[];
}

export function Text({
  variant = "body",
  color = "primary",
  center,
  style,
  ...rest
}: TextProps) {
  return (
    <RNText
      {...rest}
      style={[
        typography[variant],
        { color: COLORS[color] },
        center && { textAlign: "center" },
        style as TextStyle,
      ]}
    />
  );
}

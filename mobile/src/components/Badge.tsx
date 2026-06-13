import React from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { palette, radius, spacing } from "@/theme";
import { Text } from "./Text";

type Tone = "gold" | "success" | "warning" | "error" | "neutral";

const TONES: Record<Tone, { bg: string; fg: string }> = {
  gold: { bg: palette.goldSoft, fg: palette.gold },
  success: { bg: "rgba(0,210,106,0.14)", fg: palette.success },
  warning: { bg: "rgba(255,181,71,0.14)", fg: palette.warning },
  error: { bg: "rgba(255,92,92,0.14)", fg: palette.error },
  neutral: { bg: palette.glass, fg: palette.textSecondary },
};

interface BadgeProps {
  label: string;
  tone?: Tone;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
}

export function Badge({ label, tone = "gold", icon, style }: BadgeProps) {
  const colors = TONES[tone];
  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }, style]}>
      {icon ? <Ionicons name={icon} size={12} color={colors.fg} style={{ marginRight: 4 }} /> : null}
      <Text variant="micro" style={{ color: colors.fg }}>
        {label.toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
});

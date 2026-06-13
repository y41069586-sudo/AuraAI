import React from "react";
import { Pressable, StyleSheet, View, type ViewStyle } from "react-native";
import { palette, radius, spacing } from "@/theme";
import { Text } from "./Text";

interface ChipProps {
  label: string;
  active?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
}

export function Chip({ label, active, onPress, style }: ChipProps) {
  const Container: React.ElementType = onPress ? Pressable : View;
  return (
    <Container
      onPress={onPress}
      style={[styles.chip, active ? styles.active : styles.inactive, style]}
    >
      <Text variant="caption" color={active ? "gold" : "secondary"}>
        {label}
      </Text>
    </Container>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  active: { backgroundColor: palette.goldSoft, borderColor: palette.gold },
  inactive: { backgroundColor: palette.glass, borderColor: palette.border },
});

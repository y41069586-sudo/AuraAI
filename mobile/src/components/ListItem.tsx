import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { palette, radius, spacing } from "@/theme";
import { Text } from "./Text";

interface ListItemProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  value?: string;
  onPress?: () => void;
  right?: React.ReactNode;
  danger?: boolean;
  chevron?: boolean;
}

export function ListItem({
  icon,
  title,
  subtitle,
  value,
  onPress,
  right,
  danger,
  chevron = true,
}: ListItemProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && onPress ? styles.pressed : null]}
    >
      {icon ? (
        <View style={styles.iconWrap}>
          <Ionicons name={icon} size={18} color={danger ? palette.error : palette.gold} />
        </View>
      ) : null}
      <View style={styles.body}>
        <Text variant="bodyStrong" color={danger ? "error" : "primary"}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" color="secondary">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text variant="caption" color="secondary" style={{ marginRight: spacing.sm }}>
          {value}
        </Text>
      ) : null}
      {right}
      {onPress && chevron && !right ? (
        <Ionicons name="chevron-forward" size={18} color={palette.textTertiary} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  pressed: { opacity: 0.6 },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: palette.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { flex: 1 },
});

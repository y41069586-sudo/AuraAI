import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { palette, radius, shadow, spacing } from "@/theme";
import { Text } from "./Text";

type Variant = "gold" | "glass" | "ghost" | "danger";

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
}

export function Button({
  label,
  onPress,
  variant = "gold",
  icon,
  loading,
  disabled,
  fullWidth = true,
  style,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const handlePress = () => {
    if (isDisabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
    onPress?.();
  };

  const textColor =
    variant === "gold" ? "#0A0A0D" : variant === "danger" ? "error" : "primary";

  const inner = (
    <View style={styles.inner}>
      {loading ? (
        <ActivityIndicator color={variant === "gold" ? "#0A0A0D" : palette.gold} />
      ) : (
        <>
          {icon && (
            <Ionicons
              name={icon}
              size={18}
              color={variant === "gold" ? "#0A0A0D" : palette.textPrimary}
              style={{ marginRight: spacing.sm }}
            />
          )}
          <Text variant="bodyStrong" color={textColor as never}>
            {label}
          </Text>
        </>
      )}
    </View>
  );

  return (
    <Pressable
      onPress={handlePress}
      disabled={isDisabled}
      style={({ pressed }) => [
        fullWidth && styles.fullWidth,
        { opacity: isDisabled ? 0.5 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
        style,
      ]}
    >
      {variant === "gold" ? (
        <LinearGradient
          colors={["#F4D78A", "#D4AF37"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.base, shadow.gold]}
        >
          {inner}
        </LinearGradient>
      ) : (
        <View
          style={[
            styles.base,
            variant === "glass" && styles.glass,
            variant === "ghost" && styles.ghost,
            variant === "danger" && styles.danger,
          ]}
        >
          {inner}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fullWidth: { width: "100%" },
  base: {
    height: 54,
    borderRadius: radius.pill,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
  },
  inner: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  glass: {
    backgroundColor: palette.glass,
    borderWidth: 1,
    borderColor: palette.borderStrong,
  },
  ghost: { backgroundColor: "transparent" },
  danger: {
    backgroundColor: "rgba(255,92,92,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,92,92,0.4)",
  },
});

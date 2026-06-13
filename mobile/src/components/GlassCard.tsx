import React from "react";
import { Pressable, StyleSheet, View, type ViewStyle } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { palette, radius, shadow } from "@/theme";

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  intensity?: number;
  padded?: boolean;
  onPress?: () => void;
  floating?: boolean;
}

export function GlassCard({
  children,
  style,
  intensity = 24,
  padded = true,
  onPress,
  floating,
}: GlassCardProps) {
  const content = (
    <View style={[styles.wrapper, floating && shadow.floating, style]}>
      <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={["rgba(255,255,255,0.07)", "rgba(255,255,255,0.015)"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <View style={[padded && styles.padded]}>{children}</View>
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>
        {content}
      </Pressable>
    );
  }
  return content;
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.border,
    overflow: "hidden",
    backgroundColor: palette.card,
  },
  padded: { padding: 18 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
});

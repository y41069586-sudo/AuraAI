import React from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { palette, radius } from "@/theme";

interface ProgressBarProps {
  value: number; // 0–100
  height?: number;
}

export function ProgressBar({ value, height = 8 }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <View style={[styles.track, { height, borderRadius: height }]}>
      <LinearGradient
        colors={["#F4D78A", "#D4AF37"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ width: `${clamped}%`, height: "100%", borderRadius: radius.pill }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { backgroundColor: palette.border, overflow: "hidden", width: "100%" },
});

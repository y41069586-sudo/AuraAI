import React from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { palette } from "@/theme";
import { Text } from "./Text";

interface AvatarProps {
  uri?: string | null;
  name?: string;
  size?: number;
  ring?: boolean;
}

export function Avatar({ uri, name, size = 48, ring }: AvatarProps) {
  const initials = (name ?? "A")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const inner = uri ? (
    <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} contentFit="cover" />
  ) : (
    <View
      style={[
        styles.fallback,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <Text variant="bodyStrong" color="gold">
        {initials}
      </Text>
    </View>
  );

  if (ring) {
    return (
      <LinearGradient
        colors={["#F4D78A", "#D4AF37"]}
        style={{ padding: 2, borderRadius: (size + 4) / 2 }}
      >
        <View style={{ borderRadius: size / 2, borderWidth: 2, borderColor: palette.background }}>
          {inner}
        </View>
      </LinearGradient>
    );
  }
  return inner;
}

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: palette.goldSoft,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: palette.border,
  },
});

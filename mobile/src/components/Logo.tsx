import React from "react";
import { View } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from "react-native-svg";
import { Text } from "./Text";

export function LogoMark({ size = 64 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="auraGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#F4D78A" />
          <Stop offset="1" stopColor="#D4AF37" />
        </LinearGradient>
      </Defs>
      <Circle cx="50" cy="50" r="46" stroke="url(#auraGrad)" strokeWidth="2.5" fill="none" opacity={0.5} />
      {/* Stylised "A" */}
      <Path
        d="M50 22 L72 74 L62 74 L57 61 L43 61 L38 74 L28 74 Z M46.5 52 L53.5 52 L50 40 Z"
        fill="url(#auraGrad)"
      />
    </Svg>
  );
}

export function LogoWordmark({ size = 28 }: { size?: number }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <Text style={{ fontSize: size, fontWeight: "800", letterSpacing: 6, color: "#FFFFFF" }}>
        AURA
      </Text>
      <Text
        style={{ fontSize: size, fontWeight: "800", letterSpacing: 6, color: "#D4AF37", marginLeft: 8 }}
      >
        AI
      </Text>
    </View>
  );
}

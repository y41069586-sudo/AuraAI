import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { LogoMark, LogoWordmark, Text } from "@/components";
import { palette } from "@/theme";

export function SplashScreen() {
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.8);
  const lineWidth = useSharedValue(0);
  const wordOpacity = useSharedValue(0);

  useEffect(() => {
    lineWidth.value = withTiming(220, { duration: 1100, easing: Easing.out(Easing.cubic) });
    logoOpacity.value = withDelay(300, withTiming(1, { duration: 900 }));
    logoScale.value = withDelay(300, withTiming(1, { duration: 1100, easing: Easing.out(Easing.back(1.4)) }));
    wordOpacity.value = withDelay(900, withTiming(1, { duration: 800 }));
  }, [lineWidth, logoOpacity, logoScale, wordOpacity]);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));
  const lineStyle = useAnimatedStyle(() => ({ width: lineWidth.value }));
  const wordStyle = useAnimatedStyle(() => ({ opacity: wordOpacity.value }));

  return (
    <View style={styles.root}>
      <LinearGradient colors={["#16131C", palette.background]} style={StyleSheet.absoluteFill} />
      <Animated.View style={logoStyle}>
        <LogoMark size={96} />
      </Animated.View>
      <Animated.View style={[styles.line, lineStyle]}>
        <LinearGradient
          colors={["transparent", palette.gold, "transparent"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      <Animated.View style={wordStyle}>
        <LogoWordmark size={30} />
        <Text variant="caption" color="secondary" center style={{ marginTop: 10, letterSpacing: 2 }}>
          PREMIUM AI STYLIST
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: palette.background },
  line: { height: 2, marginVertical: 28, borderRadius: 2, overflow: "hidden" },
});

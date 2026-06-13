import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Text } from "@/components";
import { palette, radius, spacing } from "@/theme";

const ICONS: Record<string, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap; label: string }> = {
  Home: { active: "home", inactive: "home-outline", label: "Home" },
  StyleFeed: { active: "sparkles", inactive: "sparkles-outline", label: "Feed" },
  SavedLooks: { active: "bookmark", inactive: "bookmark-outline", label: "Looks" },
  Profile: { active: "person", inactive: "person-outline", label: "Profil" },
};

export function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.wrap, { paddingBottom: insets.bottom || spacing.md }]}>
      <BlurView intensity={40} tint="dark" style={[StyleSheet.absoluteFill, styles.blur]} />
      <View style={styles.row}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const cfg = ICONS[route.name] ?? ICONS.Home;
          const onPress = () => {
            Haptics.selectionAsync().catch(() => undefined);
            const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
          };
          return (
            <Pressable key={route.key} style={styles.item} onPress={onPress} hitSlop={6}>
              <Ionicons
                name={focused ? cfg.active : cfg.inactive}
                size={22}
                color={focused ? palette.gold : palette.textTertiary}
              />
              <Text variant="micro" color={focused ? "gold" : "tertiary"} style={{ marginTop: 4 }}>
                {cfg.label.toUpperCase()}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.lg,
    borderRadius: radius.xl,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: "rgba(18,18,24,0.7)",
  },
  blur: { borderRadius: radius.xl },
  row: { flexDirection: "row", paddingVertical: spacing.md, paddingHorizontal: spacing.sm },
  item: { flex: 1, alignItems: "center", justifyContent: "center" },
});

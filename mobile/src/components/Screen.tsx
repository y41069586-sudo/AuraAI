import React from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type ViewStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { palette, spacing } from "@/theme";

interface ScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  gradient?: boolean;
  contentContainerStyle?: ViewStyle;
  refreshControl?: ScrollViewProps["refreshControl"];
  edges?: { top?: boolean; bottom?: boolean };
}

export function Screen({
  children,
  scroll = false,
  padded = true,
  gradient = true,
  contentContainerStyle,
  refreshControl,
  edges = { top: true, bottom: false },
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const padding: ViewStyle = {
    paddingTop: edges.top ? insets.top + spacing.sm : 0,
    paddingBottom: edges.bottom ? insets.bottom : 0,
    paddingHorizontal: padded ? spacing.xl : 0,
  };

  const body = (
    <>
      {gradient && (
        <LinearGradient
          colors={["#15141C", palette.background]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 0.6 }}
        />
      )}
    </>
  );

  if (scroll) {
    return (
      <View style={styles.root}>
        {body}
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={refreshControl}
          contentContainerStyle={[padding, { paddingBottom: 120 }, contentContainerStyle]}
        >
          {children}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {body}
      <View style={[styles.flex, padding, contentContainerStyle]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.background },
  flex: { flex: 1 },
});

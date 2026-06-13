import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button, EmptyState, ProgressBar, Screen, Text } from "@/components";
import { useSubscription } from "@/context/SubscriptionContext";
import { api } from "@/services/api";
import { palette, radius, spacing } from "@/theme";
import type { RootStackParamList } from "@/navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Analysis">;

const STEPS = [
  "Person erkennen",
  "Outfit segmentieren",
  "Farbpalette extrahieren",
  "Passform & Proportionen",
  "Trend-Abgleich",
  "Style Score berechnen",
];

export function AnalysisScreen({ navigation, route }: Props) {
  const photoUri = route.params?.photoUri;
  const preferredStyles = route.params?.preferredStyles;
  const { refresh } = useSubscription();
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [limit, setLimit] = useState(false);
  const sweep = useSharedValue(0);
  const startedRef = useRef(false);

  useEffect(() => {
    sweep.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.ease) }), -1, false);
  }, [sweep]);

  useEffect(() => {
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 380);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    (async () => {
      try {
        const res = await api.createAnalysis({ preferredStyles });
        await refresh();
        setTimeout(() => navigation.replace("Results", { analysis: res.analysis }), 700);
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Analyse fehlgeschlagen";
        if (msg.toLowerCase().includes("limit") || msg.toLowerCase().includes("premium")) setLimit(true);
        setError(msg);
      }
    })();
  }, [navigation, preferredStyles, refresh]);

  const sweepStyle = useAnimatedStyle(() => ({ top: `${sweep.value * 90}%` }));

  if (error) {
    return (
      <Screen>
        <EmptyState
          icon={limit ? "diamond-outline" : "alert-circle-outline"}
          title={limit ? "Limit erreicht" : "Analyse fehlgeschlagen"}
          description={error}
          actionLabel={limit ? "Premium freischalten" : "Erneut versuchen"}
          onAction={() => (limit ? navigation.replace("Subscription") : navigation.goBack())}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.container}>
        <View style={styles.preview}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={StyleSheet.absoluteFill} contentFit="cover" />
          ) : (
            <LinearGradient colors={["#23202B", "#15141C"]} style={StyleSheet.absoluteFill} />
          )}
          <View style={styles.previewOverlay} />
          <Animated.View style={[styles.scanLine, sweepStyle]}>
            <LinearGradient colors={["transparent", palette.gold, "transparent"]} style={StyleSheet.absoluteFill} />
          </Animated.View>
          <View style={styles.cornerTL} />
          <View style={styles.cornerTR} />
          <View style={styles.cornerBL} />
          <View style={styles.cornerBR} />
        </View>

        <Text variant="title" center style={{ marginTop: spacing.xxl }}>
          AI analysiert deinen Look
        </Text>
        <Text variant="body" color="secondary" center style={{ marginTop: spacing.xs }}>
          {STEPS[step]}…
        </Text>

        <View style={{ width: "100%", marginTop: spacing.xl }}>
          <ProgressBar value={((step + 1) / STEPS.length) * 100} />
        </View>

        <View style={styles.steps}>
          {STEPS.map((label, i) => (
            <View key={label} style={styles.stepRow}>
              <Ionicons
                name={i < step ? "checkmark-circle" : i === step ? "ellipse" : "ellipse-outline"}
                size={16}
                color={i <= step ? palette.gold : palette.textTertiary}
              />
              <Text variant="caption" color={i <= step ? "primary" : "tertiary"}>
                {label}
              </Text>
            </View>
          ))}
        </View>

        <Button label="Abbrechen" variant="ghost" onPress={() => navigation.goBack()} style={{ marginTop: spacing.xl }} />
      </View>
    </Screen>
  );
}

const CORNER = { position: "absolute" as const, width: 26, height: 26, borderColor: palette.gold };
const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  preview: {
    width: 220,
    height: 300,
    borderRadius: radius.xl,
    overflow: "hidden",
    backgroundColor: palette.card,
  },
  previewOverlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(10,10,13,0.25)" },
  scanLine: { position: "absolute", left: 0, right: 0, height: 3 },
  cornerTL: { ...CORNER, top: 10, left: 10, borderTopWidth: 2, borderLeftWidth: 2, borderTopLeftRadius: 8 },
  cornerTR: { ...CORNER, top: 10, right: 10, borderTopWidth: 2, borderRightWidth: 2, borderTopRightRadius: 8 },
  cornerBL: { ...CORNER, bottom: 10, left: 10, borderBottomWidth: 2, borderLeftWidth: 2, borderBottomLeftRadius: 8 },
  cornerBR: { ...CORNER, bottom: 10, right: 10, borderBottomWidth: 2, borderRightWidth: 2, borderBottomRightRadius: 8 },
  steps: { alignSelf: "stretch", marginTop: spacing.xl, gap: spacing.md, paddingHorizontal: spacing.lg },
  stepRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
});

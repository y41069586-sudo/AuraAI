import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Badge, Button, EmptyState, GlassCard, Header, ProgressBar, Screen, Skeleton, Text } from "@/components";
import { useSubscription } from "@/context/SubscriptionContext";
import { api } from "@/services/api";
import type { TryOnResult } from "@/services/types";
import { TRYON_SLOTS } from "@/data/constants";
import { palette, radius, spacing } from "@/theme";
import type { RootStackParamList } from "@/navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "VirtualTryOn">;

const ITEM_OPTIONS: Record<string, string[]> = {
  Hose: ["Tapered Wool Trousers", "Raw Selvedge Denim", "Pleated Linen Pants"],
  Jacke: ["Unstructured Blazer", "Suede Overshirt", "Double-Breasted Coat"],
  Schuhe: ["Penny Loafer", "Chelsea Boot", "Minimal Leather Sneaker"],
  Accessoires: ["Gold Bracelet Watch", "Leather Belt", "Cashmere Scarf"],
};

export function VirtualTryOnScreen({ navigation }: Props) {
  const { entitlement } = useSubscription();
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [result, setResult] = useState<TryOnResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isPremium = entitlement?.premium;

  const toggle = (slot: string, item: string) =>
    setSelected((prev) => ({ ...prev, [slot]: prev[slot] === item ? "" : item }));

  const items = Object.values(selected).filter(Boolean);

  const render = async () => {
    if (items.length === 0) {
      setError("Bitte wähle mindestens ein Kleidungsstück.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await api.tryOn({ items });
      setResult(res.tryOn);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Try-On fehlgeschlagen");
    } finally {
      setLoading(false);
    }
  };

  if (!isPremium) {
    return (
      <Screen>
        <Header title="Virtuelle Anprobe" onBack={() => navigation.goBack()} />
        <EmptyState
          icon="diamond-outline"
          title="Premium Feature"
          description="Die virtuelle Anprobe rendert dein eigenes Foto mit dem gewählten Outfit. Schalte Premium frei, um sie zu nutzen."
          actionLabel="Premium freischalten"
          onAction={() => navigation.navigate("Subscription")}
        />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Header title="Virtuelle Anprobe" onBack={() => navigation.goBack()} />

      {/* Preview */}
      <View style={styles.preview}>
        {loading ? (
          <View style={styles.previewCenter}>
            <Skeleton width={180} height={260} rounded={radius.lg} />
            <Text variant="caption" color="secondary" style={{ marginTop: spacing.lg }}>
              Rendere dein Outfit…
            </Text>
          </View>
        ) : result ? (
          <>
            <Image source={{ uri: result.url }} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
            <LinearGradient colors={["transparent", "rgba(10,10,13,0.85)"]} style={StyleSheet.absoluteFill} />
            <View style={styles.previewBadge}>
              <Badge label={`Fit ${result.fitConfidence}%`} tone="success" icon="checkmark-circle" />
            </View>
          </>
        ) : (
          <View style={styles.previewCenter}>
            <Ionicons name="color-wand-outline" size={40} color={palette.gold} />
            <Text variant="caption" color="secondary" style={{ marginTop: spacing.md }}>
              Wähle Kleidungsstücke & starte das Rendering
            </Text>
          </View>
        )}
      </View>

      {/* Slots */}
      <View style={{ marginTop: spacing.xl, gap: spacing.lg }}>
        {TRYON_SLOTS.map((slot) => (
          <View key={slot.key}>
            <View style={styles.slotHead}>
              <Ionicons name={slot.icon} size={16} color={palette.gold} />
              <Text variant="bodyStrong">{slot.label}</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
              {(ITEM_OPTIONS[slot.key] ?? []).map((item) => {
                const active = selected[slot.key] === item;
                return (
                  <Pressable key={item} onPress={() => toggle(slot.key, item)} style={[styles.option, active && styles.optionActive]}>
                    <Text variant="caption" color={active ? "gold" : "secondary"}>
                      {item}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ))}
      </View>

      {error ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle" size={16} color={palette.error} />
          <Text variant="caption" color="error">
            {error}
          </Text>
        </View>
      ) : null}

      <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
        <Button label={result ? "Neu rendern" : "Anprobe rendern"} icon="color-wand" loading={loading} onPress={render} />
        {result ? <Button label="Look speichern" variant="glass" icon="bookmark-outline" onPress={() => api.saveLook({ imageId: result.id, title: "Try-On Look", folder: "Try-On" })} /> : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  preview: {
    height: 360,
    borderRadius: radius.xl,
    overflow: "hidden",
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
  previewCenter: { flex: 1, alignItems: "center", justifyContent: "center" },
  previewBadge: { position: "absolute", top: spacing.md, left: spacing.md },
  slotHead: { flexDirection: "row", alignItems: "center", gap: spacing.sm, marginBottom: spacing.sm },
  option: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.glass,
  },
  optionActive: { borderColor: palette.gold, backgroundColor: palette.goldSoft },
  errorRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: spacing.md },
});

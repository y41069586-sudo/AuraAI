import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Badge, Button, EmptyState, GlassCard, Header, Screen, Skeleton, Text } from "@/components";
import { useSubscription } from "@/context/SubscriptionContext";
import { api } from "@/services/api";
import type { GeneratedLook } from "@/services/types";
import { palette, radius, spacing } from "@/theme";
import type { RootStackParamList } from "@/navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "GeneratedLooks">;

const COUNTS = [5, 10, 20] as const;

export function GeneratedLooksScreen({ navigation, route }: Props) {
  const { entitlement, refresh } = useSubscription();
  const [count, setCount] = useState<(typeof COUNTS)[number]>(5);
  const [looks, setLooks] = useState<GeneratedLook[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limit, setLimit] = useState(false);

  const generate = async () => {
    setLoading(true);
    setError(null);
    setLimit(false);
    try {
      const res = await api.generate({ count, baseStyle: route.params?.baseStyle, analysisId: route.params?.analysisId });
      setLooks(res.looks);
      await refresh();
      if (res.looks.length < count && !res.entitlement.premium) {
        setError(`Im Free-Tier wurden ${res.looks.length} Looks erstellt. Upgrade für mehr.`);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Generierung fehlgeschlagen";
      if (msg.toLowerCase().includes("limit") || msg.toLowerCase().includes("premium")) setLimit(true);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll>
      <Header title="Generierte Looks" subtitle={route.params?.baseStyle} onBack={() => navigation.goBack()} />

      {/* Count selector */}
      <GlassCard>
        <Text variant="bodyStrong">Anzahl alternativer Looks</Text>
        <Text variant="caption" color="secondary" style={{ marginTop: 2 }}>
          Gleiche Person, gleiche Identität – neue Outfits in Magazin-Qualität.
        </Text>
        <View style={styles.counts}>
          {COUNTS.map((c) => {
            const locked = !entitlement?.premium && c > 5;
            return (
              <Pressable
                key={c}
                onPress={() => setCount(c)}
                style={[styles.countBtn, count === c && styles.countActive]}
              >
                <Text variant="h3" color={count === c ? "gold" : "primary"}>
                  {c}
                </Text>
                {locked ? <Ionicons name="lock-closed" size={11} color={palette.textTertiary} /> : null}
              </Pressable>
            );
          })}
        </View>
        <Button label={loading ? "Generiere…" : "Looks generieren"} icon="color-wand" loading={loading} onPress={generate} style={{ marginTop: spacing.lg }} />
      </GlassCard>

      {error ? (
        <Pressable onPress={() => (limit ? navigation.navigate("Subscription") : undefined)}>
          <View style={styles.notice}>
            <Ionicons name={limit ? "diamond" : "information-circle"} size={16} color={palette.gold} />
            <Text variant="caption" color="secondary" style={{ flex: 1 }}>
              {error}
            </Text>
            {limit ? <Text variant="caption" color="gold">Upgrade</Text> : null}
          </View>
        </Pressable>
      ) : null}

      {/* Results */}
      <View style={{ marginTop: spacing.lg }}>
        {loading ? (
          <View style={styles.grid}>
            {Array.from({ length: count }).slice(0, 6).map((_, i) => (
              <Skeleton key={i} width="48%" height={220} rounded={radius.lg} />
            ))}
          </View>
        ) : looks.length === 0 ? (
          <EmptyState
            icon="images-outline"
            title="Noch keine Looks"
            description="Wähle eine Anzahl und generiere deine ersten alternativen Outfits."
          />
        ) : (
          <View style={styles.grid}>
            {looks.map((look) => (
              <Pressable key={look.id} style={styles.lookCard} onPress={() => navigation.navigate("LookDetail", { look })}>
                <Image source={{ uri: look.url }} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
                <LinearGradient colors={["transparent", "rgba(10,10,13,0.85)"]} style={StyleSheet.absoluteFill} />
                <View style={styles.lookInfo}>
                  <Badge label={look.style} />
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  counts: { flexDirection: "row", gap: spacing.md, marginTop: spacing.lg },
  countBtn: {
    flex: 1,
    paddingVertical: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.glass,
    alignItems: "center",
    gap: 4,
  },
  countActive: { borderColor: palette.gold, backgroundColor: palette.goldSoft },
  notice: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: palette.goldSoft,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md, justifyContent: "space-between" },
  lookCard: {
    width: "48%",
    height: 220,
    borderRadius: radius.lg,
    overflow: "hidden",
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
  lookInfo: { position: "absolute", bottom: spacing.md, left: spacing.md, right: spacing.md },
});

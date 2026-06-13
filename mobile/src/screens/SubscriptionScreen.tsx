import React, { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Badge, Button, GlassCard, Header, Screen, SkeletonGroup, StateView, Text } from "@/components";
import { useSubscription } from "@/context/SubscriptionContext";
import { useAsync } from "@/hooks/useAsync";
import { api } from "@/services/api";
import { palette, radius, spacing } from "@/theme";
import type { RootStackParamList } from "@/navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Subscription">;

const PREMIUM_PERKS = [
  { icon: "infinite", label: "Unbegrenzte Scans & Generierungen" },
  { icon: "color-wand", label: "Virtuelle Anprobe (Try-On)" },
  { icon: "image", label: "HD-Export ohne Wasserzeichen" },
  { icon: "trending-up", label: "Persönliche Trend Reports" },
  { icon: "person", label: "AI Style Coach" },
] as const;

export function SubscriptionScreen({ navigation }: Props) {
  const plans = useAsync(() => api.getPlans(), []);
  const { subscription, subscribe, restore } = useSubscription();
  const [selected, setSelected] = useState<"monthly" | "yearly" | "lifetime">("yearly");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const purchase = async () => {
    setLoading(true);
    try {
      await subscribe(selected);
      setDone(true);
      setTimeout(() => navigation.goBack(), 900);
    } finally {
      setLoading(false);
    }
  };

  const price = (cents: number) => `${(cents / 100).toFixed(2).replace(".", ",")} €`;

  return (
    <Screen scroll>
      <Header title="AURA Premium" onBack={() => navigation.goBack()} />

      <LinearGradient colors={["rgba(212,175,55,0.22)", "rgba(26,26,34,0.2)"]} style={styles.hero}>
        <View style={styles.crown}>
          <Ionicons name="diamond" size={28} color={palette.gold} />
        </View>
        <Text variant="title" center style={{ marginTop: spacing.md }}>
          Schalte dein volles{"\n"}Stil-Potenzial frei
        </Text>
        {subscription?.plan !== "free" ? (
          <Badge label={`Aktiv: ${subscription?.plan}`} tone="success" icon="checkmark-circle" style={{ marginTop: spacing.md }} />
        ) : null}
      </LinearGradient>

      {/* Perks */}
      <GlassCard style={{ marginTop: spacing.xl }}>
        {PREMIUM_PERKS.map((perk, i) => (
          <View key={perk.label} style={[styles.perk, i < PREMIUM_PERKS.length - 1 && styles.perkBorder]}>
            <View style={styles.perkIcon}>
              <Ionicons name={perk.icon} size={16} color={palette.gold} />
            </View>
            <Text variant="body">{perk.label}</Text>
          </View>
        ))}
      </GlassCard>

      {/* Plans */}
      <StateView
        loading={plans.loading}
        error={plans.error}
        data={plans.data}
        onRetry={plans.reload}
        loadingView={<SkeletonGroup count={3} />}
      >
        {(data) => (
          <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
            {data
              .filter((p) => p.id !== "free")
              .map((plan) => {
                const active = selected === plan.id;
                const isYear = plan.id === "yearly";
                return (
                  <Pressable key={plan.id} onPress={() => setSelected(plan.id as typeof selected)}>
                    <View style={[styles.plan, active && styles.planActive]}>
                      <View style={styles.planHead}>
                        <View>
                          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
                            <Text variant="h3">{plan.label}</Text>
                            {isYear ? <Badge label="Beliebt" /> : null}
                          </View>
                          <Text variant="caption" color="secondary">
                            {plan.features[0]}
                          </Text>
                        </View>
                        <View style={{ alignItems: "flex-end" }}>
                          <Text variant="h3" color="gold">
                            {price(plan.price)}
                          </Text>
                          <Text variant="micro" color="secondary">
                            {plan.id === "lifetime" ? "EINMALIG" : plan.id === "yearly" ? "PRO JAHR" : "PRO MONAT"}
                          </Text>
                        </View>
                      </View>
                      <View style={[styles.radio, active && styles.radioOn]}>
                        {active ? <Ionicons name="checkmark" size={12} color="#0A0A0D" /> : null}
                      </View>
                    </View>
                  </Pressable>
                );
              })}
          </View>
        )}
      </StateView>

      <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
        <Button label={done ? "Aktiviert ✓" : "Premium aktivieren"} icon={done ? "checkmark" : "diamond"} loading={loading} onPress={purchase} />
        <Button label="Käufe wiederherstellen" variant="ghost" onPress={restore} />
      </View>

      <Text variant="micro" color="tertiary" center style={{ marginTop: spacing.lg, paddingHorizontal: spacing.lg }}>
        Zahlung über App Store / Google Play. Jederzeit kündbar. Abos verlängern sich automatisch,
        sofern nicht 24 Std. vor Ablauf gekündigt.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.xl, padding: spacing.xl, alignItems: "center", borderWidth: 1, borderColor: palette.border },
  crown: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: palette.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  perk: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.md },
  perkBorder: { borderBottomWidth: 1, borderBottomColor: palette.border },
  perkIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: palette.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  plan: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
    padding: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  planActive: { borderColor: palette.gold, backgroundColor: palette.goldSoft },
  planHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", flex: 1, gap: spacing.md },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: palette.borderStrong,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: spacing.md,
  },
  radioOn: { backgroundColor: palette.gold, borderColor: palette.gold },
});

import React from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  Avatar,
  Badge,
  Chip,
  GlassCard,
  ScoreRing,
  SectionHeader,
  Skeleton,
  Text,
} from "@/components";
import { IconButton } from "@/components/Header";
import { useAuth } from "@/context/AuthContext";
import { useSubscription } from "@/context/SubscriptionContext";
import { useAsync } from "@/hooks/useAsync";
import { api } from "@/services/api";
import { STYLE_CATEGORIES } from "@/data/constants";
import { palette, radius, spacing } from "@/theme";
import type { RootStackParamList } from "@/navigation/types";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { entitlement } = useSubscription();
  const profile = useAsync(() => api.getProfile(), []);
  const analyses = useAsync(() => api.listAnalyses(), []);
  const feed = useAsync(() => api.getFeed(), []);
  const notifications = useAsync(() => api.listNotifications(), []);

  const name = profile.data?.profile.displayName ?? (user?.isGuest ? "Gast" : "Stylist");
  const latest = analyses.data?.[0];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.background }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: insets.top + spacing.sm, paddingBottom: 120 }}
    >
      <LinearGradient colors={["rgba(212,175,55,0.12)", "transparent"]} style={styles.topGlow} />

      {/* Top bar */}
      <View style={[styles.row, styles.padded]}>
        <View style={styles.greeting}>
          <Avatar uri={profile.data?.profile.avatarUrl} name={name} size={44} ring />
          <View>
            <Text variant="caption" color="secondary">
              Willkommen zurück
            </Text>
            <Text variant="h3">{name}</Text>
          </View>
        </View>
        <IconButton
          icon="notifications-outline"
          badge={notifications.data?.unread}
          onPress={() => navigation.navigate("Notifications")}
        />
      </View>

      {/* Hero card */}
      <View style={styles.padded}>
        <Pressable onPress={() => navigation.navigate("Camera")}>
          <GlassCard floating padded={false} style={styles.hero}>
            <LinearGradient colors={["rgba(212,175,55,0.22)", "rgba(26,26,34,0.1)"]} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
            <View style={styles.heroInner}>
              <Badge label="AI Styling" icon="sparkles" />
              <Text variant="title" style={{ marginTop: spacing.md }}>
                Analysiere deinen{"\n"}Look in Sekunden
              </Text>
              <Text variant="body" color="secondary" style={{ marginTop: spacing.sm }}>
                Outfit, Farben, Passform & Trends – sofort bewertet.
              </Text>
              <View style={styles.heroCta}>
                <Ionicons name="scan" size={18} color="#0A0A0D" />
                <Text variant="bodyStrong" style={{ color: "#0A0A0D" }}>
                  Jetzt scannen
                </Text>
              </View>
            </View>
          </GlassCard>
        </Pressable>
      </View>

      {/* Quick actions */}
      <View style={[styles.row, styles.padded, { gap: spacing.md, marginTop: spacing.lg }]}>
        <ActionCard icon="camera" label="Scan" hint="Live-Kamera" onPress={() => navigation.navigate("Camera")} />
        <ActionCard icon="cloud-upload" label="Upload" hint="Aus Galerie" onPress={() => navigation.navigate("Upload")} />
        <ActionCard icon="color-wand" label="Try-On" hint="Anprobe" onPress={() => navigation.navigate("VirtualTryOn")} />
      </View>

      {/* Free usage / Premium banner */}
      {entitlement && !entitlement.premium ? (
        <Pressable style={styles.padded} onPress={() => navigation.navigate("Subscription")}>
          <GlassCard style={{ marginTop: spacing.lg }}>
            <View style={styles.bannerRow}>
              <View style={styles.diamond}>
                <Ionicons name="diamond" size={20} color={palette.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="bodyStrong">AURA Premium</Text>
                <Text variant="caption" color="secondary">
                  {entitlement.scansLimit - entitlement.scansUsed} Scans &{" "}
                  {entitlement.generationsLimit - entitlement.generationsUsed} Generierungen übrig
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={palette.gold} />
            </View>
          </GlassCard>
        </Pressable>
      ) : null}

      {/* Latest analysis */}
      <View style={styles.padded}>
        <SectionHeader title="Neueste Analyse" actionLabel={latest ? "Alle" : undefined} />
        {analyses.loading ? (
          <Skeleton height={120} rounded={radius.lg} />
        ) : latest ? (
          <GlassCard onPress={() => navigation.navigate("Results", { analysis: latest })}>
            <View style={styles.analysisRow}>
              <ScoreRing score={latest.scores.overall ?? 0} size={84} strokeWidth={8} label="Score" />
              <View style={{ flex: 1, gap: 6 }}>
                <Badge label={latest.styleDirection} tone="gold" />
                <Text variant="bodyStrong">{latest.outfitType}</Text>
                <Text variant="caption" color="secondary" numberOfLines={2}>
                  {latest.summary}
                </Text>
              </View>
            </View>
          </GlassCard>
        ) : (
          <GlassCard>
            <Text variant="bodyStrong">Noch keine Analyse</Text>
            <Text variant="caption" color="secondary" style={{ marginTop: 4 }}>
              Scanne dein erstes Outfit, um deinen Style Score zu erhalten.
            </Text>
          </GlassCard>
        )}
      </View>

      {/* Recommended styles */}
      <View style={styles.padded}>
        <SectionHeader title="Empfohlene Styles" />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {STYLE_CATEGORIES.slice(0, 8).map((s) => (
          <Chip key={s} label={s} onPress={() => navigation.navigate("GeneratedLooks", { baseStyle: s })} />
        ))}
      </ScrollView>

      {/* Trend feed */}
      <View style={styles.padded}>
        <SectionHeader title="Trend Feed" actionLabel="Mehr" onAction={() => navigation.navigate("Main", { screen: "StyleFeed" })} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {feed.loading
          ? [0, 1, 2].map((i) => <Skeleton key={i} width={150} height={200} rounded={radius.lg} />)
          : (feed.data ?? []).slice(0, 6).map((item) => (
              <Pressable key={item.id} onPress={() => navigation.navigate("Main", { screen: "StyleFeed" })}>
                <View style={styles.trendCard}>
                  <Image source={{ uri: item.image }} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
                  <LinearGradient colors={["transparent", "rgba(10,10,13,0.9)"]} style={StyleSheet.absoluteFill} />
                  <View style={styles.trendInfo}>
                    <Text variant="bodyStrong">{item.style}</Text>
                    <Text variant="micro" color="secondary">
                      {item.subtitle.toUpperCase()}
                    </Text>
                  </View>
                </View>
              </Pressable>
            ))}
      </ScrollView>
    </ScrollView>
  );
}

function ActionCard({
  icon,
  label,
  hint,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  hint: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={{ flex: 1 }} onPress={onPress}>
      <GlassCard padded={false} style={styles.action}>
        <View style={styles.actionIcon}>
          <Ionicons name={icon} size={20} color={palette.gold} />
        </View>
        <Text variant="bodyStrong">{label}</Text>
        <Text variant="micro" color="secondary">
          {hint.toUpperCase()}
        </Text>
      </GlassCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  topGlow: { position: "absolute", top: 0, left: 0, right: 0, height: 260 },
  padded: { paddingHorizontal: spacing.xl },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  greeting: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  hero: { minHeight: 200 },
  heroInner: { padding: spacing.xl },
  heroCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-start",
    marginTop: spacing.lg,
    backgroundColor: palette.gold,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
  },
  action: { alignItems: "center", paddingVertical: spacing.lg, gap: 4 },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: palette.goldSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs,
  },
  bannerRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  diamond: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: palette.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  analysisRow: { flexDirection: "row", alignItems: "center", gap: spacing.lg },
  chips: { paddingHorizontal: spacing.xl, gap: spacing.sm, paddingBottom: spacing.sm, flexDirection: "row" },
  trendCard: {
    width: 150,
    height: 200,
    borderRadius: radius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: palette.border,
  },
  trendInfo: { position: "absolute", bottom: spacing.md, left: spacing.md, right: spacing.md },
});

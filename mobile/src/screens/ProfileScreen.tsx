import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Avatar, Badge, Button, Chip, GlassCard, ListItem, SectionHeader, Skeleton, Text } from "@/components";
import { useAuth } from "@/context/AuthContext";
import { useSubscription } from "@/context/SubscriptionContext";
import { useAsync } from "@/hooks/useAsync";
import { api } from "@/services/api";
import { palette, radius, spacing } from "@/theme";
import type { RootStackParamList } from "@/navigation/types";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function ProfileScreen() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { subscription, entitlement } = useSubscription();
  const profile = useAsync(() => api.getProfile(), []);
  const analyses = useAsync(() => api.listAnalyses(), []);
  const saved = useAsync(() => api.listSaved(), []);

  const p = profile.data?.profile;
  const isAdmin = user?.role === "admin";

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.background }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: insets.top + spacing.sm, paddingHorizontal: spacing.xl, paddingBottom: 140 }}
    >
      {profile.loading ? (
        <View style={{ alignItems: "center", gap: spacing.md }}>
          <Skeleton width={88} height={88} rounded={44} />
          <Skeleton width={160} height={20} />
        </View>
      ) : (
        <View style={{ alignItems: "center" }}>
          <Avatar uri={p?.avatarUrl} name={p?.displayName} size={88} ring />
          <Text variant="h2" style={{ marginTop: spacing.md }}>
            {p?.displayName}
          </Text>
          <Text variant="caption" color="secondary">
            {p?.username ? `@${p.username}` : user?.email ?? "Gast-Konto"}
          </Text>
          <Badge
            label={entitlement?.premium ? "Premium Mitglied" : "Free Plan"}
            tone={entitlement?.premium ? "gold" : "neutral"}
            icon={entitlement?.premium ? "diamond" : undefined}
            style={{ marginTop: spacing.md }}
          />
        </View>
      )}

      {/* Stats */}
      <View style={styles.stats}>
        <Stat label="Analysen" value={analyses.data?.length ?? 0} />
        <View style={styles.statDivider} />
        <Stat label="Gespeichert" value={saved.data?.looks.length ?? 0} />
        <View style={styles.statDivider} />
        <Stat label="Seit" value={p ? new Date(p.memberSince).getFullYear() : "—"} />
      </View>

      <Button label="Profil bearbeiten" variant="glass" icon="create-outline" onPress={() => navigation.navigate("EditProfile")} style={{ marginTop: spacing.lg }} />

      {/* Style preferences */}
      <SectionHeader title="Stilpräferenzen" actionLabel="Bearbeiten" onAction={() => navigation.navigate("EditProfile")} />
      {p && p.stylePreferences.length > 0 ? (
        <View style={styles.prefs}>
          {p.stylePreferences.map((s) => (
            <Chip key={s} label={s} active />
          ))}
        </View>
      ) : (
        <GlassCard>
          <Text variant="caption" color="secondary">
            Noch keine Stilpräferenzen gewählt. Lege sie fest, um bessere Empfehlungen zu erhalten.
          </Text>
        </GlassCard>
      )}

      {/* Subscription card */}
      <SectionHeader title="Abonnement" />
      <GlassCard onPress={() => navigation.navigate("Subscription")}>
        <View style={styles.subRow}>
          <View style={styles.subIcon}>
            <Ionicons name="diamond-outline" size={20} color={palette.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="bodyStrong">{subscription?.plan === "free" ? "Free Plan" : `${subscription?.plan} Plan`}</Text>
            <Text variant="caption" color="secondary">
              {subscription?.renews_at
                ? `Verlängert am ${new Date(subscription.renews_at).toLocaleDateString("de-DE")}`
                : entitlement?.premium
                  ? "Lebenslanger Zugang"
                  : "Upgrade für unbegrenzten Zugang"}
            </Text>
          </View>
        </View>
      </GlassCard>

      {/* Menu */}
      <SectionHeader title="Konto" />
      <GlassCard>
        <ListItem icon="settings-outline" title="Einstellungen" onPress={() => navigation.navigate("Settings")} />
        <ListItem icon="notifications-outline" title="Benachrichtigungen" onPress={() => navigation.navigate("Notifications")} />
        <ListItem icon="help-buoy-outline" title="Support & Hilfe" onPress={() => navigation.navigate("Support")} />
        <ListItem icon="document-text-outline" title="Rechtliches" onPress={() => navigation.navigate("Legal")} />
        {isAdmin ? <ListItem icon="shield-outline" title="Admin Dashboard" onPress={() => navigation.navigate("Admin")} /> : null}
      </GlassCard>

      <Button label="Abmelden" variant="danger" icon="log-out-outline" onPress={logout} style={{ marginTop: spacing.xl }} />
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <View style={styles.stat}>
      <Text variant="h2" color="gold">
        {value}
      </Text>
      <Text variant="micro" color="secondary">
        {label.toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stats: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    marginTop: spacing.xl,
    paddingVertical: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.glass,
  },
  stat: { alignItems: "center", flex: 1 },
  statDivider: { width: 1, height: 36, backgroundColor: palette.border },
  prefs: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  subRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  subIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: palette.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
});

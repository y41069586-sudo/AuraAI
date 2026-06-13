import React from "react";
import { StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { GlassCard, Header, ListItem, Screen, SectionHeader, Skeleton, StateView, Text } from "@/components";
import { useAsync } from "@/hooks/useAsync";
import { api } from "@/services/api";
import { palette, radius, spacing } from "@/theme";
import type { RootStackParamList } from "@/navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Admin">;

export function AdminScreen({ navigation }: Props) {
  const overview = useAsync(() => api.adminOverview(), []);

  const euro = (cents: number) => `${(cents / 100).toLocaleString("de-DE", { maximumFractionDigits: 0 })} €`;

  return (
    <Screen scroll>
      <Header title="Admin Dashboard" onBack={() => navigation.goBack()} />

      <StateView
        loading={overview.loading}
        error={overview.error}
        data={overview.data}
        onRetry={overview.reload}
        loadingView={
          <View style={styles.grid}>
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} width="48%" height={96} rounded={radius.lg} />
            ))}
          </View>
        }
      >
        {(data) => (
          <View style={styles.grid}>
            <Metric icon="people" label="Benutzer" value={data.metrics.users.toLocaleString("de-DE")} />
            <Metric icon="card" label="Abos aktiv" value={data.metrics.activeSubscriptions.toLocaleString("de-DE")} />
            <Metric icon="cash" label="Umsatz" value={euro(data.metrics.revenueCents)} />
            <Metric icon="scan" label="Analysen" value={data.metrics.analyses.toLocaleString("de-DE")} />
            <Metric icon="images" label="Bilder" value={data.metrics.generatedImages.toLocaleString("de-DE")} />
            <Metric icon="help-buoy" label="Tickets" value={String(data.metrics.openTickets)} />
          </View>
        )}
      </StateView>

      <SectionHeader title="Verwaltung" />
      <GlassCard>
        <ListItem icon="people-outline" title="Benutzer" subtitle="Konten, Status, Rollen" onPress={() => undefined} />
        <ListItem icon="card-outline" title="Abonnements" subtitle="Pläne & Erneuerungen" onPress={() => undefined} />
        <ListItem icon="bar-chart-outline" title="Analytics" subtitle="Nutzung & Conversion" onPress={() => undefined} />
        <ListItem icon="chatbox-ellipses-outline" title="Support Tickets" subtitle="Offene Anfragen" onPress={() => undefined} />
        <ListItem icon="flag-outline" title="Moderation" subtitle="Gemeldete Inhalte" onPress={() => undefined} />
        <ListItem icon="notifications-outline" title="Push Notifications" subtitle="Broadcast senden" onPress={() => undefined} />
      </GlassCard>

      <Text variant="micro" color="tertiary" center style={{ marginTop: spacing.xl }}>
        Eingeschränkter Zugriff · alle Aktionen werden im Audit-Log protokolliert.
      </Text>
    </Screen>
  );
}

function Metric({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <GlassCard style={styles.metric}>
      <View style={styles.metricIcon}>
        <Ionicons name={icon} size={18} color={palette.gold} />
      </View>
      <Text variant="h2">{value}</Text>
      <Text variant="micro" color="secondary">
        {label.toUpperCase()}
      </Text>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md, justifyContent: "space-between" },
  metric: { width: "48%", gap: 4 },
  metricIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: palette.goldSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs,
  },
});

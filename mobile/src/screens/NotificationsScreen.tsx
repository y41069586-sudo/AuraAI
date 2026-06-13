import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { EmptyState, GlassCard, Header, Screen, SkeletonGroup, StateView, Text } from "@/components";
import { useAsync } from "@/hooks/useAsync";
import { api } from "@/services/api";
import type { NotificationItem } from "@/services/types";
import { palette, radius, spacing } from "@/theme";
import type { RootStackParamList } from "@/navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Notifications">;

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  trend: "trending-up",
  recommendation: "shirt-outline",
  premium: "diamond",
  update: "sparkles",
};

export function NotificationsScreen({ navigation }: Props) {
  const notifications = useAsync(() => api.listNotifications(), []);

  const markAll = async () => {
    await api.markAllRead();
    notifications.reload();
  };

  const open = async (item: NotificationItem) => {
    await api.markRead(item.id);
    notifications.reload();
    if (item.type === "premium") navigation.navigate("Subscription");
  };

  return (
    <Screen scroll>
      <Header
        title="Benachrichtigungen"
        onBack={() => navigation.goBack()}
        right={
          <Pressable onPress={markAll} hitSlop={8}>
            <Ionicons name="checkmark-done" size={20} color={palette.textPrimary} />
          </Pressable>
        }
      />

      <StateView
        loading={notifications.loading}
        error={notifications.error}
        data={notifications.data}
        isEmpty={(d) => d.notifications.length === 0}
        onRetry={notifications.reload}
        loadingView={<SkeletonGroup count={4} />}
        emptyTitle="Keine Benachrichtigungen"
        emptyDescription="Sobald es neue Trends oder Empfehlungen gibt, erscheinen sie hier."
      >
        {(data) => (
          <View style={{ gap: spacing.md }}>
            {data.notifications.map((item) => (
              <GlassCard key={item.id} onPress={() => open(item)}>
                <View style={styles.row}>
                  <View style={[styles.icon, !item.read && styles.iconUnread]}>
                    <Ionicons name={ICONS[item.type] ?? "notifications"} size={18} color={palette.gold} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.titleRow}>
                      <Text variant="bodyStrong" numberOfLines={1} style={{ flex: 1 }}>
                        {item.title}
                      </Text>
                      {!item.read ? <View style={styles.dot} /> : null}
                    </View>
                    <Text variant="caption" color="secondary" style={{ marginTop: 2 }}>
                      {item.body}
                    </Text>
                  </View>
                </View>
              </GlassCard>
            ))}
          </View>
        )}
      </StateView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: palette.glass,
    alignItems: "center",
    justifyContent: "center",
  },
  iconUnread: { backgroundColor: palette.goldSoft },
  titleRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: palette.gold },
});

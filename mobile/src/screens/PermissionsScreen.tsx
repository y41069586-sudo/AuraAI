import React, { useState } from "react";
import { StyleSheet, Switch, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button, GlassCard, Screen, Text } from "@/components";
import { useAuth } from "@/context/AuthContext";
import { PERMISSIONS } from "@/data/constants";
import { palette, radius, spacing } from "@/theme";
import type { RootStackParamList } from "@/navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Permissions">;

export function PermissionsScreen({ navigation }: Props) {
  const { completeOnboarding } = useAuth();
  const [granted, setGranted] = useState<Record<string, boolean>>({
    camera: true,
    photos: true,
    notifications: true,
    tracking: false,
  });

  const proceed = async () => {
    await completeOnboarding();
    navigation.reset({ index: 0, routes: [{ name: "Auth" }] });
  };

  return (
    <Screen scroll>
      <View style={styles.iconWrap}>
        <Ionicons name="lock-closed-outline" size={28} color={palette.gold} />
      </View>
      <Text variant="title" center>
        Berechtigungen
      </Text>
      <Text variant="body" color="secondary" center style={{ marginTop: spacing.sm, marginBottom: spacing.xl }}>
        AURA AI benötigt einige Zugriffe für das beste Erlebnis. Du kannst dies jederzeit in den
        Einstellungen ändern.
      </Text>

      <View style={{ gap: spacing.md }}>
        {PERMISSIONS.map((perm) => (
          <GlassCard key={perm.key}>
            <View style={styles.row}>
              <View style={styles.permIcon}>
                <Ionicons name={perm.icon} size={20} color={palette.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.titleRow}>
                  <Text variant="bodyStrong">{perm.title}</Text>
                  {perm.required ? (
                    <Text variant="micro" color="secondary">
                      ERFORDERLICH
                    </Text>
                  ) : null}
                </View>
                <Text variant="caption" color="secondary" style={{ marginTop: 2 }}>
                  {perm.description}
                </Text>
              </View>
              <Switch
                value={granted[perm.key]}
                onValueChange={(v) => setGranted((g) => ({ ...g, [perm.key]: v }))}
                trackColor={{ true: palette.gold, false: palette.border }}
                thumbColor={palette.white}
                disabled={perm.required}
              />
            </View>
          </GlassCard>
        ))}
      </View>

      <View style={{ marginTop: spacing.xxl }}>
        <Button label="Fortfahren" onPress={proceed} icon="checkmark" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    alignSelf: "center",
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: palette.goldSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  permIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: palette.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});

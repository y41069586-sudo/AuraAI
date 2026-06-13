import React, { useState } from "react";
import { Alert, StyleSheet, Switch, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { GlassCard, Header, ListItem, Screen, SectionHeader, Text } from "@/components";
import { useAuth } from "@/context/AuthContext";
import { useAsync } from "@/hooks/useAsync";
import { api } from "@/services/api";
import type { AppSettings } from "@/services/types";
import { LANGUAGES } from "@/data/constants";
import { palette, radius, spacing } from "@/theme";
import type { RootStackParamList } from "@/navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Settings">;

export function SettingsScreen({ navigation }: Props) {
  const { logout, deleteAccount } = useAuth();
  const settings = useAsync(() => api.getSettings(), []);
  const [exporting, setExporting] = useState(false);

  const update = async (patch: Partial<AppSettings>) => {
    settings.setData((prev) => (prev ? { ...prev, ...patch } : prev));
    await api.updateSettings(patch);
  };

  const exportData = async () => {
    setExporting(true);
    try {
      await api.dataExport();
      Alert.alert("Datenexport", "Dein Datenexport wurde erstellt und wird an deine E-Mail gesendet (DSGVO Art. 20).");
    } finally {
      setExporting(false);
    }
  };

  const confirmDelete = () =>
    Alert.alert(
      "Konto löschen",
      "Möchtest du dein Konto und alle Daten unwiderruflich löschen? (DSGVO Art. 17)",
      [
        { text: "Abbrechen", style: "cancel" },
        { text: "Löschen", style: "destructive", onPress: deleteAccount },
      ],
    );

  const s = settings.data;

  return (
    <Screen scroll>
      <Header title="Einstellungen" onBack={() => navigation.goBack()} />

      <SectionHeader title="Konto" />
      <GlassCard>
        <ListItem icon="person-outline" title="Profil bearbeiten" onPress={() => navigation.navigate("EditProfile")} />
        <ListItem icon="key-outline" title="Passwort ändern" onPress={() => Alert.alert("Passwort ändern", "Wir senden dir einen sicheren Link per E-Mail.")} />
        <ListItem icon="mail-outline" title="E-Mail ändern" onPress={() => Alert.alert("E-Mail ändern", "Bitte verifiziere deine neue Adresse.")} />
        <ListItem icon="at-outline" title="Benutzername ändern" onPress={() => navigation.navigate("EditProfile")} />
      </GlassCard>

      <SectionHeader title="Sprache" />
      <GlassCard>
        {LANGUAGES.map((lang, i) => (
          <View key={lang.code} style={i < LANGUAGES.length - 1 ? styles.divider : undefined}>
            <ListItem
              title={`${lang.flag}  ${lang.label}`}
              chevron={false}
              onPress={() => update({ language: lang.code })}
              right={s?.language === lang.code ? <Ionicons name="checkmark" size={18} color={palette.gold} /> : undefined}
            />
          </View>
        ))}
      </GlassCard>

      <SectionHeader title="App" />
      <GlassCard>
        <ToggleRow icon="moon-outline" label="Dark Mode" value={s?.darkMode ?? true} onChange={(v) => update({ darkMode: v })} />
        <ToggleRow icon="notifications-outline" label="Push Benachrichtigungen" value={s?.pushEnabled ?? true} onChange={(v) => update({ pushEnabled: v })} />
        <ListItem icon="camera-outline" title="Kamera Einstellungen" value={s?.cameraQuality?.toUpperCase()} onPress={() => update({ cameraQuality: s?.cameraQuality === "high" ? "medium" : "high" })} />
        <ListItem icon="server-outline" title="Speicher Einstellungen" value={s?.storagePolicy} onPress={() => update({ storagePolicy: s?.storagePolicy === "standard" ? "minimal" : "standard" })} />
      </GlassCard>

      <SectionHeader title="Datenschutz (DSGVO)" />
      <GlassCard>
        <ToggleRow icon="megaphone-outline" label="Marketing-Einwilligung" value={s?.marketingConsent ?? false} onChange={(v) => update({ marketingConsent: v })} />
        <ToggleRow icon="analytics-outline" label="Analyse-Tracking" value={s?.trackingConsent ?? false} onChange={(v) => update({ trackingConsent: v })} />
        <ListItem icon="document-lock-outline" title="Datenauskunft" subtitle="Welche Daten wir speichern" onPress={exportData} />
        <ListItem icon="download-outline" title="Datenexport" value={exporting ? "…" : undefined} onPress={exportData} />
      </GlassCard>

      <SectionHeader title="Rechtliches" />
      <GlassCard>
        <ListItem icon="document-text-outline" title="AGB" onPress={() => navigation.navigate("Legal")} />
        <ListItem icon="shield-checkmark-outline" title="Datenschutzrichtlinie" onPress={() => navigation.navigate("Legal")} />
        <ListItem icon="business-outline" title="Impressum" onPress={() => navigation.navigate("Legal")} />
        <ListItem icon="code-slash-outline" title="Lizenzen" onPress={() => navigation.navigate("Legal")} />
      </GlassCard>

      <SectionHeader title="Gefahrenzone" />
      <GlassCard>
        <ListItem icon="log-out-outline" title="Abmelden" chevron={false} onPress={logout} />
        <ListItem icon="trash-outline" title="Konto löschen" danger chevron={false} onPress={confirmDelete} />
      </GlassCard>

      <Text variant="micro" color="tertiary" center style={{ marginTop: spacing.xl }}>
        AURA AI · Version 1.0.0 (Build 100)
      </Text>
    </Screen>
  );
}

function ToggleRow({
  icon,
  label,
  value,
  onChange,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <ListItem
      icon={icon}
      title={label}
      chevron={false}
      right={
        <Switch
          value={value}
          onValueChange={onChange}
          trackColor={{ true: palette.gold, false: palette.border }}
          thumbColor={palette.white}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  divider: { borderBottomWidth: 1, borderBottomColor: palette.border },
});

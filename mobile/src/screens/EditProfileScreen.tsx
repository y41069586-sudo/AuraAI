import React, { useEffect, useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Avatar, Button, Chip, GlassCard, Header, Screen, SectionHeader, Text } from "@/components";
import { api } from "@/services/api";
import { STYLE_CATEGORIES } from "@/data/constants";
import { palette, radius, spacing } from "@/theme";
import type { RootStackParamList } from "@/navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "EditProfile">;

export function EditProfileScreen({ navigation }: Props) {
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [prefs, setPrefs] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { profile } = await api.getProfile();
      setDisplayName(profile.displayName ?? "");
      setUsername(profile.username ?? "");
      setBio(profile.bio ?? "");
      setPrefs(profile.stylePreferences ?? []);
    })();
  }, []);

  const togglePref = (s: string) =>
    setPrefs((prev) => (prev.includes(s) ? prev.filter((p) => p !== s) : [...prev, s]));

  const save = async () => {
    setSaving(true);
    try {
      await api.updateProfile({
        displayName,
        username: username || null,
        bio: bio || null,
        stylePreferences: prefs,
      });
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen scroll>
      <Header title="Profil bearbeiten" onBack={() => navigation.goBack()} />

      <View style={{ alignItems: "center", marginBottom: spacing.lg }}>
        <Avatar name={displayName} size={84} ring />
        <Button label="Foto ändern" variant="ghost" fullWidth={false} icon="camera-outline" onPress={() => undefined} />
      </View>

      <GlassCard>
        <Labeled label="Name">
          <TextInput value={displayName} onChangeText={setDisplayName} style={styles.input} placeholderTextColor={palette.textTertiary} placeholder="Dein Name" />
        </Labeled>
        <Labeled label="Benutzername">
          <TextInput value={username} onChangeText={setUsername} autoCapitalize="none" style={styles.input} placeholderTextColor={palette.textTertiary} placeholder="@username" />
        </Labeled>
        <Labeled label="Bio" last>
          <TextInput value={bio} onChangeText={setBio} multiline style={[styles.input, { height: 72, textAlignVertical: "top" }]} placeholderTextColor={palette.textTertiary} placeholder="Erzähl etwas über deinen Stil" />
        </Labeled>
      </GlassCard>

      <SectionHeader title="Stilpräferenzen" />
      <Text variant="caption" color="secondary" style={{ marginBottom: spacing.md }}>
        Wähle deine bevorzugten Stilrichtungen für bessere Empfehlungen.
      </Text>
      <View style={styles.prefs}>
        {STYLE_CATEGORIES.map((s) => (
          <Chip key={s} label={s} active={prefs.includes(s)} onPress={() => togglePref(s)} />
        ))}
      </View>

      <Button label="Speichern" icon="checkmark" loading={saving} onPress={save} style={{ marginTop: spacing.xxl }} />
    </Screen>
  );
}

function Labeled({ label, last, children }: { label: string; last?: boolean; children: React.ReactNode }) {
  return (
    <View style={[styles.field, !last && styles.fieldBorder]}>
      <Text variant="micro" color="secondary">
        {label.toUpperCase()}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { paddingVertical: spacing.md, gap: spacing.xs },
  fieldBorder: { borderBottomWidth: 1, borderBottomColor: palette.border },
  input: { color: palette.textPrimary, fontSize: 15, paddingVertical: 2 },
  prefs: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
});

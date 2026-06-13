import React, { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button, Chip, GlassCard, Header, Screen, SectionHeader, Skeleton, StateView, Text } from "@/components";
import { useAsync } from "@/hooks/useAsync";
import { api } from "@/services/api";
import { palette, radius, spacing } from "@/theme";
import type { RootStackParamList } from "@/navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Support">;

const CATEGORIES = [
  { key: "general", label: "Allgemein" },
  { key: "bug", label: "Bug Report" },
  { key: "feature", label: "Feature Request" },
  { key: "billing", label: "Abrechnung" },
];

export function SupportScreen({ navigation }: Props) {
  const faq = useAsync(() => api.getFaq(), []);
  const [open, setOpen] = useState<number | null>(0);
  const [category, setCategory] = useState("general");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (subject.trim().length < 3 || message.trim().length < 5) {
      setError("Bitte fülle Betreff und Nachricht aus.");
      return;
    }
    setError(null);
    setSending(true);
    try {
      await api.createTicket({ category, subject, message });
      setSent(true);
      setSubject("");
      setMessage("");
    } finally {
      setSending(false);
    }
  };

  return (
    <Screen scroll>
      <Header title="Support & Hilfe" onBack={() => navigation.goBack()} />

      {/* Quick channels */}
      <View style={styles.channels}>
        <Channel icon="chatbubbles-outline" label="Live Chat" />
        <Channel icon="mail-outline" label="E-Mail" />
        <Channel icon="logo-whatsapp" label="WhatsApp" />
      </View>

      <SectionHeader title="Häufige Fragen" />
      <StateView
        loading={faq.loading}
        error={faq.error}
        data={faq.data}
        onRetry={faq.reload}
        loadingView={<Skeleton height={56} rounded={radius.lg} />}
      >
        {(items) => (
          <View style={{ gap: spacing.md }}>
            {items.map((item, i) => (
              <GlassCard key={item.q} onPress={() => setOpen(open === i ? null : i)}>
                <View style={styles.faqHead}>
                  <Text variant="bodyStrong" style={{ flex: 1 }}>
                    {item.q}
                  </Text>
                  <Ionicons name={open === i ? "chevron-up" : "chevron-down"} size={18} color={palette.textSecondary} />
                </View>
                {open === i ? (
                  <Text variant="body" color="secondary" style={{ marginTop: spacing.sm }}>
                    {item.a}
                  </Text>
                ) : null}
              </GlassCard>
            ))}
          </View>
        )}
      </StateView>

      <SectionHeader title="Ticket erstellen" />
      {sent ? (
        <GlassCard>
          <View style={styles.sentRow}>
            <Ionicons name="checkmark-circle" size={22} color={palette.success} />
            <Text variant="bodyStrong">Ticket gesendet</Text>
          </View>
          <Text variant="caption" color="secondary" style={{ marginTop: spacing.sm }}>
            Unser Team meldet sich in der Regel innerhalb von 24 Stunden.
          </Text>
          <Button label="Neues Ticket" variant="glass" onPress={() => setSent(false)} style={{ marginTop: spacing.lg }} />
        </GlassCard>
      ) : (
        <GlassCard>
          <View style={styles.cats}>
            {CATEGORIES.map((c) => (
              <Chip key={c.key} label={c.label} active={category === c.key} onPress={() => setCategory(c.key)} />
            ))}
          </View>
          <TextInput value={subject} onChangeText={setSubject} placeholder="Betreff" placeholderTextColor={palette.textTertiary} style={styles.input} />
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Beschreibe dein Anliegen…"
            placeholderTextColor={palette.textTertiary}
            multiline
            style={[styles.input, { height: 110, textAlignVertical: "top" }]}
          />
          {error ? (
            <Text variant="caption" color="error" style={{ marginTop: spacing.sm }}>
              {error}
            </Text>
          ) : null}
          <Button label="Senden" icon="send" loading={sending} onPress={submit} style={{ marginTop: spacing.lg }} />
        </GlassCard>
      )}
    </Screen>
  );
}

function Channel({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return (
    <Pressable style={{ flex: 1 }}>
      <GlassCard padded={false} style={styles.channel}>
        <Ionicons name={icon} size={22} color={palette.gold} />
        <Text variant="caption">{label}</Text>
      </GlassCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  channels: { flexDirection: "row", gap: spacing.md },
  channel: { alignItems: "center", paddingVertical: spacing.lg, gap: spacing.sm },
  faqHead: { flexDirection: "row", alignItems: "center" },
  cats: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginBottom: spacing.lg },
  input: {
    backgroundColor: palette.glass,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: radius.md,
    padding: spacing.md,
    color: palette.textPrimary,
    fontSize: 15,
    marginBottom: spacing.md,
  },
  sentRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
});

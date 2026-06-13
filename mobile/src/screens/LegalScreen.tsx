import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Badge, GlassCard, Header, Screen, SectionHeader, Text } from "@/components";
import { palette, radius, spacing } from "@/theme";
import type { RootStackParamList } from "@/navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Legal">;

const DOCS = [
  {
    id: "ai",
    title: "AI-Transparenzhinweis",
    icon: "sparkles-outline" as const,
    body:
      "AURA AI verwendet generative künstliche Intelligenz für Stilanalyse und Bildgenerierung. " +
      "Generierte Bilder sind computererzeugt, können von der Realität abweichen und ersetzen keine " +
      "Beratung durch menschliche Stylist:innen.",
  },
  {
    id: "privacy",
    title: "Datenschutzrichtlinie",
    icon: "shield-checkmark-outline" as const,
    body:
      "Wir verarbeiten deine Bilder ausschließlich mit deiner ausdrücklichen Einwilligung und " +
      "DSGVO-konform. Du hast jederzeit Anspruch auf Auskunft, Export, Berichtigung und Löschung " +
      "deiner Daten. Fotos werden standardmäßig nach 30 Tagen automatisch gelöscht.",
  },
  {
    id: "terms",
    title: "Allgemeine Geschäftsbedingungen",
    icon: "document-text-outline" as const,
    body:
      "Mit der Nutzung von AURA AI akzeptierst du unsere Nutzungsbedingungen. Abonnements verlängern " +
      "sich automatisch und können jederzeit über App Store oder Google Play gekündigt werden.",
  },
  {
    id: "cookies",
    title: "Cookie-Richtlinie",
    icon: "browsers-outline" as const,
    body:
      "Wir verwenden nur technisch notwendige Speichermechanismen. Analyse- und Marketing-Tracking " +
      "erfolgt ausschließlich nach deiner Einwilligung und ist optional.",
  },
  {
    id: "imprint",
    title: "Impressum",
    icon: "business-outline" as const,
    body: "AURA AI GmbH · Musterstraße 1 · 10115 Berlin · kontakt@aura.ai · USt-IdNr. DE000000000",
  },
  {
    id: "licenses",
    title: "Open-Source-Lizenzen",
    icon: "code-slash-outline" as const,
    body:
      "Diese App nutzt Open-Source-Software (React Native, Expo, React Navigation u. a.) unter MIT- " +
      "und vergleichbaren Lizenzen. Die vollständige Liste ist auf Anfrage erhältlich.",
  },
];

const COMPLIANCE = ["DSGVO", "Apple Guidelines", "Google Play", "AI Disclosure", "Account Deletion"];

export function LegalScreen({ navigation }: Props) {
  const [open, setOpen] = useState<string | null>("ai");

  return (
    <Screen scroll>
      <Header title="Rechtliches" onBack={() => navigation.goBack()} />

      <View style={styles.badges}>
        {COMPLIANCE.map((c) => (
          <Badge key={c} label={c} tone="neutral" icon="checkmark-circle" />
        ))}
      </View>

      <SectionHeader title="Dokumente" />
      <View style={{ gap: spacing.md }}>
        {DOCS.map((doc) => (
          <GlassCard key={doc.id} onPress={() => setOpen(open === doc.id ? null : doc.id)}>
            <View style={styles.head}>
              <View style={styles.icon}>
                <Ionicons name={doc.icon} size={18} color={palette.gold} />
              </View>
              <Text variant="bodyStrong" style={{ flex: 1 }}>
                {doc.title}
              </Text>
              <Ionicons name={open === doc.id ? "chevron-up" : "chevron-down"} size={18} color={palette.textSecondary} />
            </View>
            {open === doc.id ? (
              <Text variant="body" color="secondary" style={{ marginTop: spacing.md }}>
                {doc.body}
              </Text>
            ) : null}
          </GlassCard>
        ))}
      </View>

      <Text variant="micro" color="tertiary" center style={{ marginTop: spacing.xl }}>
        Stand: Januar 2026 · AURA AI v1.0.0
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  badges: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginBottom: spacing.sm },
  head: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  icon: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: palette.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
});

import React, { useState } from "react";
import { Alert, Pressable, ScrollView, Share, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  Badge,
  Button,
  GlassCard,
  Header,
  ProgressBar,
  ScoreRing,
  SectionHeader,
  Text,
} from "@/components";
import { api } from "@/services/api";
import { palette, radius, spacing } from "@/theme";
import type { RootStackParamList } from "@/navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Results">;

export function ResultsScreen({ navigation, route }: Props) {
  const { analysis } = route.params;
  const [saved, setSaved] = useState(false);

  const subScores = [
    { label: "Style", value: analysis.scores.style },
    { label: "Color Match", value: analysis.scores.color },
    { label: "Fit", value: analysis.scores.fit },
    { label: "Trend", value: analysis.scores.trend },
  ];

  const save = async () => {
    await api.saveLook({ title: `${analysis.styleDirection} – ${analysis.outfitType}`, folder: "Analysen", tags: [analysis.styleDirection] });
    setSaved(true);
  };

  const share = () =>
    Share.share({
      message: `Mein AURA AI Style Score: ${analysis.scores.overall}/100 (${analysis.styleDirection}). Hol dir deinen mit AURA AI!`,
    }).catch(() => undefined);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.background }} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
      <Header
        title="Deine Analyse"
        onBack={() => navigation.goBack()}
        right={
          <Pressable onPress={share} hitSlop={8}>
            <Ionicons name="share-outline" size={20} color={palette.textPrimary} />
          </Pressable>
        }
      />

      {/* Overall score */}
      <GlassCard floating style={{ alignItems: "center" }}>
        <Badge label={analysis.styleDirection} icon="sparkles" />
        <View style={{ marginVertical: spacing.lg }}>
          <ScoreRing score={analysis.scores.overall ?? 0} size={150} strokeWidth={12} label="Gesamt" />
        </View>
        <Text variant="h3">{analysis.outfitType}</Text>
        <Text variant="caption" color="secondary" style={{ marginTop: 4 }}>
          Anlass: {analysis.occasion}
        </Text>
      </GlassCard>

      {/* Sub scores */}
      <SectionHeader title="Detailbewertung" />
      <GlassCard>
        {subScores.map((s, i) => (
          <View key={s.label} style={[styles.scoreRow, i < subScores.length - 1 && styles.scoreBorder]}>
            <View style={styles.scoreHead}>
              <Text variant="bodyStrong">{s.label}</Text>
              <Text variant="bodyStrong" color="gold">
                {s.value}
              </Text>
            </View>
            <ProgressBar value={s.value} />
          </View>
        ))}
      </GlassCard>

      {/* Summary */}
      <SectionHeader title="Stil-Zusammenfassung" />
      <GlassCard>
        <Text variant="body" color="secondary">
          {analysis.summary}
        </Text>
      </GlassCard>

      {/* Palette */}
      <SectionHeader title="Farbpalette" />
      <View style={styles.palette}>
        {analysis.colors.map((c) => (
          <View key={c} style={styles.swatchWrap}>
            <View style={[styles.swatch, { backgroundColor: c }]} />
            <Text variant="micro" color="secondary">
              {c.toUpperCase()}
            </Text>
          </View>
        ))}
      </View>

      {/* Recommendations */}
      <SectionHeader title="AI-Empfehlungen" />
      <View style={{ gap: spacing.md }}>
        {Object.entries(analysis.recommendations)
          .slice(0, 6)
          .map(([category, items]) => (
            <GlassCard key={category}>
              <Text variant="micro" color="gold" style={{ marginBottom: 6 }}>
                {category.toUpperCase()}
              </Text>
              {items.map((item) => (
                <View key={item} style={styles.recRow}>
                  <Ionicons name="checkmark-circle-outline" size={16} color={palette.gold} />
                  <Text variant="body">{item}</Text>
                </View>
              ))}
            </GlassCard>
          ))}
      </View>

      {/* Actions */}
      <View style={{ gap: spacing.md, marginTop: spacing.xl }}>
        <Button
          label="Looks generieren"
          icon="color-wand"
          onPress={() => navigation.navigate("GeneratedLooks", { analysisId: analysis.id, baseStyle: analysis.styleDirection })}
        />
        <View style={{ flexDirection: "row", gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <Button label={saved ? "Gespeichert" : "Speichern"} variant="glass" icon={saved ? "checkmark" : "bookmark-outline"} onPress={save} />
          </View>
          <View style={{ flex: 1 }}>
            <Button label="Neu" variant="glass" icon="refresh" onPress={() => navigation.replace("Analysis", { preferredStyles: [analysis.styleDirection] })} />
          </View>
        </View>
        <Button label="Vergleichen" variant="ghost" icon="git-compare-outline" onPress={() => Alert.alert("Vergleichen", "Wähle eine zweite Analyse aus deiner Historie zum Vergleich.")} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: 120 },
  scoreRow: { paddingVertical: spacing.md, gap: spacing.sm },
  scoreBorder: { borderBottomWidth: 1, borderBottomColor: palette.border },
  scoreHead: { flexDirection: "row", justifyContent: "space-between" },
  palette: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  swatchWrap: { alignItems: "center", gap: 4 },
  swatch: { width: 52, height: 52, borderRadius: radius.md, borderWidth: 1, borderColor: palette.border },
  recRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm, paddingVertical: 4 },
});

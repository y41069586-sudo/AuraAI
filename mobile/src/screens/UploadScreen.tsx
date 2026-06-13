import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button, GlassCard, Header, Screen, Text } from "@/components";
import { palette, radius, spacing } from "@/theme";
import type { RootStackParamList } from "@/navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Upload">;

export function UploadScreen({ navigation }: Props) {
  const [images, setImages] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 6,
      quality: 0.8,
    });
    if (!result.canceled) {
      setImages(result.assets.map((a) => a.uri).slice(0, 6));
      setError(null);
    }
  };

  const remove = (uri: string) => setImages((prev) => prev.filter((u) => u !== uri));

  const analyze = () => {
    if (images.length === 0) {
      setError("Bitte wähle mindestens ein Foto aus.");
      return;
    }
    if (!consent) {
      setError("Bitte stimme der Bildanalyse zu (DSGVO).");
      return;
    }
    navigation.navigate("Analysis", { photoUri: images[0] });
  };

  return (
    <Screen scroll>
      <Header title="Foto hochladen" onBack={() => navigation.goBack()} />

      {images.length === 0 ? (
        <Pressable onPress={pick}>
          <GlassCard style={styles.dropzone}>
            <View style={styles.dropIcon}>
              <Ionicons name="cloud-upload-outline" size={32} color={palette.gold} />
            </View>
            <Text variant="h3" center>
              Fotos auswählen
            </Text>
            <Text variant="caption" color="secondary" center style={{ marginTop: spacing.xs }}>
              Tippe zum Auswählen · bis zu 6 Bilder · Drag & Drop unterstützt
            </Text>
          </GlassCard>
        </Pressable>
      ) : (
        <>
          <View style={styles.grid}>
            {images.map((uri) => (
              <View key={uri} style={styles.thumb}>
                <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" />
                <Pressable style={styles.removeBtn} onPress={() => remove(uri)} hitSlop={6}>
                  <Ionicons name="close" size={14} color={palette.white} />
                </Pressable>
              </View>
            ))}
            {images.length < 6 ? (
              <Pressable style={[styles.thumb, styles.addThumb]} onPress={pick}>
                <Ionicons name="add" size={28} color={palette.textSecondary} />
              </Pressable>
            ) : null}
          </View>
          <Text variant="caption" color="secondary" style={{ marginTop: spacing.sm }}>
            {images.length} {images.length === 1 ? "Foto" : "Fotos"} · automatische Komprimierung & Zuschnitt aktiv
          </Text>
        </>
      )}

      {/* Consent */}
      <Pressable onPress={() => setConsent((c) => !c)} style={{ marginTop: spacing.xl }}>
        <GlassCard>
          <View style={styles.consentRow}>
            <View style={[styles.checkbox, consent && styles.checkboxOn]}>
              {consent ? <Ionicons name="checkmark" size={14} color="#0A0A0D" /> : null}
            </View>
            <Text variant="caption" color="secondary" style={{ flex: 1 }}>
              Ich willige ein, dass meine Bilder zur Stilanalyse verarbeitet werden. Die Verarbeitung
              erfolgt DSGVO-konform und ist jederzeit widerrufbar.
            </Text>
          </View>
        </GlassCard>
      </Pressable>

      {error ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle" size={16} color={palette.error} />
          <Text variant="caption" color="error">
            {error}
          </Text>
        </View>
      ) : null}

      <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
        <Button label="Analysieren" icon="sparkles" onPress={analyze} />
        <Button label="Neu aufnehmen" variant="glass" icon="camera-outline" onPress={() => navigation.replace("Camera")} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  dropzone: {
    alignItems: "center",
    paddingVertical: spacing.xxxl,
    borderStyle: "dashed",
    borderColor: palette.borderStrong,
  },
  dropIcon: {
    width: 72,
    height: 72,
    borderRadius: radius.lg,
    backgroundColor: palette.goldSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  thumb: {
    width: "31%",
    aspectRatio: 0.75,
    borderRadius: radius.md,
    overflow: "hidden",
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
  addThumb: { alignItems: "center", justifyContent: "center", borderStyle: "dashed" },
  removeBtn: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  consentRow: { flexDirection: "row", gap: spacing.md, alignItems: "flex-start" },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: palette.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxOn: { backgroundColor: palette.gold, borderColor: palette.gold },
  errorRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: spacing.md },
});

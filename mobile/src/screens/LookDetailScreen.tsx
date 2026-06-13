import React, { useState } from "react";
import { Share, StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Badge, Button, Header, Text } from "@/components";
import { api } from "@/services/api";
import { palette, spacing } from "@/theme";
import type { RootStackParamList } from "@/navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "LookDetail">;

export function LookDetailScreen({ navigation, route }: Props) {
  const { look } = route.params;
  const insets = useSafeAreaInsets();
  const [saved, setSaved] = useState(false);

  const save = async () => {
    await api.saveLook({ imageId: look.id, title: `${look.style} Look`, folder: "Generierte Looks", tags: [look.style] });
    setSaved(true);
  };

  const share = () =>
    Share.share({ message: `Schau dir diesen ${look.style} Look an, erstellt mit AURA AI ✨`, url: look.url }).catch(() => undefined);

  return (
    <View style={styles.root}>
      <Image source={{ uri: look.url }} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
      <LinearGradient colors={["rgba(10,10,13,0.7)", "transparent", "rgba(10,10,13,0.95)"]} style={StyleSheet.absoluteFill} />

      <View style={{ paddingTop: insets.top + spacing.sm, paddingHorizontal: spacing.xl }}>
        <Header onBack={() => navigation.goBack()} />
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.xl }]}>
        <Badge label={look.style} icon="sparkles" />
        <Text variant="title" style={{ marginTop: spacing.md }}>
          {look.style} Look
        </Text>
        <Text variant="caption" color="secondary" style={{ marginTop: 4 }}>
          KI-generiert · Identität erhalten · Magazin-Qualität
        </Text>

        {look.palette.length > 0 ? (
          <View style={styles.palette}>
            {look.palette.map((c) => (
              <View key={c} style={[styles.swatch, { backgroundColor: c }]} />
            ))}
          </View>
        ) : null}

        <View style={{ gap: spacing.md, marginTop: spacing.xl }}>
          <Button label="Diesen Look anprobieren" icon="color-wand" onPress={() => navigation.navigate("VirtualTryOn")} />
          <View style={{ flexDirection: "row", gap: spacing.md }}>
            <View style={{ flex: 1 }}>
              <Button label={saved ? "Gespeichert" : "Speichern"} variant="glass" icon={saved ? "checkmark" : "bookmark-outline"} onPress={save} />
            </View>
            <View style={{ flex: 1 }}>
              <Button label="Teilen" variant="glass" icon="share-social-outline" onPress={share} />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.background },
  footer: { position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: spacing.xl },
  palette: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.lg },
  swatch: { width: 36, height: 36, borderRadius: 10, borderWidth: 1, borderColor: palette.border },
});

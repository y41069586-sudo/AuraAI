import React, { useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { CameraView, useCameraPermissions, type CameraType, type FlashMode } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Badge, Button, EmptyState, Text } from "@/components";
import { palette, radius, spacing } from "@/theme";
import type { RootStackParamList } from "@/navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Camera">;

const HINTS = [
  { icon: "sunny-outline" as const, label: "Gute Beleuchtung", tone: "success" as const },
  { icon: "body-outline" as const, label: "Ganzkörper sichtbar", tone: "success" as const },
  { icon: "scan-outline" as const, label: "Person erkannt", tone: "gold" as const },
];

export function CameraScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>("back");
  const [flash, setFlash] = useState<FlashMode>("off");
  const [grid, setGrid] = useState(true);
  const [capturing, setCapturing] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  const capture = async () => {
    setCapturing(true);
    try {
      const photo = await cameraRef.current?.takePictureAsync({ quality: 0.85 });
      navigation.navigate("Analysis", { photoUri: photo?.uri });
    } catch {
      navigation.navigate("Analysis", {});
    } finally {
      setCapturing(false);
    }
  };

  if (!permission) {
    return <View style={styles.root} />;
  }

  if (!permission.granted) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <Header insets={insets} onBack={() => navigation.goBack()} />
        <EmptyState
          icon="camera-outline"
          title="Kamerazugriff benötigt"
          description="Erlaube den Kamerazugriff, um dein Outfit live zu scannen."
          actionLabel="Zugriff erlauben"
          onAction={requestPermission}
        />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing={facing} flash={flash} />

      {/* Grid overlay */}
      {grid ? (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <View style={[styles.gridLine, { left: "33.3%" }]} />
          <View style={[styles.gridLine, { left: "66.6%" }]} />
          <View style={[styles.gridLineH, { top: "33.3%" }]} />
          <View style={[styles.gridLineH, { top: "66.6%" }]} />
        </View>
      ) : null}

      {/* Pose frame */}
      <View style={styles.poseFrame} pointerEvents="none" />

      {/* Top controls */}
      <LinearGradient colors={["rgba(0,0,0,0.6)", "transparent"]} style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}>
        <CircleBtn icon="chevron-back" onPress={() => navigation.goBack()} />
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          <CircleBtn icon={grid ? "grid" : "grid-outline"} onPress={() => setGrid((g) => !g)} />
          <CircleBtn
            icon={flash === "off" ? "flash-off" : "flash"}
            onPress={() => setFlash((f) => (f === "off" ? "on" : "off"))}
          />
        </View>
      </LinearGradient>

      {/* Live hints */}
      <View style={[styles.hints, { top: insets.top + 64 }]} pointerEvents="none">
        {HINTS.map((hint) => (
          <Badge key={hint.label} label={hint.label} icon={hint.icon} tone={hint.tone} />
        ))}
      </View>

      {/* Bottom controls */}
      <LinearGradient colors={["transparent", "rgba(0,0,0,0.75)"]} style={[styles.bottomBar, { paddingBottom: insets.bottom + spacing.xl }]}>
        <Text variant="caption" color="secondary" center style={{ marginBottom: spacing.lg }}>
          Halte die ganze Person im Rahmen
        </Text>
        <View style={styles.shutterRow}>
          <Pressable style={styles.sideBtn} onPress={() => navigation.navigate("Upload")}>
            <Ionicons name="images-outline" size={22} color={palette.white} />
          </Pressable>
          <Pressable onPress={capture} disabled={capturing} style={styles.shutterOuter}>
            <View style={[styles.shutterInner, capturing && { backgroundColor: palette.gold }]} />
          </Pressable>
          <Pressable style={styles.sideBtn} onPress={() => setFacing((f) => (f === "back" ? "front" : "back"))}>
            <Ionicons name="camera-reverse-outline" size={22} color={palette.white} />
          </Pressable>
        </View>
      </LinearGradient>
    </View>
  );
}

function Header({ insets, onBack }: { insets: { top: number }; onBack: () => void }) {
  return (
    <View style={{ paddingTop: insets.top, paddingHorizontal: spacing.xl }}>
      <Button label="Zurück" variant="ghost" fullWidth={false} onPress={onBack} icon="chevron-back" />
    </View>
  );
}

function CircleBtn({ icon, onPress }: { icon: keyof typeof Ionicons.glyphMap; onPress: () => void }) {
  return (
    <Pressable style={styles.circleBtn} onPress={onPress} hitSlop={6}>
      <Ionicons name={icon} size={20} color={palette.white} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
  topBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
  },
  circleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  hints: { position: "absolute", left: spacing.xl, gap: spacing.sm },
  gridLine: { position: "absolute", top: 0, bottom: 0, width: 1, backgroundColor: "rgba(255,255,255,0.18)" },
  gridLineH: { position: "absolute", left: 0, right: 0, height: 1, backgroundColor: "rgba(255,255,255,0.18)" },
  poseFrame: {
    position: "absolute",
    top: "20%",
    bottom: "18%",
    left: "18%",
    right: "18%",
    borderWidth: 1.5,
    borderColor: "rgba(212,175,55,0.6)",
    borderRadius: radius.xl,
    borderStyle: "dashed",
  },
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, paddingTop: spacing.xxl, paddingHorizontal: spacing.xl },
  shutterRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sideBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  shutterOuter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 4,
    borderColor: palette.white,
    alignItems: "center",
    justifyContent: "center",
  },
  shutterInner: { width: 60, height: 60, borderRadius: 30, backgroundColor: palette.white },
});

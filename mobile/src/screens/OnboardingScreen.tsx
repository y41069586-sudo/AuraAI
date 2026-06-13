import React, { useRef, useState } from "react";
import { Dimensions, FlatList, StyleSheet, View, type ViewToken } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button, Text } from "@/components";
import { ONBOARDING_SLIDES } from "@/data/constants";
import { palette, radius, spacing } from "@/theme";
import type { RootStackParamList } from "@/navigation/types";

const { width } = Dimensions.get("window");

type Props = NativeStackScreenProps<RootStackParamList, "Onboarding">;

export function OnboardingScreen({ navigation }: Props) {
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList>(null);

  const onViewable = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems[0]?.index != null) setIndex(viewableItems[0].index);
  }).current;

  const isLast = index === ONBOARDING_SLIDES.length - 1;

  const next = () => {
    if (isLast) {
      navigation.navigate("Permissions");
    } else {
      listRef.current?.scrollToIndex({ index: index + 1 });
    }
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={["#16131C", palette.background]} style={StyleSheet.absoluteFill} />
      <FlatList
        ref={listRef}
        data={ONBOARDING_SLIDES}
        keyExtractor={(item) => item.title}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={styles.iconCircle}>
              <LinearGradient colors={["rgba(212,175,55,0.25)", "rgba(212,175,55,0.03)"]} style={StyleSheet.absoluteFill} />
              <Ionicons name={item.icon} size={64} color={palette.gold} />
            </View>
            <Text variant="title" center style={{ marginTop: spacing.xxl }}>
              {item.title}
            </Text>
            <Text variant="body" color="secondary" center style={{ marginTop: spacing.md, paddingHorizontal: spacing.lg }}>
              {item.description}
            </Text>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {ONBOARDING_SLIDES.map((_, i) => (
            <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
        <Button label={isLast ? "Loslegen" : "Weiter"} onPress={next} icon={isLast ? "arrow-forward" : undefined} />
        {!isLast ? (
          <Button label="Überspringen" variant="ghost" onPress={() => navigation.navigate("Permissions")} />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.background },
  slide: { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 80 },
  iconCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: palette.border,
  },
  footer: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl, gap: spacing.md },
  dots: { flexDirection: "row", justifyContent: "center", gap: 6, marginBottom: spacing.lg },
  dot: { width: 7, height: 7, borderRadius: radius.pill, backgroundColor: palette.border },
  dotActive: { width: 22, backgroundColor: palette.gold },
});

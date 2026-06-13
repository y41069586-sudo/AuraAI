import React, { useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Badge, Chip, Skeleton, Text } from "@/components";
import { useAsync } from "@/hooks/useAsync";
import { api } from "@/services/api";
import type { FeedItem } from "@/services/types";
import { palette, radius, spacing } from "@/theme";

const FILTERS = ["Alle", "Tägliche Trends", "Beliebte Styles"];

export function StyleFeedScreen() {
  const insets = useSafeAreaInsets();
  const feed = useAsync(() => api.getFeed(), []);
  const [filter, setFilter] = useState("Alle");

  const data = (feed.data ?? []).filter((i) => filter === "Alle" || i.subtitle === filter);

  return (
    <View style={{ flex: 1, backgroundColor: palette.background, paddingTop: insets.top + spacing.sm }}>
      <LinearGradient colors={["rgba(212,175,55,0.1)", "transparent"]} style={styles.glow} />
      <View style={styles.header}>
        <Text variant="title">Style Feed</Text>
        <Text variant="caption" color="secondary">
          Inspiration, Trends & neue Looks
        </Text>
      </View>

      <View style={styles.filters}>
        {FILTERS.map((f) => (
          <Chip key={f} label={f} active={filter === f} onPress={() => setFilter(f)} />
        ))}
      </View>

      {feed.loading ? (
        <View style={styles.grid}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} width="48%" height={240} rounded={radius.lg} />
          ))}
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={{ gap: spacing.md, paddingHorizontal: spacing.xl }}
          contentContainerStyle={{ gap: spacing.md, paddingBottom: 140 }}
          refreshControl={<RefreshControl refreshing={feed.loading} onRefresh={feed.reload} tintColor={palette.gold} />}
          renderItem={({ item }: { item: FeedItem }) => <FeedCard item={item} />}
        />
      )}
    </View>
  );
}

function FeedCard({ item }: { item: FeedItem }) {
  const [liked, setLiked] = useState(false);
  return (
    <View style={styles.card}>
      <Image source={{ uri: item.image }} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
      <LinearGradient colors={["transparent", "rgba(10,10,13,0.9)"]} style={StyleSheet.absoluteFill} />
      <View style={styles.cardTop}>
        <Badge label={item.subtitle} tone="neutral" />
        <Pressable onPress={() => setLiked((l) => !l)} hitSlop={8} style={styles.likeBtn}>
          <Ionicons name={liked ? "heart" : "heart-outline"} size={16} color={liked ? palette.error : palette.white} />
        </Pressable>
      </View>
      <View style={styles.cardInfo}>
        <Text variant="bodyStrong">{item.style}</Text>
        <Text variant="micro" color="secondary">
          {(item.likes + (liked ? 1 : 0)).toLocaleString("de-DE")} LIKES
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  glow: { position: "absolute", top: 0, left: 0, right: 0, height: 200 },
  header: { paddingHorizontal: spacing.xl, marginBottom: spacing.lg },
  filters: { flexDirection: "row", gap: spacing.sm, paddingHorizontal: spacing.xl, marginBottom: spacing.lg },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md, paddingHorizontal: spacing.xl, justifyContent: "space-between" },
  card: {
    flex: 1,
    height: 240,
    borderRadius: radius.lg,
    overflow: "hidden",
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
  cardTop: {
    position: "absolute",
    top: spacing.md,
    left: spacing.md,
    right: spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  likeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  cardInfo: { position: "absolute", bottom: spacing.md, left: spacing.md, right: spacing.md },
});

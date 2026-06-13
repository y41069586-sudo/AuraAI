import React, { useState } from "react";
import { FlatList, Pressable, StyleSheet, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Chip, EmptyState, GlassCard, Skeleton, Text } from "@/components";
import { useAsync } from "@/hooks/useAsync";
import { api } from "@/services/api";
import type { SavedLook } from "@/services/types";
import { palette, radius, spacing } from "@/theme";

export function SavedLooksScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [folder, setFolder] = useState<string>("Alle");
  const saved = useAsync(() => api.listSaved(), []);

  const folders = ["Alle", ...(saved.data?.folders ?? [])];
  const looks = (saved.data?.looks ?? []).filter((l) => {
    const matchFolder = folder === "Alle" || l.folder === folder;
    const matchQuery =
      !query ||
      l.title.toLowerCase().includes(query.toLowerCase()) ||
      l.tags.join(" ").toLowerCase().includes(query.toLowerCase());
    return matchFolder && matchQuery;
  });

  const remove = async (id: string) => {
    await api.deleteSaved(id);
    saved.reload();
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.background, paddingTop: insets.top + spacing.sm }}>
      <View style={styles.header}>
        <Text variant="title">Gespeicherte Looks</Text>
        <Text variant="caption" color="secondary">
          Deine Favoriten, Ordner & Inspirationen
        </Text>
      </View>

      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={palette.textSecondary} />
        <TextInput
          placeholder="Looks durchsuchen"
          placeholderTextColor={palette.textTertiary}
          value={query}
          onChangeText={setQuery}
          style={styles.search}
        />
      </View>

      <View style={styles.filters}>
        <FlatList
          horizontal
          data={folders}
          keyExtractor={(f) => f}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: spacing.sm, paddingHorizontal: spacing.xl }}
          renderItem={({ item }) => <Chip label={item} active={folder === item} onPress={() => setFolder(item)} />}
        />
      </View>

      {saved.loading ? (
        <View style={{ paddingHorizontal: spacing.xl, gap: spacing.md }}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height={72} rounded={radius.lg} />
          ))}
        </View>
      ) : looks.length === 0 ? (
        <EmptyState
          icon="bookmark-outline"
          title="Noch nichts gespeichert"
          description="Speichere Analysen und generierte Looks, um sie hier wiederzufinden."
        />
      ) : (
        <FlatList
          data={looks}
          keyExtractor={(l) => l.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: 140, gap: spacing.md }}
          renderItem={({ item }: { item: SavedLook }) => (
            <GlassCard>
              <View style={styles.row}>
                <View style={styles.icon}>
                  <Ionicons name="shirt-outline" size={20} color={palette.gold} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="bodyStrong" numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text variant="caption" color="secondary">
                    {item.folder} · {new Date(item.createdAt).toLocaleDateString("de-DE")}
                  </Text>
                  {item.tags.length > 0 ? (
                    <View style={styles.tags}>
                      {item.tags.map((t) => (
                        <Text key={t} variant="micro" color="gold">
                          #{t}
                        </Text>
                      ))}
                    </View>
                  ) : null}
                </View>
                <Pressable onPress={() => remove(item.id)} hitSlop={8}>
                  <Ionicons name="trash-outline" size={18} color={palette.textTertiary} />
                </Pressable>
              </View>
            </GlassCard>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: spacing.xl, marginBottom: spacing.lg },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginHorizontal: spacing.xl,
    paddingHorizontal: spacing.lg,
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: palette.glass,
    borderWidth: 1,
    borderColor: palette.border,
  },
  search: { flex: 1, color: palette.textPrimary, fontSize: 15 },
  filters: { marginVertical: spacing.lg },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: palette.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  tags: { flexDirection: "row", gap: spacing.sm, marginTop: 4 },
});

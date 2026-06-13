import React from "react";
import { View } from "react-native";
import { spacing } from "@/theme";
import { EmptyState } from "./EmptyState";

interface StateViewProps<T> {
  loading: boolean;
  error: string | null;
  data: T | null | undefined;
  isEmpty?: (data: T) => boolean;
  loadingView: React.ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: { label: string; onPress: () => void };
  onRetry?: () => void;
  children: (data: T) => React.ReactNode;
}

export function StateView<T>({
  loading,
  error,
  data,
  isEmpty,
  loadingView,
  emptyTitle = "Noch nichts hier",
  emptyDescription,
  emptyAction,
  onRetry,
  children,
}: StateViewProps<T>) {
  if (loading && (data === null || data === undefined)) {
    return <View style={{ paddingTop: spacing.lg }}>{loadingView}</View>;
  }
  if (error) {
    return (
      <EmptyState
        icon="cloud-offline-outline"
        title="Etwas ist schiefgelaufen"
        description={error}
        actionLabel={onRetry ? "Erneut versuchen" : undefined}
        onAction={onRetry}
      />
    );
  }
  if (data === null || data === undefined || (isEmpty && isEmpty(data))) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={emptyAction?.label}
        onAction={emptyAction?.onPress}
      />
    );
  }
  return <>{children(data)}</>;
}

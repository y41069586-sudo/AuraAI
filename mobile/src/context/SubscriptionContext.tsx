import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/services/api";
import type { Entitlement, Subscription } from "@/services/types";
import { useAuth } from "./AuthContext";

interface SubscriptionContextValue {
  subscription: Subscription | null;
  entitlement: Entitlement | null;
  loading: boolean;
  refresh: () => Promise<void>;
  subscribe: (plan: "monthly" | "yearly" | "lifetime") => Promise<void>;
  cancel: () => Promise<void>;
  restore: () => Promise<void>;
}

const SubscriptionContext = createContext<SubscriptionContextValue | undefined>(undefined);

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [entitlement, setEntitlement] = useState<Entitlement | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setSubscription(null);
      setEntitlement(null);
      return;
    }
    setLoading(true);
    try {
      const res = await api.getSubscription();
      setSubscription(res.subscription);
      setEntitlement(res.entitlement);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const subscribe = useCallback(
    async (plan: "monthly" | "yearly" | "lifetime") => {
      const res = await api.subscribe(plan);
      setSubscription(res.subscription);
      setEntitlement(res.entitlement);
    },
    [],
  );

  const cancel = useCallback(async () => {
    await api.cancel();
    await refresh();
  }, [refresh]);

  const restore = useCallback(async () => {
    await api.restore();
    await refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({ subscription, entitlement, loading, refresh, subscribe, cancel, restore }),
    [subscription, entitlement, loading, refresh, subscribe, cancel, restore],
  );

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
}

export function useSubscription() {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) throw new Error("useSubscription must be used within SubscriptionProvider");
  return ctx;
}

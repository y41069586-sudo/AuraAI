import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "@/services/api";
import type { AuthUser } from "@/services/types";

const ONBOARDED_KEY = "aura.onboarded";

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  onboarded: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName?: string) => Promise<void>;
  oauth: (provider: "google" | "apple") => Promise<void>;
  continueAsGuest: () => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [onboarded, setOnboarded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [hydrated, flag] = await Promise.all([
          api.hydrate(),
          AsyncStorage.getItem(ONBOARDED_KEY),
        ]);
        setUser(hydrated);
        setOnboarded(flag === "true");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.login(email, password);
    setUser(res.user);
  }, []);

  const register = useCallback(async (email: string, password: string, displayName?: string) => {
    const res = await api.register(email, password, displayName);
    setUser(res.user);
  }, []);

  const oauth = useCallback(async (provider: "google" | "apple") => {
    const email = `${provider}.user.${Math.random().toString(36).slice(2, 6)}@example.com`;
    const res = await api.oauth(provider, email);
    setUser(res.user);
  }, []);

  const continueAsGuest = useCallback(async () => {
    const res = await api.guest();
    setUser(res.user);
  }, []);

  const logout = useCallback(async () => {
    await api.logout();
    setUser(null);
  }, []);

  const deleteAccount = useCallback(async () => {
    await api.deleteAccount();
    setUser(null);
  }, []);

  const completeOnboarding = useCallback(async () => {
    await AsyncStorage.setItem(ONBOARDED_KEY, "true");
    setOnboarded(true);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      onboarded,
      login,
      register,
      oauth,
      continueAsGuest,
      logout,
      deleteAccount,
      completeOnboarding,
    }),
    [user, loading, onboarded, login, register, oauth, continueAsGuest, logout, deleteAccount, completeOnboarding],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

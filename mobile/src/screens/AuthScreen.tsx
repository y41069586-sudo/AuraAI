import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button, GlassCard, LogoMark, Screen, Text } from "@/components";
import { useAuth } from "@/context/AuthContext";
import { palette, radius, spacing } from "@/theme";

type Mode = "login" | "register";

export function AuthScreen() {
  const { login, register, oauth, continueAsGuest } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validate = () => {
    if (mode === "register" && name.trim().length < 2) return "Bitte gib deinen Namen ein.";
    if (!/^[^@]+@[^@]+\.[^@]+$/.test(email)) return "Bitte gib eine gültige E-Mail ein.";
    if (password.length < 8) return "Das Passwort muss mindestens 8 Zeichen haben.";
    return null;
  };

  const submit = async () => {
    const v = validate();
    if (v) {
      setError(v);
      return;
    }
    setError(null);
    setLoading("submit");
    try {
      if (mode === "login") await login(email.trim(), password);
      else await register(email.trim(), password, name.trim());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Anmeldung fehlgeschlagen");
    } finally {
      setLoading(null);
    }
  };

  const social = async (provider: "google" | "apple") => {
    setLoading(provider);
    setError(null);
    try {
      await oauth(provider);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Anmeldung fehlgeschlagen");
    } finally {
      setLoading(null);
    }
  };

  const guest = async () => {
    setLoading("guest");
    try {
      await continueAsGuest();
    } finally {
      setLoading(null);
    }
  };

  return (
    <Screen scroll>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.header}>
          <LogoMark size={64} />
          <Text variant="title" center style={{ marginTop: spacing.lg }}>
            {mode === "login" ? "Willkommen zurück" : "Konto erstellen"}
          </Text>
          <Text variant="body" color="secondary" center style={{ marginTop: spacing.xs }}>
            {mode === "login" ? "Melde dich an, um fortzufahren" : "Starte deine Style-Journey"}
          </Text>
        </View>

        <View style={styles.tabs}>
          {(["login", "register"] as Mode[]).map((m) => (
            <Pressable
              key={m}
              onPress={() => {
                setMode(m);
                setError(null);
              }}
              style={[styles.tab, mode === m && styles.tabActive]}
            >
              <Text variant="bodyStrong" color={mode === m ? "gold" : "secondary"}>
                {m === "login" ? "Login" : "Registrieren"}
              </Text>
            </Pressable>
          ))}
        </View>

        <GlassCard style={{ marginTop: spacing.lg }}>
          {mode === "register" ? (
            <Field icon="person-outline" placeholder="Name" value={name} onChangeText={setName} />
          ) : null}
          <Field
            icon="mail-outline"
            placeholder="E-Mail"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Field
            icon="lock-closed-outline"
            placeholder="Passwort"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            rightIcon={showPassword ? "eye-off-outline" : "eye-outline"}
            onRightPress={() => setShowPassword((s) => !s)}
            last
          />

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color={palette.error} />
              <Text variant="caption" color="error" style={{ flex: 1 }}>
                {error}
              </Text>
            </View>
          ) : null}

          {mode === "login" ? (
            <Pressable style={{ alignSelf: "flex-end", marginTop: spacing.sm }} hitSlop={8}>
              <Text variant="caption" color="gold">
                Passwort vergessen?
              </Text>
            </Pressable>
          ) : null}

          <View style={{ marginTop: spacing.lg }}>
            <Button
              label={mode === "login" ? "Anmelden" : "Registrieren"}
              onPress={submit}
              loading={loading === "submit"}
            />
          </View>
        </GlassCard>

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text variant="caption" color="tertiary">
            oder
          </Text>
          <View style={styles.line} />
        </View>

        <View style={{ gap: spacing.md }}>
          <Button label="Mit Google fortfahren" variant="glass" icon="logo-google" onPress={() => social("google")} loading={loading === "google"} />
          <Button label="Mit Apple fortfahren" variant="glass" icon="logo-apple" onPress={() => social("apple")} loading={loading === "apple"} />
          <Button label="Als Gast fortfahren" variant="ghost" onPress={guest} loading={loading === "guest"} />
        </View>

        <Text variant="micro" color="tertiary" center style={{ marginTop: spacing.xl, paddingHorizontal: spacing.lg }}>
          Mit der Anmeldung akzeptierst du unsere AGB und Datenschutzrichtlinie.
        </Text>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Field({
  icon,
  rightIcon,
  onRightPress,
  last,
  ...props
}: {
  icon: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightPress?: () => void;
  last?: boolean;
} & React.ComponentProps<typeof TextInput>) {
  return (
    <View style={[styles.field, !last && styles.fieldBorder]}>
      <Ionicons name={icon} size={18} color={palette.textSecondary} />
      <TextInput
        {...props}
        placeholderTextColor={palette.textTertiary}
        style={styles.input}
      />
      {rightIcon ? (
        <Pressable onPress={onRightPress} hitSlop={8}>
          <Ionicons name={rightIcon} size={18} color={palette.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: "center", marginTop: spacing.xl, marginBottom: spacing.xl },
  tabs: { flexDirection: "row", backgroundColor: palette.glass, borderRadius: radius.pill, padding: 4, borderWidth: 1, borderColor: palette.border },
  tab: { flex: 1, paddingVertical: spacing.md, alignItems: "center", borderRadius: radius.pill },
  tabActive: { backgroundColor: palette.goldSoft },
  field: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.md },
  fieldBorder: { borderBottomWidth: 1, borderBottomColor: palette.border },
  input: { flex: 1, color: palette.textPrimary, fontSize: 15, paddingVertical: 2 },
  errorBox: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: spacing.md },
  divider: { flexDirection: "row", alignItems: "center", gap: spacing.md, marginVertical: spacing.xl },
  line: { flex: 1, height: 1, backgroundColor: palette.border },
});

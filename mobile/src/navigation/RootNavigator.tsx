import React from "react";
import { DarkTheme, NavigationContainer, type Theme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  AdminScreen,
  AnalysisScreen,
  AuthScreen,
  CameraScreen,
  EditProfileScreen,
  GeneratedLooksScreen,
  LegalScreen,
  LookDetailScreen,
  NotificationsScreen,
  OnboardingScreen,
  PermissionsScreen,
  ResultsScreen,
  SettingsScreen,
  SplashScreen,
  SubscriptionScreen,
  SupportScreen,
  UploadScreen,
  VirtualTryOnScreen,
} from "@/screens";
import { TabNavigator } from "./TabNavigator";
import { useAuth } from "@/context/AuthContext";
import { palette } from "@/theme";
import type { RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: palette.background,
    card: palette.surface,
    text: palette.textPrimary,
    primary: palette.gold,
    border: palette.border,
  },
};

export function RootNavigator() {
  const { user, onboarded, loading } = useAuth();

  if (loading) return <SplashScreen />;

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
          contentStyle: { backgroundColor: palette.background },
        }}
      >
        {!onboarded ? (
          <Stack.Group>
            <Stack.Screen name="Onboarding" component={OnboardingScreen} />
            <Stack.Screen name="Permissions" component={PermissionsScreen} />
            <Stack.Screen name="Auth" component={AuthScreen} />
          </Stack.Group>
        ) : !user ? (
          <Stack.Screen name="Auth" component={AuthScreen} />
        ) : (
          <Stack.Group>
            <Stack.Screen name="Main" component={TabNavigator} />
            <Stack.Screen name="Camera" component={CameraScreen} options={{ animation: "slide_from_bottom" }} />
            <Stack.Screen name="Upload" component={UploadScreen} />
            <Stack.Screen name="Analysis" component={AnalysisScreen} options={{ gestureEnabled: false }} />
            <Stack.Screen name="Results" component={ResultsScreen} />
            <Stack.Screen name="GeneratedLooks" component={GeneratedLooksScreen} />
            <Stack.Screen name="LookDetail" component={LookDetailScreen} options={{ animation: "fade" }} />
            <Stack.Screen name="VirtualTryOn" component={VirtualTryOnScreen} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
            <Stack.Screen name="Subscription" component={SubscriptionScreen} options={{ animation: "slide_from_bottom" }} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="EditProfile" component={EditProfileScreen} />
            <Stack.Screen name="Support" component={SupportScreen} />
            <Stack.Screen name="Legal" component={LegalScreen} />
            <Stack.Screen name="Admin" component={AdminScreen} />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

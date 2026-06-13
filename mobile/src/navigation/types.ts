import type { NavigatorScreenParams } from "@react-navigation/native";
import type { Analysis, GeneratedLook } from "@/services/types";

export type TabParamList = {
  Home: undefined;
  StyleFeed: undefined;
  SavedLooks: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Permissions: undefined;
  Auth: undefined;
  Main: NavigatorScreenParams<TabParamList>;
  Camera: undefined;
  Upload: undefined;
  Analysis: { photoUri?: string; preferredStyles?: string[] } | undefined;
  Results: { analysis: Analysis };
  GeneratedLooks: { analysisId?: string; baseStyle?: string } | undefined;
  VirtualTryOn: undefined;
  Notifications: undefined;
  Subscription: undefined;
  Settings: undefined;
  EditProfile: undefined;
  Support: undefined;
  Legal: undefined;
  Admin: undefined;
  LookDetail: { look: GeneratedLook };
};

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

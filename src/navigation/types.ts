import { NavigatorScreenParams } from "@react-navigation/native";
import { TravelMode } from "@/types";

export type AuthStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
  Otp: { contact: string };
  ForgotPassword: undefined;
};

export type MainTabsParamList = {
  Carte: undefined;
  Liste: undefined;
  Rewards: undefined;
  Profile: undefined;
};

export type AppStackParamList = {
  Main: NavigatorScreenParams<MainTabsParamList>;
  PlaceDetail: { placeId: string };
  NavigationMode: { placeId: string; mode: TravelMode };
  SearchAddress: undefined;
  GroupSession: undefined;
  LocationChoice: undefined;
  Premium: undefined;
  PremiumPayment: { plan?: "annual" | "monthly" } | undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  App: NavigatorScreenParams<AppStackParamList>;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

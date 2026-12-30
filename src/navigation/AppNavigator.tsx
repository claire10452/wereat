import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { AppStackParamList } from "./types";
import { MainTabs } from "./MainTabs";
import { PlaceDetailScreen } from "@/features/place/PlaceDetailScreen";
import { NavigationModeScreen } from "@/features/navigation/NavigationModeScreen";
import { SearchAddressScreen } from "@/features/onboarding/SearchAddressScreen";
import { GroupSessionScreen } from "@/features/group/GroupSessionScreen";
import { LocationChoiceScreen } from "@/features/onboarding/LocationChoiceScreen";
import { PremiumScreen } from "@/features/premium/PremiumScreen";
import { PremiumPaymentScreen } from "@/features/premium/PremiumPaymentScreen";

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen
        name="PlaceDetail"
        component={PlaceDetailScreen}
        options={{ headerShown: false, presentation: "card" }}
      />
      <Stack.Screen
        name="NavigationMode"
        component={NavigationModeScreen}
        options={{ headerShown: false, presentation: "fullScreenModal" }}
      />
      <Stack.Screen
        name="SearchAddress"
        component={SearchAddressScreen}
        options={{ presentation: "modal", headerShown: false }}
      />
      <Stack.Screen
        name="GroupSession"
        component={GroupSessionScreen}
        options={{ presentation: "modal", headerShown: false }}
      />
      <Stack.Screen
        name="LocationChoice"
        component={LocationChoiceScreen}
        options={{ presentation: "modal", headerShown: false, gestureEnabled: false }}
      />
      <Stack.Screen name="Premium" component={PremiumScreen} options={{ headerShown: false, presentation: "card" }} />
      <Stack.Screen
        name="PremiumPayment"
        component={PremiumPaymentScreen}
        options={{ presentation: "modal", headerShown: false }}
      />
    </Stack.Navigator>
  );
}

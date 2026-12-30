import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Text, View } from "react-native";
import { MainTabsParamList } from "./types";
import { MapScreen } from "@/features/map/MapScreen";
import { ListScreen } from "@/features/list/ListScreen";
import { RewardsScreen } from "@/features/rewards/RewardsScreen";
import { ProfileScreen } from "@/features/profile/ProfileScreen";
import { palette, radius, typography, useAppColors } from "@/theme";
import { useAppStore } from "@/store/appStore";

const Tabs = createBottomTabNavigator<MainTabsParamList>();

const TABS: { name: keyof MainTabsParamList; label: string; icon: string }[] = [
  { name: "Carte", label: "Carte", icon: "🗺️" },
  { name: "Liste", label: "Liste", icon: "📋" },
  { name: "Rewards", label: "Récompenses", icon: "🎁" },
  { name: "Profile", label: "Profil", icon: "👤" }
];

export function MainTabs() {
  const mode = useAppStore((s) => s.themeMode);
  const colors = useAppColors(mode);
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: palette.red,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
          height: 68,
          paddingTop: 6,
          paddingBottom: 10
        },
        tabBarLabel: ({ color }) => (
          <Text style={[typography.small, { color }]}>{route.name === "Rewards" ? "Récompenses" : TABS.find(t => t.name === route.name)?.label}</Text>
        ),
        tabBarIcon: ({ color }) => {
          const t = TABS.find((x) => x.name === route.name);
          return (
            <View style={{ alignItems: "center" }}>
              <Text style={{ fontSize: 21, opacity: color === palette.red ? 1 : 0.75 }}>{t?.icon}</Text>
            </View>
          );
        }
      })}
    >
      <Tabs.Screen name="Carte" component={MapScreen} />
      <Tabs.Screen name="Liste" component={ListScreen} />
      <Tabs.Screen name="Rewards" component={RewardsScreen} />
      <Tabs.Screen name="Profile" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

export const tabRadius = radius;

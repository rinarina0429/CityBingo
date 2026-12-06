import { Tabs } from "expo-router/js-tabs";
import { TravelTabBar } from "../../components/TravelTabBar";
import { colors } from "../../theme";

export const unstable_settings = { anchor: "(explore)" };

export default function TabsLayout() {
  return (
    <Tabs
      backBehavior="none"
      screenOptions={{
        headerShown: false,
        animation: "none",
        sceneStyle: { backgroundColor: colors.canvas },
      }}
      tabBar={(props) => <TravelTabBar {...props} />}
    >
      <Tabs.Screen name="(explore)" options={{ title: "도시 탐색" }} />
      <Tabs.Screen name="passport" options={{ title: "여행 여권" }} />
    </Tabs>
  );
}

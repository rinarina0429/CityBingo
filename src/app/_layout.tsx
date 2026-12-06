import { useFonts } from "expo-font";
import { NotoSansKR_400Regular } from "@expo-google-fonts/noto-sans-kr/400Regular";
import { NotoSansKR_500Medium } from "@expo-google-fonts/noto-sans-kr/500Medium";
import { NotoSansKR_700Bold } from "@expo-google-fonts/noto-sans-kr/700Bold";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Button, Icon } from "../components/ui";
import { TravelProvider, useTravel } from "../context/TravelContext";
import { colors, styles as s } from "../theme";

export const unstable_settings = { anchor: "(tabs)" };

function Navigation() {
  const { ready, error, reload } = useTravel();
  const [fontsLoaded, fontError] = useFonts({
    NotoSansKR_400Regular,
    NotoSansKR_500Medium,
    NotoSansKR_700Bold,
  });
  if (!ready || (!fontsLoaded && !fontError))
    return (
      <View style={layout.splash}>
        <View style={layout.brand}>
          <Icon name="logo" />
          <Text
            style={[
              fontsLoaded ? s.heading : { fontSize: 22, fontWeight: "700" },
            ]}
          >
            City Bingo
          </Text>
          {error ? (
            <View style={{ gap: 16, padding: 24 }}>
              <Text style={[s.body, s.center]}>{error}</Text>
              <Button title="기록 다시 불러오기" onPress={reload} />
            </View>
          ) : (
            <ActivityIndicator color={colors.orange} />
          )}
        </View>
        <Text style={fontsLoaded ? s.body : undefined}>
          도시를 걷다, 빙고를 만나다.
        </Text>
      </View>
    );
  // 05강: 각 화면은 파일 하나, _layout.tsx에서 Stack을 정의합니다.
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.canvas },
      }}
    />
  );
}
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <TravelProvider>
        <StatusBar style="dark" />
        <Navigation />
      </TravelProvider>
    </SafeAreaProvider>
  );
}
const layout = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.canvas,
    padding: 48,
    alignItems: "center",
  },
  brand: { flex: 1, gap: 24, justifyContent: "center", alignItems: "center" },
});

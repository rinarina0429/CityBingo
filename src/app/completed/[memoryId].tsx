import { router, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { BingoStatistics, MemoryCard } from "../../components/TravelCards";
import { Button, Icon, Missing, Screen } from "../../components/ui";
import { useTravel } from "../../context/TravelContext";
import { colors, fonts, styles as s } from "../../theme";
export default function CompletedScreen() {
  const { memoryId } = useLocalSearchParams<{ memoryId: string }>();
  const { cities, memories } = useTravel();
  const memory = memories.find((m) => m.id === memoryId);
  const city = cities.find((c) => c.id === memory?.cityId);
  if (!memory || !city) return <Missing />;
  return (
    <Screen
      title="미션 완료"
      back
      footer={
        <Button
          title={`${city.name} 빙고로 돌아가기`}
          onPress={() =>
            router.dismissTo({
              pathname: "/cities/[cityId]",
              params: { cityId: city.id },
            })
          }
        />
      }
    >
      <View
        style={{
          alignItems: "center",
          gap: 24,
          paddingTop: 16,
          paddingBottom: 16,
        }}
      >
        <View
          style={{
            width: 72,
            height: 72,
            backgroundColor: colors.successBackground,
            borderRadius: 36,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Icon name="check" />
        </View>
        <Text
          style={{
            fontFamily: fonts.bold,
            fontSize: 28,
            lineHeight: 40,
            color: colors.text,
            textAlign: "center",
          }}
        >
          미션을 완료했어요!
        </Text>
        <Text style={[s.body, s.center]}>
          인증 사진과 함께 여행 기억이 저장되었어요.
        </Text>
      </View>
      <BingoStatistics city={city} memories={memories} success />
      <Text style={[s.title, { marginTop: 8 }]}>여행 여권에 저장한 기억</Text>
      <MemoryCard memory={memory} city={city} />
      <Text style={[s.body, s.center, { marginVertical: 8 }]}>
        첨부한 사진으로 빙고 한 칸을 채웠어요.{"\n"}다음 미션도 사진으로
        기록해보세요.
      </Text>
      <Button
        title="여행 여권 보기"
        secondary
        onPress={() => router.dismissTo("/passport")}
      />
    </Screen>
  );
}

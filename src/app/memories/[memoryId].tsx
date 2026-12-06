import { router, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { CityCard, MemoryPhoto } from "../../components/TravelCards";
import { Button, Missing, Screen } from "../../components/ui";
import { useTravel } from "../../context/TravelContext";
import { colors, styles as s } from "../../theme";
import { formatDate } from "../../utils/bingo";
export default function MemoryScreen() {
  const { memoryId } = useLocalSearchParams<{ memoryId: string }>();
  const { cities, memories } = useTravel();
  const memory = memories.find((m) => m.id === memoryId);
  const city = cities.find((c) => c.id === memory?.cityId);
  const index =
    city?.missions.findIndex((m) => m.id === memory?.missionId) ?? -1;
  const mission = city?.missions[index];
  if (!memory || !city || !mission) return <Missing />;
  return (
    <Screen
      title="여행 기억"
      back
      footer={
        <Button
          title="기록 수정하기"
          secondary
          onPress={() =>
            router.push({
              pathname: "/missions/[missionId]",
              params: { missionId: mission.id, edit: "1" },
            })
          }
        />
      }
    >
      <MemoryPhoto
        reference={memory.photo}
        style={{ height: 192, borderRadius: 16 }}
      />
      <View style={s.group}>
        <Text style={[s.caption, { color: colors.action }]}>
          {city.name} · 미션 {index + 1} 완료
        </Text>
        <Text style={s.heading}>{mission.title}</Text>
        <Text style={s.caption}>
          {formatDate(memory.completedAt)} · {mission.place}
        </Text>
      </View>
      <View
        style={[s.panel, { backgroundColor: colors.card, borderRadius: 16 }]}
      >
        <Text style={[s.label, { color: colors.secondary }]}>그날의 한 줄</Text>
        <Text style={s.title}>
          {memory.note || "남긴 한 줄 기록이 없어요."}
        </Text>
      </View>
      <CityCard city={city} memories={memories} travel />
      <Text style={s.caption}>여행 여권에 저장된 나만의 기록이에요.</Text>
    </Screen>
  );
}

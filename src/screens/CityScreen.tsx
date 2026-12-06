import { useLocalSearchParams } from "expo-router";
import { BingoGrid, BingoStatistics } from "../components/TravelCards";
import { Heading, Missing, Screen } from "../components/ui";
import { Weather } from "../components/Weather";
import { useTravel } from "../context/TravelContext";
import { cityObject } from "../utils/bingo";
export default function CityScreen() {
  const { cityId } = useLocalSearchParams<{ cityId: string }>();
  const { cities, memories } = useTravel();
  const city = cities.find((c) => c.id === cityId);
  if (!city) return <Missing />;
  return (
    <Screen title={`${city.name} 빙고`} back inTabs>
      <Heading
        title={`${cityObject(city.name)} 발견하는 9가지 방법`}
        subtitle="칸을 눌러 미션을 확인하세요."
      />
      <Weather city={city} />
      <BingoStatistics city={city} memories={memories} />
      <BingoGrid city={city} memories={memories} />
    </Screen>
  );
}

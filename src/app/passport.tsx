import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  FlatList,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { MemoryCard } from "../components/TravelCards";
import { Chip, Feedback, Heading, Screen, Statistics } from "../components/ui";
import { useTravel } from "../context/TravelContext";
import { colors, styles as s } from "../theme";
import { getTotals } from "../utils/bingo";
export default function PassportScreen() {
  const { all, city: initialCity } = useLocalSearchParams<{
    all?: string;
    city?: string;
  }>();
  const { cities, memories } = useTravel();
  const [filter, setFilter] = useState(initialCity ?? "all");
  const totals = getTotals(cities, memories);
  const filtered = memories
    .filter((m) => filter === "all" || m.cityId === filter)
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  const showAll = all === "1";
  return (
    <Screen
      title={showAll ? "전체 여행 기억" : "여행 여권"}
      back={showAll}
      tab="passport"
      scroll={false}
    >
      <FlatList
        data={showAll ? filtered : filtered.slice(0, 2)}
        keyExtractor={(m) => m.id}
        contentContainerStyle={[s.content, { gap: 12 }]}
        ListHeaderComponent={
          <View style={{ gap: 24, marginBottom: 12 }}>
            <Heading
              title="나의 여행이 차곡차곡"
              subtitle="완료한 미션과 추억을 모아보세요."
            />
            <Statistics
              items={[
                { value: totals.cities, label: "방문 도시" },
                { value: totals.missions, label: "완료 미션" },
                { value: totals.lines, label: "완성한 빙고" },
              ]}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              <Chip
                label="전체"
                selected={filter === "all"}
                onPress={() => setFilter("all")}
              />
              {cities.map((city) => (
                <Chip
                  key={city.id}
                  label={city.name === "슈투트가르트" ? "슈투트" : city.name}
                  selected={filter === city.id}
                  onPress={() => setFilter(city.id)}
                />
              ))}
            </ScrollView>
            <View style={s.spread}>
              <Text style={s.title}>
                {showAll ? "전체 여행 기억" : "최근 여행 기억"}
              </Text>
              {!showAll ? (
                <TouchableOpacity
                  accessibilityRole="button"
                  style={{ minHeight: 44, justifyContent: "center" }}
                  onPress={() =>
                    router.push({
                      pathname: "/passport",
                      params: { all: "1", city: filter },
                    })
                  }
                >
                  <Text style={[s.caption, { color: colors.action }]}>
                    전체 보기 · {filtered.length}개
                  </Text>
                </TouchableOpacity>
              ) : (
                <Text style={s.caption}>{filtered.length}개</Text>
              )}
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <MemoryCard
            memory={item}
            city={cities.find((c) => c.id === item.cityId)!}
          />
        )}
        ListEmptyComponent={
          <Feedback
            message={
              filter === "all"
                ? "아직 여행 기억이 없어요.\n첫 미션 사진으로 여권을 채워보세요."
                : "이 도시에서 남긴 기억이 아직 없어요."
            }
            action="탐험 시작하기"
            retry={() =>
              filter === "all"
                ? router.navigate("/")
                : router.push({
                    pathname: "/cities/[cityId]",
                    params: { cityId: filter },
                  })
            }
          />
        }
        ListFooterComponent={
          <Text style={[s.caption, { marginTop: 12 }]}>
            미션을 완료하면 이곳에 자동으로 쌓여요.
          </Text>
        }
      />
    </Screen>
  );
}

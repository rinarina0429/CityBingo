import { router } from "expo-router";
import { useState } from "react";
import { FlatList, Text, TextInput, View } from "react-native";
import { CityCard } from "../components/TravelCards";
import { Button, Feedback, Heading, Icon, Screen } from "../components/ui";
import { useTravel } from "../context/TravelContext";
import { colors, styles as s } from "../theme";
import { normalizeCity } from "../utils/bingo";

export default function ExploreScreen() {
  const { cities, memories } = useTravel();
  const [search, setSearch] = useState("");
  // 13강 검색 filter, 16강 FlatList의 data / renderItem / keyExtractor.
  const filtered = cities.filter((city) =>
    normalizeCity(city.name).includes(normalizeCity(search)),
  );
  return (
    <Screen title="City Bingo" tab="explore" scroll={false}>
      <FlatList
        data={filtered}
        keyExtractor={(city) => city.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[s.content, { gap: 12 }]}
        ListHeaderComponent={
          <View style={{ gap: 24, marginBottom: 12 }}>
            <Heading
              title="어느 도시를 탐험할까요?"
              subtitle="도시를 고르고 나만의 빙고를 채워보세요."
            />
            <View style={[s.input, s.row, { gap: 12 }]}>
              <Icon name="search" />
              <TextInput
                style={[
                  s.body,
                  { flex: 1, padding: 0, color: colors.text, minWidth: 0 },
                ]}
                value={search}
                onChangeText={setSearch}
                placeholder="도시 이름 검색"
                placeholderTextColor={colors.secondary}
                accessibilityLabel="도시 이름 검색"
                returnKeyType="search"
                clearButtonMode="while-editing"
              />
            </View>
          </View>
        }
        renderItem={({ item }) => <CityCard city={item} memories={memories} />}
        ListEmptyComponent={
          <Feedback
            message="찾는 도시가 없어요. 새로운 도시를 추가해 보세요."
            retry={() => setSearch("")}
            action="검색 초기화"
          />
        }
        ListFooterComponent={
          <View style={{ gap: 8, marginTop: 12 }}>
            <Button
              title="+ 새로운 도시 추가하기"
              secondary
              onPress={() => router.push("/cities/new")}
            />
            <Text style={[s.caption, s.center]}>
              원하는 도시의 나만의 빙고를 만들어보세요.
            </Text>
          </View>
        }
      />
    </Screen>
  );
}

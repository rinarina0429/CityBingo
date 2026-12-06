import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Button, Chip, Feedback, Icon, Screen } from "../../components/ui";
import { useTravel } from "../../context/TravelContext";
import { colors, styles as s } from "../../theme";
import { cityObject, normalizeCity } from "../../utils/bingo";
import { isCity } from "../../utils/validation";

export default function NewCityScreen() {
  const { cities, setDraft, draft } = useTravel();
  const [name, setName] = useState(draft?.name ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [focused, setFocused] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function generate() {
    if (!name.trim() || request.current) return;
    const existing = cities.find(
      (city) => normalizeCity(city.name) === normalizeCity(name),
    );
    if (existing) {
      router.replace({
        pathname: "/cities/[cityId]",
        params: { cityId: existing.id },
      });
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    const timeout = setTimeout(() => controller.abort(), 45000);
    setBusy(true);
    setError("");
    try {
      // 14강 + Gemini 보충 자료: POST / JSON.stringify / response.json.
      const response = await fetch("/api/generate-city", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ city: name.trim() }),
        signal: controller.signal,
      });
      const json = await response.json();
      if (!response.ok)
        throw new Error(
          json.error || "빙고를 만들지 못했어요. 잠시 후 다시 시도해 주세요.",
        );
      if (!isCity(json.city))
        throw new Error(
          "미션 9개를 올바르게 받지 못했어요. 다시 생성해 주세요.",
        );
      if (controller.signal.aborted) return;
      setDraft(json.city);
      router.push("/cities/preview");
    } catch (e) {
      setError(
        controller.signal.aborted
          ? "생성이 오래 걸리고 있어요. 연결을 확인하고 다시 시도해 주세요."
          : e instanceof Error
            ? e.message
            : "연결을 확인하고 다시 시도해 주세요.",
      );
    } finally {
      clearTimeout(timeout);
      request.current = null;
      setBusy(false);
    }
  }
  return (
    <Screen
      title="새로운 도시"
      back
      footer={
        busy ? (
          <Text style={[s.caption, s.center]}>여행 미션 생성 중</Text>
        ) : (
          <Button
            title="빙고판 생성하기"
            disabled={!name.trim()}
            onPress={generate}
          />
        )
      }
    >
      {busy ? (
        <View
          style={{
            minHeight: 480,
            justifyContent: "center",
            alignItems: "center",
            gap: 24,
          }}
        >
          <Icon name="logo" />
          <Text style={[s.heading, s.center]}>
            {cityObject(name.trim())} 발견할 준비를 하고 있어요.
          </Text>
          <Text style={[s.body, s.center]}>
            도시의 특별한 장소와 경험을 모아{"\n"}9가지 미션을 만들고 있어요.
          </Text>
          <ActivityIndicator color={colors.orange} size="large" />
        </View>
      ) : (
        <View style={{ gap: 32, paddingTop: 24 }}>
          <View style={{ alignItems: "center", gap: 16 }}>
            <Icon name="sparkles" />
            <Text style={[s.heading, s.center]}>어디로 떠날까요?</Text>
            <Text style={[s.body, s.center]}>
              도시 이름만 입력하면 그 도시를 발견하는 9가지 미션을 만들어드려요.
            </Text>
          </View>
          <View style={s.group}>
            <Text style={s.label}>도시 이름</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="예: 도쿄"
              placeholderTextColor={colors.secondary}
              maxLength={60}
              accessibilityLabel="도시 이름"
              style={[
                s.input,
                focused && { borderColor: colors.action, borderWidth: 2 },
              ]}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              returnKeyType="done"
              onSubmitEditing={generate}
            />
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 4 }}
          >
            {["도쿄", "런던", "로마", "뉴욕", "부산"].map((city) => (
              <Chip
                key={city}
                label={city}
                selected={name === city}
                onPress={() => setName(city)}
              />
            ))}
          </ScrollView>
          <View style={s.panel}>
            <Text style={s.body}>
              도시의 명소, 음식, 문화, 일상을 바탕으로 AI가 여행 미션을
              생성해요.
            </Text>
          </View>
          {!!error && <Feedback message={error} />}
        </View>
      )}
    </Screen>
  );
}

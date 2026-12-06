import { router } from "expo-router";
import { useRef, useState } from "react";
import { Text, View } from "react-native";
import { BingoGrid, BingoStatistics } from "../../components/TravelCards";
import { Button, Feedback, Heading, Screen } from "../../components/ui";
import { useTravel } from "../../context/TravelContext";
import { colors, styles as s } from "../../theme";
import { cityObject } from "../../utils/bingo";
export default function PreviewScreen() {
  const { draft, addCity } = useTravel();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  async function confirm() {
    if (!draft || submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      const id = await addCity(draft);
      router.replace({ pathname: "/cities/[cityId]", params: { cityId: id } });
    } catch (e) {
      setError(e instanceof Error ? e.message : "도시를 저장하지 못했어요.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  if (!draft)
    return (
      <Screen title="빙고 미리보기" back>
        <Feedback
          message="도시 이름으로 새로운 빙고를 만들어보세요."
          retry={() => router.replace("/cities/new")}
          action="도시 입력하기"
        />
      </Screen>
    );
  return (
    <Screen
      title="빙고 미리보기"
      back
      footer={
        <Button title="도시 추가하고 시작하기" onPress={confirm} busy={busy} />
      }
    >
      <View style={s.group}>
        <Text
          style={[
            s.caption,
            {
              color: colors.action,
              backgroundColor: colors.accent,
              alignSelf: "flex-start",
              paddingHorizontal: 8,
              borderRadius: 8,
            },
          ]}
        >
          AI 생성
        </Text>
        <Heading title={`${cityObject(draft.name)} 발견하는 9가지 방법`} />
        <Text style={s.caption}>
          {draft.country} · {draft.name}
        </Text>
        <Text style={s.body}>새로운 도시에서 특별한 경험을 시작해 보세요.</Text>
      </View>
      <BingoStatistics city={draft} memories={[]} />
      <BingoGrid city={draft} memories={[]} preview />
      {!!error && <Feedback message={error} />}
    </Screen>
  );
}

import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams, usePreventRemove } from "expo-router";
import { useRef, useState } from "react";
import {
  Alert,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { MemoryPhoto } from "../../components/TravelCards";
import { Button, Feedback, Icon, Missing, Screen } from "../../components/ui";
import { useTravel } from "../../context/TravelContext";
import { colors, styles as s } from "../../theme";
import { limitNote } from "../../utils/bingo";

export default function MissionScreen() {
  const { missionId, edit } = useLocalSearchParams<{
    missionId: string;
    edit?: string;
  }>();
  const { cities, memories, saveMemory } = useTravel();
  const city = cities.find((c) => c.missions.some((m) => m.id === missionId));
  const index = city?.missions.findIndex((m) => m.id === missionId) ?? -1;
  const mission = city?.missions[index];
  const previous = memories.find((m) => m.missionId === missionId);
  const [photo, setPhoto] = useState<string | null>(null);
  const [note, setNote] = useState(previous?.note ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);
  const [allowLeave, setAllowLeave] = useState(false);
  const [permissionError, setPermissionError] = useState(false);
  const submitting = useRef(false);
  const dirty = !!photo || note !== (previous?.note ?? "");
  const disablePrevention = usePreventRemove(
    (dirty || busy) && !allowLeave,
    ({ repeat }) => {
      if (submitting.current) return;
      const discard = () => {
        setAllowLeave(true);
        repeat();
      };
      if (Platform.OS === "web") {
        if (window.confirm("작성 중인 내용을 저장하지 않고 나갈까요?"))
          discard();
      } else
        Alert.alert("작성 중인 기록이 있어요", "저장하지 않고 나갈까요?", [
          { text: "계속 작성", style: "cancel" },
          { text: "나가기", style: "destructive", onPress: discard },
        ]);
    },
  );
  // 17강 lab2a: launchImageLibraryAsync → canceled 확인 → assets[0].uri.
  async function pickImage() {
    setPicking(true);
    setError("");
    setPermissionError(false);
    try {
      // SDK 58의 사진 전용 시스템 선택기는 사진첩 전체 권한이 필요 없습니다.
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: false,
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        if (asset.fileSize && asset.fileSize > 20 * 1024 * 1024)
          throw new Error("20MB 이하의 사진을 선택해 주세요.");
        setPhoto(asset.uri);
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : "";
      const denied = /permission|denied|권한/i.test(message);
      setPermissionError(denied);
      setError(
        denied
          ? "사진 접근이 제한되어 있어요. 기기 설정에서 사진 권한을 확인해 주세요."
          : message || "사진을 열지 못했어요. 다시 선택해 주세요.",
      );
    } finally {
      setPicking(false);
    }
  }
  async function save() {
    if (!city || !mission || submitting.current || (!photo && !previous))
      return;
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      const memory = await saveMemory(city.id, mission.id, photo, note);
      setAllowLeave(true);
      disablePrevention();
      if (previous)
        router.dismissTo({
          pathname: "/memories/[memoryId]",
          params: { memoryId: memory.id },
        });
      else
        router.replace({
          pathname: "/completed/[memoryId]",
          params: { memoryId: memory.id },
        });
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "기록을 저장하지 못했어요. 다시 시도해 주세요.",
      );
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  if (!city || !mission) return <Missing />;
  const hasPhoto = !!photo || !!previous;
  return (
    <Screen
      title={previous || edit === "1" ? "기록 수정" : "미션 상세"}
      back
      footer={
        <Button
          title={
            busy
              ? "기억 저장 중…"
              : hasPhoto
                ? previous
                  ? "수정한 기록 저장하기"
                  : "미션 완료하기"
                : "사진 첨부 후 완료할 수 있어요"
          }
          disabled={!hasPhoto || picking}
          busy={busy}
          onPress={save}
        />
      }
    >
      {photo ? (
        <Image
          source={{ uri: photo }}
          contentFit="cover"
          style={local.photo}
          accessibilityLabel="선택한 인증 사진"
        />
      ) : previous ? (
        <MemoryPhoto reference={previous.photo} style={local.photo} />
      ) : (
        <View style={local.placeholder}>
          <Icon name="photo" />
          <Text style={[s.caption, s.center]}>
            미션 인증 사진 1장을 첨부해 주세요
          </Text>
        </View>
      )}
      <View style={s.group}>
        <Text style={[s.caption, { color: colors.action }]}>
          {city.name} · 미션 {index + 1}
        </Text>
        <Text style={s.heading}>{mission.title}</Text>
        <Text style={s.body}>
          {hasPhoto
            ? "사진과 함께 오늘의 발견을 남겨보세요."
            : "사진 1장을 첨부해야 완료할 수 있어요."}
        </Text>
      </View>
      <View style={s.panel}>
        <Text style={s.label}>이렇게 도전해보세요</Text>
        <Text style={s.body}>{mission.description}</Text>
      </View>
      <View style={s.group}>
        <Text style={s.label}>사진 첨부 · 필수 (1장)</Text>
        <Button
          title={hasPhoto ? "사진 변경하기" : "사진 추가하기"}
          secondary
          onPress={pickImage}
          busy={picking}
          disabled={busy}
        />
      </View>
      <View style={s.group}>
        <View style={s.spread}>
          <Text style={s.label}>한 줄 기록 · 선택</Text>
          <Text style={s.caption}>{Array.from(note).length} / 100</Text>
        </View>
        <TextInput
          multiline
          editable={!busy}
          value={note}
          onChangeText={(text) => setNote(limitNote(text))}
          style={[s.input, { minHeight: 64, textAlignVertical: "top" }]}
          placeholder="오늘의 발견을 남겨보세요."
          placeholderTextColor={colors.secondary}
          accessibilityLabel="한 줄 기록, 최대 100자"
        />
      </View>
      {!!error && <Feedback message={error} />}
      {permissionError && Platform.OS !== "web" && (
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => {
            void Linking.openSettings().catch(() =>
              setError("기기 설정에서 사진 접근을 허용해 주세요."),
            );
          }}
        >
          <Text style={[s.label, { color: colors.action }]}>
            기기 설정 열기
          </Text>
        </TouchableOpacity>
      )}
    </Screen>
  );
}
const local = StyleSheet.create({
  photo: { height: 192, width: "100%", borderRadius: 16 },
  placeholder: {
    height: 192,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.subtle,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    padding: 16,
  },
});

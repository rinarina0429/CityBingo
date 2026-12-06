import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import type { City, Memory } from "../types";
import { colors, styles as s } from "../theme";
import { formatDate, getProgress } from "../utils/bingo";
import { loadPhoto, releasePhoto } from "../services/photos";
import { Icon, Statistics } from "./ui";

const covers: Record<string, number> = {
  seoul: require("../../assets/figma/66fdd.png"),
  stuttgart: require("../../assets/figma/10aaf.png"),
  paris: require("../../assets/figma/af10a.png"),
};
export function usePhoto(reference?: string) {
  const [result, setResult] = useState<{
    reference: string;
    uri?: string;
    error?: boolean;
  }>();
  useEffect(() => {
    let active = true;
    let loaded: string | undefined;
    if (reference)
      loadPhoto(reference)
        .then((value) => {
          loaded = value;
          if (active) setResult({ reference, uri: value });
          else releasePhoto(value);
        })
        .catch(() => {
          if (active) setResult({ reference, error: true });
        });
    return () => {
      active = false;
      if (loaded) releasePhoto(loaded);
    };
  }, [reference]);
  return {
    uri: result?.reference === reference ? result?.uri : undefined,
    error: result?.reference === reference && result?.error,
  };
}
export function MemoryPhoto({
  reference,
  style,
  label = "미션 인증 사진",
}: {
  reference: string;
  style: StyleProp<ViewStyle>;
  label?: string;
}) {
  const { uri, error } = usePhoto(reference);
  const [failedReference, setFailedReference] = useState<string>();
  const failed = failedReference === reference;
  return (
    <View
      style={[{ overflow: "hidden", backgroundColor: colors.subtle }, style]}
    >
      {uri && !failed ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          accessibilityLabel={label}
          onError={() => setFailedReference(reference)}
        />
      ) : (
        <View style={card.photoFallback}>
          <Icon name="photo" />
          {(error || failed) && (
            <Text style={[s.caption, s.center]}>사진을 불러올 수 없어요</Text>
          )}
        </View>
      )}
    </View>
  );
}
export function CityCard({
  city,
  memories,
  travel = false,
}: {
  city: City;
  memories: Memory[];
  travel?: boolean;
}) {
  const progress = getProgress(city, memories);
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={`${city.name}, 미션 ${progress.completed}/9 완료, 빙고 ${progress.lines}줄`}
      onPress={() =>
        router.push({
          pathname: "/cities/[cityId]",
          params: { cityId: city.id },
        })
      }
      activeOpacity={0.8}
      style={card.city}
    >
      {covers[city.id] && (
        <Image
          source={covers[city.id]}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
      )}
      <LinearGradient
        colors={[
          "rgba(250,250,248,0.97)",
          "rgba(250,250,248,0.8)",
          "rgba(250,250,248,0.15)",
        ]}
        locations={[0, 0.399, 1]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={s.title}>
          {city.name}
          {travel ? " 여행" : ""}
        </Text>
        <Text style={s.caption}>{city.country}</Text>
        <Text style={s.caption}>
          미션 {progress.completed} / 9 완료 · 빙고 {progress.lines}줄
        </Text>
        <Text style={[s.caption, { color: colors.action }]}>
          {progress.completed ? "이어서 탐험하기" : "새로운 여행 시작하기"}
        </Text>
      </View>
      <Icon name="next" />
    </TouchableOpacity>
  );
}
export function MemoryCard({ memory, city }: { memory: Memory; city: City }) {
  const mission = city.missions.find((m) => m.id === memory.missionId);
  return (
    <TouchableOpacity
      accessibilityRole="button"
      onPress={() =>
        router.push({
          pathname: "/memories/[memoryId]",
          params: { memoryId: memory.id },
        })
      }
      style={card.memory}
      activeOpacity={0.75}
    >
      <MemoryPhoto reference={memory.photo} style={card.thumbnail} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={s.label}>{mission?.title}</Text>
        <Text style={s.caption}>
          {city.name} · {mission?.place}
        </Text>
        <Text style={s.caption}>{formatDate(memory.completedAt)}</Text>
        <Text style={[s.caption, { color: colors.text }]}>
          {memory.note || "남긴 한 줄 기록이 없어요."}
        </Text>
      </View>
    </TouchableOpacity>
  );
}
export function BingoStatistics({
  city,
  memories,
  success = false,
}: {
  city: City;
  memories: Memory[];
  success?: boolean;
}) {
  const progress = getProgress(city, memories);
  return (
    <Statistics
      success={success}
      items={[
        { value: `${progress.completed} / 9`, label: "완료 미션" },
        { value: `${progress.lines}줄`, label: "완성한 빙고" },
      ]}
    />
  );
}
export function BingoGrid({
  city,
  memories,
  preview = false,
}: {
  city: City;
  memories: Memory[];
  preview?: boolean;
}) {
  return (
    <View style={{ gap: 16 }}>
      <View style={card.grid}>
        {[0, 1, 2].map((row) => (
          <View key={row} style={card.gridRow}>
            {city.missions
              .slice(row * 3, row * 3 + 3)
              .map((mission, column) => {
                const memory = memories.find((m) => m.missionId === mission.id);
                const number = row * 3 + column + 1;
                return (
                  <TouchableOpacity
                    key={mission.id}
                    disabled={preview}
                    accessibilityRole={preview ? "text" : "button"}
                    accessibilityLabel={`미션 ${number}, ${mission.title.replace(/\s+(\S+)$/, "\n$1")}, ${memory ? "사진 인증 완료" : "미완료"}`}
                    style={[
                      card.cell,
                      !!memory && { borderColor: colors.success },
                    ]}
                    activeOpacity={0.75}
                    onPress={() =>
                      memory
                        ? router.push({
                            pathname: "/memories/[memoryId]",
                            params: { memoryId: memory.id },
                          })
                        : router.push({
                            pathname: "/missions/[missionId]",
                            params: { missionId: mission.id },
                          })
                    }
                  >
                    {memory && (
                      <>
                        <MemoryPhoto
                          reference={memory.photo}
                          style={StyleSheet.absoluteFill}
                        />
                        <LinearGradient
                          colors={[
                            "rgba(20,15,10,0.48)",
                            "rgba(20,15,10,0.72)",
                          ]}
                          style={StyleSheet.absoluteFill}
                        />
                      </>
                    )}
                    <Text style={[s.caption, !!memory && { color: "#FFFFFF" }]}>
                      미션 {number}
                    </Text>
                    <Text
                      style={[
                        s.label,
                        s.center,
                        !!memory && { color: "#FFFFFF" },
                      ]}
                    >
                      {mission.title.replace(/\s+(\S+)$/, "\n$1")}
                    </Text>
                  </TouchableOpacity>
                );
              })}
          </View>
        ))}
      </View>
      <View style={[s.row, { gap: 16 }]}>
        <View style={s.row}>
          <View
            style={[
              card.legend,
              { overflow: "hidden", borderColor: colors.success },
            ]}
          >
            <Image
              source={require("../../assets/figma/c7e21.png")}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
            />
            <View
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: "rgba(20,15,10,0.6)" },
              ]}
            />
          </View>
          <Text style={s.caption}>사진 인증 완료</Text>
        </View>
        <View style={s.row}>
          <View style={card.legend} />
          <Text style={s.caption}>미완료</Text>
        </View>
      </View>
    </View>
  );
}
const card = StyleSheet.create({
  city: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
    overflow: "hidden",
    padding: 16,
    minHeight: 134,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    backgroundColor: colors.accent,
  },
  memory: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
    padding: 16,
    backgroundColor: colors.card,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  thumbnail: { width: 88, height: 88, borderRadius: 12 },
  photoFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  grid: { gap: 8 },
  gridRow: { flexDirection: "row", gap: 8 },
  cell: {
    flex: 1,
    minHeight: 110,
    paddingHorizontal: 12,
    paddingVertical: 16,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    overflow: "hidden",
  },
  legend: {
    width: 12,
    height: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 3,
    backgroundColor: colors.card,
  },
});

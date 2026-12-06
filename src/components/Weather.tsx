import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import type { City } from "../types";
import { colors, styles as s } from "../theme";

function weatherLabel(code: number) {
  if (code === 0) return "맑음";
  if (code <= 3) return "구름 조금";
  if (code <= 48) return "안개";
  if (code <= 67) return "비";
  if (code <= 77) return "눈";
  if (code <= 82) return "소나기";
  if (code <= 86) return "눈";
  return "뇌우";
}
export function Weather({ city }: { city: City }) {
  const [weather, setWeather] = useState<{
    temperature: number;
    code: number;
  }>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // 14강 lab1: useEffect → fetch → response.json() → setState 순서입니다.
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    let active = true;
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,weather_code`,
      { signal: controller.signal },
    )
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((json) => {
        if (
          typeof json.current?.temperature_2m !== "number" ||
          typeof json.current?.weather_code !== "number"
        )
          throw new Error();
        if (active)
          setWeather({
            temperature: Math.round(json.current.temperature_2m),
            code: json.current.weather_code,
          });
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      active = false;
      controller.abort();
      clearTimeout(timeout);
    };
  }, [city.latitude, city.longitude, attempt]);
  return (
    <View style={{ gap: 4 }}>
      <View style={[s.panel, s.spread]}>
        <Text style={[s.caption, { flex: 1 }]}>{city.name} · 현재 날씨</Text>
        {weather ? (
          <View style={s.row}>
            <Text style={s.heading}>{weather.temperature}°C</Text>
            <Text style={s.caption}>{weatherLabel(weather.code)}</Text>
          </View>
        ) : failed ? (
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => {
              setFailed(false);
              setWeather(undefined);
              setAttempt((n) => n + 1);
            }}
            style={{ minHeight: 44, justifyContent: "center" }}
          >
            <Text style={[s.caption, { color: colors.action }]}>
              불러오기 실패 · 재시도
            </Text>
          </TouchableOpacity>
        ) : (
          <ActivityIndicator
            color={colors.action}
            accessibilityLabel="날씨 불러오는 중"
          />
        )}
      </View>
      <TouchableOpacity
        accessibilityRole="link"
        onPress={() => {
          void Linking.openURL("https://open-meteo.com/").catch(() => {});
        }}
      >
        <Text style={[s.caption, { fontSize: 10, textAlign: "right" }]}>
          Weather data by Open-Meteo.com
        </Text>
      </TouchableOpacity>
    </View>
  );
}

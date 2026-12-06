import type { City, TravelData } from "../types";
import { normalizeCity } from "./bingo";

const object = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown, max: number): v is string =>
  typeof v === "string" && v.trim().length > 0 && v.length <= max;

export function isCity(value: unknown): value is City {
  if (
    !object(value) ||
    !text(value.id, 120) ||
    !text(value.name, 80) ||
    !text(value.country, 80)
  )
    return false;
  if (value.source !== "curated" && value.source !== "ai") return false;
  if (
    typeof value.latitude !== "number" ||
    !Number.isFinite(value.latitude) ||
    Math.abs(value.latitude) > 90
  )
    return false;
  if (
    typeof value.longitude !== "number" ||
    !Number.isFinite(value.longitude) ||
    Math.abs(value.longitude) > 180
  )
    return false;
  if (!Array.isArray(value.missions) || value.missions.length !== 9)
    return false;
  return (
    value.missions.every(
      (m) =>
        object(m) &&
        text(m.id, 150) &&
        text(m.title, 80) &&
        text(m.description, 600) &&
        text(m.place, 120),
    ) &&
    new Set(value.missions.map((m) => m.id)).size === 9 &&
    new Set(value.missions.map((m) => normalizeCity(m.title))).size === 9
  );
}

export function parseTravelData(raw: string): TravelData {
  const value: unknown = JSON.parse(raw);
  if (
    !object(value) ||
    value.version !== 1 ||
    !Array.isArray(value.cities) ||
    !value.cities.every(isCity) ||
    !Array.isArray(value.memories)
  )
    throw new Error(
      "저장된 여행 데이터를 읽을 수 없어요. 기존 데이터는 그대로 보관됩니다.",
    );
  const cities = value.cities;
  if (
    new Set(cities.map((c) => c.id)).size !== cities.length ||
    new Set(cities.flatMap((c) => c.missions.map((m) => m.id))).size !==
      cities.length * 9
  )
    throw new Error("중복된 도시 또는 미션 데이터가 있어요.");
  const valid = value.memories.every(
    (m) =>
      object(m) &&
      text(m.id, 150) &&
      typeof m.note === "string" &&
      Array.from(m.note).length <= 100 &&
      text(m.photo, 1000) &&
      typeof m.completedAt === "string" &&
      Number.isFinite(Date.parse(m.completedAt)) &&
      typeof m.updatedAt === "string" &&
      Number.isFinite(Date.parse(m.updatedAt)) &&
      cities.some(
        (c) =>
          c.id === m.cityId &&
          c.missions.some(
            (mission) => mission.id === m.missionId && m.id === mission.id,
          ),
      ),
  );
  if (
    !valid ||
    new Set(value.memories.map((m) => m.id)).size !== value.memories.length
  )
    throw new Error(
      "저장된 기억을 읽을 수 없어요. 기존 데이터는 그대로 보관됩니다.",
    );
  return value as TravelData;
}

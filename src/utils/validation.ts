import type { City, TravelData } from "../types";

const object = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown): v is string =>
  typeof v === "string" && v.trim().length > 0;

export function isCity(value: unknown): value is City {
  if (
    !object(value) ||
    !text(value.id) ||
    !text(value.name) ||
    !text(value.country)
  )
    return false;
  if (value.source !== "curated" && value.source !== "ai") return false;
  if (typeof value.latitude !== "number" || typeof value.longitude !== "number")
    return false;
  if (!Array.isArray(value.missions) || value.missions.length !== 9)
    return false;
  // 빙고판과 미션 화면에서 표시할 내용이 있는지만 확인합니다.
  return value.missions.every(
    (m) =>
      object(m) &&
      text(m.id) &&
      text(m.title) &&
      text(m.description) &&
      text(m.place),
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
  // 여권에서 사진·기록·날짜를 표시하고 정렬할 수 있는지만 확인합니다.
  const cities = value.cities;
  const valid = value.memories.every(
    (m) =>
      object(m) &&
      text(m.id) &&
      text(m.missionId) &&
      typeof m.note === "string" &&
      text(m.photo) &&
      typeof m.completedAt === "string" &&
      typeof m.updatedAt === "string" &&
      cities.some((c) => c.id === m.cityId),
  );
  if (!valid)
    throw new Error(
      "저장된 기억을 읽을 수 없어요. 기존 데이터는 그대로 보관됩니다.",
    );
  return value as TravelData;
}

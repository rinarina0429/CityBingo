import type { City, Memory } from "../types";

export const bingoLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function getProgress(city: City, memories: Memory[]) {
  const completed = new Set(
    memories.filter((m) => m.cityId === city.id).map((m) => m.missionId),
  );
  return {
    completed: city.missions.filter((m) => completed.has(m.id)).length,
    lines: bingoLines.filter((line) =>
      line.every((i) => completed.has(city.missions[i]?.id)),
    ).length,
  };
}

export function getTotals(cities: City[], memories: Memory[]) {
  const progress = cities.map((city) => getProgress(city, memories));
  return {
    cities: progress.filter((p) => p.completed > 0).length,
    missions: progress.reduce((sum, p) => sum + p.completed, 0),
    lines: progress.reduce((sum, p) => sum + p.lines, 0),
  };
}

export function formatDate(value: string) {
  const date = new Date(value);
  return `${date.getFullYear()}. ${date.getMonth() + 1}. ${date.getDate()}.`;
}

// Array.from은 UTF-16 코드 단위가 아닌 유니코드 코드 포인트를 셉니다.
export function limitNote(value: string) {
  return Array.from(value).slice(0, 100).join("");
}
export function normalizeCity(value: string) {
  return value.normalize("NFKC").trim().replace(/\s+/g, "").toLocaleLowerCase();
}

export function cityObject(name: string) {
  const last = name.charCodeAt(name.length - 1);
  const hasFinalConsonant =
    last >= 0xac00 && last <= 0xd7a3 && (last - 0xac00) % 28 !== 0;
  return `${name}${hasFinalConsonant ? "을" : "를"}`;
}

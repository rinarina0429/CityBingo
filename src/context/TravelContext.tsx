import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { initialCities } from "../data/cities";
import type { City, Memory, TravelData } from "../types";
import { limitNote, normalizeCity } from "../utils/bingo";
import { isCity, parseTravelData } from "../utils/validation";
import { removePhoto, savePhoto } from "../services/photos";

const STORAGE_KEY = "city-bingo:v1";
const initialData: TravelData = {
  version: 1,
  cities: initialCities,
  memories: [],
};
type TravelContextValue = TravelData & {
  ready: boolean;
  error: string;
  reload: () => void;
  draft: City | null;
  setDraft: (city: City | null) => void;
  addCity: (city: City) => Promise<string>;
  saveMemory: (
    cityId: string,
    missionId: string,
    photoUri: string | null,
    note: string,
  ) => Promise<Memory>;
};
const TravelContext = createContext<TravelContextValue | null>(null);

export function TravelProvider({ children }: { children: ReactNode }) {
  // 04a강 state + 13강 JSON: 하나의 원본 데이터에서 모든 화면의 통계를 구합니다.
  const [data, setData] = useState(initialData);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<City | null>(null);
  const current = useRef(data);
  const writing = useRef(false);

  function reload() {
    return AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        const restored = raw ? parseTravelData(raw) : initialData;
        current.current = restored;
        setData(restored);
        setError("");
        setReady(true);
      })
      .catch((e) => {
        setError(
          e instanceof Error
            ? e.message
            : "기록을 불러오지 못했어요. 다시 시도해 주세요.",
        );
      });
  }
  useEffect(() => {
    void reload();
  }, []);

  async function commit(next: TravelData) {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    current.current = next;
    setData(next);
  }
  async function addCity(city: City) {
    if (!ready || writing.current)
      throw new Error("저장 중이에요. 잠시 후 다시 시도해 주세요.");
    if (!isCity(city)) throw new Error("9개 미션을 다시 생성해 주세요.");
    const existing = current.current.cities.find(
      (c) =>
        c.id === city.id ||
        normalizeCity(c.name) === normalizeCity(city.name) ||
        (c.country === city.country &&
          Math.abs(c.latitude - city.latitude) < 0.03 &&
          Math.abs(c.longitude - city.longitude) < 0.03),
    );
    if (existing) return existing.id;
    writing.current = true;
    try {
      await commit({
        ...current.current,
        cities: [...current.current.cities, city],
      });
      setDraft(null);
      return city.id;
    } finally {
      writing.current = false;
    }
  }
  async function saveMemory(
    cityId: string,
    missionId: string,
    photoUri: string | null,
    note: string,
  ) {
    if (!ready || writing.current)
      throw new Error("저장 중이에요. 잠시 후 다시 시도해 주세요.");
    const city = current.current.cities.find((c) => c.id === cityId);
    if (!city?.missions.some((m) => m.id === missionId))
      throw new Error("미션을 찾을 수 없어요.");
    const previous = current.current.memories.find(
      (m) => m.missionId === missionId,
    );
    if (!photoUri && !previous) throw new Error("사진 1장을 첨부해 주세요.");
    writing.current = true;
    let newPhoto: string | undefined;
    try {
      if (photoUri) newPhoto = await savePhoto(photoUri);
      const now = new Date().toISOString();
      const memory: Memory = {
        id: missionId,
        cityId,
        missionId,
        photo: newPhoto ?? previous!.photo,
        note: limitNote(note.trim()),
        completedAt: previous?.completedAt ?? now,
        updatedAt: now,
      };
      await commit({
        ...current.current,
        memories: [
          ...current.current.memories.filter((m) => m.id !== memory.id),
          memory,
        ],
      });
      if (previous && newPhoto)
        void removePhoto(previous.photo).catch(() => {});
      return memory;
    } catch (e) {
      if (newPhoto) await removePhoto(newPhoto).catch(() => {});
      throw e;
    } finally {
      writing.current = false;
    }
  }
  return (
    <TravelContext.Provider
      value={{
        ...data,
        ready,
        error,
        reload,
        draft,
        setDraft,
        addCity,
        saveMemory,
      }}
    >
      {children}
    </TravelContext.Provider>
  );
}

export function useTravel() {
  const value = useContext(TravelContext);
  if (!value) throw new Error("TravelProvider가 필요합니다.");
  return value;
}

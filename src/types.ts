export type Mission = {
  id: string;
  title: string;
  description: string;
  place: string;
};

export type City = {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  source: "curated" | "ai";
  missions: Mission[];
};

export type Memory = {
  id: string;
  cityId: string;
  missionId: string;
  photo: string;
  note: string;
  completedAt: string;
  updatedAt: string;
};

export type TravelData = { version: 1; cities: City[]; memories: Memory[] };

export type DeepSeaResource = "scrap" | "fragment" | "ore" | "fuel" | "core";

export const DEEP_SEA_RESOURCES: readonly DeepSeaResource[] = [
  "fragment", "scrap", "ore", "fuel", "core",
] as const;

export const DEEP_SEA_RESOURCE_LABEL: Record<DeepSeaResource, string> = {
  scrap: "심해의 고철",
  fragment: "심연의 오로라 파편",
  ore: "영롱한 티타늄 광석",
  fuel: "해구의 화석 연료",
  core: "해저 열수구 코어",
};

export const KIT_RECIPES: readonly {
  id: 1 | 2 | 3;
  label: string;
  materials: readonly DeepSeaResource[];
}[] = [
  { id: 1, label: "레시피 ①", materials: ["scrap", "fragment", "ore"] },
  { id: 2, label: "레시피 ②", materials: ["fragment", "scrap", "fuel"] },
  { id: 3, label: "레시피 ③", materials: ["ore", "fuel", "core"] },
] as const;

export type FishGrade = "normal" | "rare" | "epic" | "legendary" | "mythic";

export const FISH_GRADE_LABEL: Record<FishGrade, string> = {
  normal: "커먼",
  rare: "노멀",
  epic: "에픽",
  legendary: "전설",
  mythic: "신화",
};

export const FISH_GRADE_BASE_PRICE: Record<FishGrade, number> = {
  normal: 520,
  rare: 1300,
  epic: 2600,
  legendary: 13000,
  mythic: 65000,
};

export const FISH_GRADE_AVG_LENGTH_MULT: Record<FishGrade, number> = {
  normal: (1.0 + 1.1 + 1.2) / 3,
  rare: (1.0 + 1.1 + 1.3) / 3,
  epic: (1.0 + 1.2 + 1.3) / 3,
  legendary: (1.0 + 1.2 + 1.3 + 1.4) / 4,
  mythic: (1.0 + 1.2 + 1.3 + 1.4 + 1.5) / 5,
};

export type AreaId =
  | "plain" | "coral" | "trash" | "deep"
  | "crimson" | "glacier" | "pollution";

export interface AreaData {
  id: AreaId;
  label: string;
  emoji: string;
  keyChance: number;
  trashChance: number;
  chestChance: number;
  deepSeaDropChance: number;
  durability: number;
  drops: readonly [DeepSeaResource, DeepSeaResource];
  gradeProb: Partial<Record<FishGrade, number>>;
  gradeMult: Partial<Record<FishGrade, number>>;
  note?: string;
}

export const BOAT_FISHING_AREAS: readonly AreaData[] = [
  {
    id: "plain",
    label: "평원 해역",
    emoji: "🏝️",
    keyChance: 0.02,
    trashChance: 0.10,
    chestChance: 0.02,
    deepSeaDropChance: 0.10,
    durability: 10,
    drops: ["scrap", "core"],
    gradeProb: { normal: 0.48, rare: 0.30, epic: 0.12, legendary: 0.07, mythic: 0.03 },
    gradeMult: { normal: 1.0, rare: 1.0, epic: 1.0, legendary: 1.0, mythic: 1.0 },
  },
  {
    id: "coral",
    label: "산호초 해역",
    emoji: "🪸",
    keyChance: 0.06,
    trashChance: 0.03,
    chestChance: 0.02,
    deepSeaDropChance: 0.10,
    durability: 10,
    drops: ["fragment", "fuel"],
    gradeProb: { normal: 0.74, rare: 0.24, mythic: 0.02 },
    gradeMult: { normal: 1.1, rare: 1.2, mythic: 1.3 },
    note: "낮에만 물고기 낚시 가능",
  },
  {
    id: "trash",
    label: "쓰레기 해역",
    emoji: "🗑️",
    keyChance: 0.02,
    trashChance: 0.81,
    chestChance: 0.02,
    deepSeaDropChance: 0.10,
    durability: 10,
    drops: ["ore", "fuel"],
    gradeProb: { normal: 0.918, mythic: 0.082 },
    gradeMult: { normal: 0.7, mythic: 0.7 },
  },
  {
    id: "deep",
    label: "심해 해역",
    emoji: "🌊",
    keyChance: 0.09,
    trashChance: 0.05,
    chestChance: 0.02,
    deepSeaDropChance: 0.10,
    durability: 10,
    drops: ["scrap", "fragment"],
    gradeProb: { normal: 0.56, rare: 0.24, epic: 0.12, legendary: 0.06, mythic: 0.02 },
    gradeMult: { normal: 1.1, rare: 1.1, epic: 1.1, legendary: 1.1, mythic: 1.2 },
    note: "밤에만 물고기 낚시 가능",
  },
  {
    id: "crimson",
    label: "크림슨 해역",
    emoji: "🩸",
    keyChance: 0.02,
    trashChance: 0.30,
    chestChance: 0.02,
    deepSeaDropChance: 0.10,
    durability: 10,
    drops: ["core", "ore"],
    gradeProb: { normal: 0.48, rare: 0.33, epic: 0.105, legendary: 0.06, mythic: 0.025 },
    gradeMult: { normal: 0.5, rare: 0.5, epic: 0.5, legendary: 0.5, mythic: 2.2 },
  },
  {
    id: "glacier",
    label: "빙하 해역",
    emoji: "🧊",
    keyChance: 0.02,
    trashChance: 0.05,
    chestChance: 0.02,
    deepSeaDropChance: 0.20,
    durability: 20,
    drops: ["fragment", "ore"],
    gradeProb: { rare: 0.64, epic: 0.245, legendary: 0.09, mythic: 0.025 },
    gradeMult: { rare: 1.5, epic: 1.6, legendary: 1.8, mythic: 2.2 },
    note: "내구도 2배 소모, 심해 자원 드롭 20%",
  },
  {
    id: "pollution",
    label: "오염 해역",
    emoji: "☢️",
    keyChance: 0.02,
    trashChance: 0.60,
    chestChance: 0.02,
    deepSeaDropChance: 0.10,
    durability: 10,
    drops: ["scrap", "fuel"],
    gradeProb: { normal: 0.95, mythic: 0.05 },
    gradeMult: { normal: 0.7, mythic: 2.7 },
    note: "체류 중 체력 감소, 자동 회복 불가",
  },
] as const;

export const RESOURCE_INPUT_MAX = 9999;

export const KIT_DURABILITY_RESTORE = 250;

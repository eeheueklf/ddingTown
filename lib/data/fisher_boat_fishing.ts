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

export const FISH_GRADES: readonly FishGrade[] = [
  "normal", "rare", "epic", "legendary", "mythic",
] as const;

export const FISH_GRADE_LABEL: Record<FishGrade, string> = {
  normal: "커먼",
  rare: "노멀",
  epic: "에픽",
  legendary: "전설",
  mythic: "신화",
};

export const FISH_GRADE_DISPLAY_LABEL: Record<FishGrade, string> = {
  normal: "노멀",
  rare: "레어",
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
  description: string;
  keyChance: number;
  trashChance: number;
  chestChance: number;
  deepSeaDropChance: number;
  durability: number;
  drops: readonly [DeepSeaResource, DeepSeaResource];
  gradeProb: Partial<Record<FishGrade, number>>;
  gradeMult: Partial<Record<FishGrade, number>>;
  fishByGrade: Partial<Record<FishGrade, readonly string[]>>;
  dockCoords: { x: number; y: number; z: number };
  note?: string;
}

export const BOAT_FISHING_AREAS: readonly AreaData[] = [
  {
    id: "plain",
    label: "평원 해역",
    emoji: "🏝️",
    description: "가장 기본적인 해역으로 다양한 종류의 물고기가 평화롭게 서식하는 장소입니다. 쓰레기 확률이 10%로 무난한 편이며, 해역 골드 배율은 등급에 상관없이 1.0배로 일정하게 적용됩니다.",
    keyChance: 0.02,
    trashChance: 0.10,
    chestChance: 0.02,
    deepSeaDropChance: 0.10,
    durability: 10,
    drops: ["scrap", "core"],
    gradeProb: { normal: 0.48, rare: 0.30, epic: 0.12, legendary: 0.07, mythic: 0.03 },
    gradeMult: { normal: 1.0, rare: 1.0, epic: 1.0, legendary: 1.0, mythic: 1.0 },
    fishByGrade: {
      normal: ["토크", "라디엔", "모스핀", "펠트", "바르도", "셀리스", "피핀", "젤루"],
      rare: ["튜튜", "아샤", "포포", "킥", "리자드론", "티니"],
      epic: ["에스카", "미라엘", "자르간"],
      legendary: ["가르가돈", "시엘라"],
      mythic: ["일루시아"],
    },
    dockCoords: { x: -862, y: -29, z: -236 },
  },
  {
    id: "coral",
    label: "산호초 해역",
    emoji: "🪸",
    description: "평화롭고 아름다운 풍경을 자랑하는 해역으로, 특이하게 낮 시간에만 물고기가 모습을 나타냅니다. 쓰레기 확률이 3%로 매우 낮으며, 물고기 등급에 따라 최소 1.1배에서 최대 1.3배의 해역 골드 배율 보너스를 얻을 수 있습니다.",
    keyChance: 0.06,
    trashChance: 0.03,
    chestChance: 0.02,
    deepSeaDropChance: 0.10,
    durability: 10,
    drops: ["fragment", "fuel"],
    gradeProb: { normal: 0.74, rare: 0.24, mythic: 0.02 },
    gradeMult: { normal: 1.1, rare: 1.2, mythic: 1.3 },
    fishByGrade: {
      normal: ["도르프", "벨리스", "미카", "글릭", "셀루엔", "리포", "카스피", "플루아", "아네모", "코리"],
      rare: ["네크리스", "피오레", "크릴리", "샤샤", "에일론"],
      mythic: ["벨"],
    },
    dockCoords: { x: -98, y: -32, z: 413 },
    note: "낮에만 물고기 낚시 가능",
  },
  {
    id: "trash",
    label: "쓰레기 해역",
    emoji: "🗑️",
    description: "쓰레기로 심하게 더럽혀진 해역으로, 물고기가 거의 살지 못하는 환경을 가지고 있습니다. 쓰레기 낚일 확률이 81%로 매우 높기 때문에 일반적인 물고기를 낚기가 힘든 장소입니다. 이곳에서 낚인 물고기는 해역 골드 배율이 0.7배로 크게 감산됩니다.",
    keyChance: 0.02,
    trashChance: 0.81,
    chestChance: 0.02,
    deepSeaDropChance: 0.10,
    durability: 10,
    drops: ["ore", "fuel"],
    gradeProb: { normal: 0.918, mythic: 0.082 },
    gradeMult: { normal: 0.7, mythic: 0.7 },
    fishByGrade: {
      normal: ["글록", "머크", "레스틴", "블롭스", "벨치", "드로크", "슬러그", "락", "베르닉"],
      mythic: ["바르가스토"],
    },
    dockCoords: { x: 251, y: -32, z: 154 },
  },
  {
    id: "deep",
    label: "심해 해역",
    emoji: "🌊",
    description: "끝이 보이지 않을 정도로 깊고 어두운 해역으로, 오직 밤 시간에만 물고기가 나타나는 특징이 있습니다. 쓰레기 확률은 5%로 낮으며, 해역 골드 배율은 등급에 따라 1.1배에서 1.2배까지 추가 적용됩니다.",
    keyChance: 0.09,
    trashChance: 0.05,
    chestChance: 0.02,
    deepSeaDropChance: 0.10,
    durability: 10,
    drops: ["scrap", "fragment"],
    gradeProb: { normal: 0.56, rare: 0.24, epic: 0.12, legendary: 0.06, mythic: 0.02 },
    gradeMult: { normal: 1.1, rare: 1.1, epic: 1.1, legendary: 1.1, mythic: 1.2 },
    fishByGrade: {
      normal: ["크렉", "블로키", "스피니온", "조드", "드락스", "옥토브", "셀리온", "그리브"],
      rare: ["파이린", "아졸", "볼루스", "스톰리"],
      epic: ["오스카", "모그리스", "바르켄"],
      legendary: ["스트라이", "온"],
      mythic: ["아크라센"],
    },
    dockCoords: { x: 251, y: -32, z: 154 },
    note: "밤에만 물고기 낚시 가능",
  },
  {
    id: "crimson",
    label: "크림슨 해역",
    emoji: "🩸",
    description: "모종의 알 수 없는 이유로 인해 붉게 변해버린 해역으로, 이곳에서만 사는 값비싼 신화 등급 물고기가 서식합니다. 쓰레기 확률은 30%이며, 신화 등급 물고기는 무려 2.2배의 해역 골드 배율을 받지만, 그 외 전설 이하 등급의 물고기들은 배율이 0.5배로 반토막 나니 주의해야 합니다.",
    keyChance: 0.02,
    trashChance: 0.30,
    chestChance: 0.02,
    deepSeaDropChance: 0.10,
    durability: 10,
    drops: ["core", "ore"],
    gradeProb: { normal: 0.48, rare: 0.33, epic: 0.105, legendary: 0.06, mythic: 0.025 },
    gradeMult: { normal: 0.5, rare: 0.5, epic: 0.5, legendary: 0.5, mythic: 2.2 },
    fishByGrade: {
      normal: ["라스트", "크롭", "벨릭스", "플리프", "그리드", "모바", "셀리", "아스타"],
      rare: ["피올", "제파", "도르막", "브루크", "블라스토", "크락스"],
      epic: ["루미아", "스피카", "네크론"],
      legendary: ["볼그라드", "조르탄"],
      mythic: ["자르메돈"],
    },
    dockCoords: { x: -862, y: -29, z: -236 },
  },
  {
    id: "glacier",
    label: "빙하 해역",
    emoji: "🧊",
    description: "모든 것이 차갑게 얼어붙은 극한의 해역으로, 환경 특성상 어선의 내구도가 평소보다 2배 빠르게 소모되지만 심해 자원 추가 드롭 확률이 20%로 다른 해역보다 높습니다. 쓰레기 확률은 5%로 매우 낮으며, 위험 부담이 큰 대신 해역 골드 배율이 최소 1.5배에서 최대 2.2배까지 매우 높게 책정되어 있습니다.",
    keyChance: 0.02,
    trashChance: 0.05,
    chestChance: 0.02,
    deepSeaDropChance: 0.20,
    durability: 20,
    drops: ["fragment", "ore"],
    gradeProb: { rare: 0.64, epic: 0.245, legendary: 0.09, mythic: 0.025 },
    gradeMult: { rare: 1.5, epic: 1.6, legendary: 1.8, mythic: 2.2 },
    fishByGrade: {
      rare: ["플리스", "크로겔", "글립", "스피크", "셀리안", "크리오", "자벨", "바모"],
      epic: ["블리자", "베르티스", "리포겔", "제드라", "시클론"],
      legendary: ["아르크스", "크라스토", "볼그림"],
      mythic: ["벨스카디"],
    },
    dockCoords: { x: 251, y: -32, z: 154 },
    note: "내구도 2배 소모, 심해 자원 드롭 20%",
  },
  {
    id: "pollution",
    label: "오염 해역",
    emoji: "☢️",
    description: "독성 물질로 가득 차 있는 위험한 해역으로, 배를 타고 체류하는 동안 유저의 체력이 서서히 감소하며 자동 회복도 불가능해집니다. 쓰레기 확률이 60%로 높으며, 노멀 등급 물고기는 배율이 0.7배로 깎이지만, 이곳의 특산 신화 등급 물고기는 2.7배라는 최고의 해역 골드 배율 보상을 자랑합니다.",
    keyChance: 0.02,
    trashChance: 0.60,
    chestChance: 0.02,
    deepSeaDropChance: 0.10,
    durability: 10,
    drops: ["scrap", "fuel"],
    gradeProb: { normal: 0.95, mythic: 0.05 },
    gradeMult: { normal: 0.7, mythic: 2.7 },
    fishByGrade: {
      normal: ["벡시스", "그룸", "플럭스", "벨룩", "더크", "모그", "토포", "브라크", "넥", "슬리드"],
      mythic: ["자르가디스"],
    },
    dockCoords: { x: -290, y: -32, z: -216 },
    note: "체류 중 체력 감소, 자동 회복 불가",
  },
] as const;

export const RESOURCE_INPUT_MAX = 9999;

export const KIT_DURABILITY_RESTORE = 250;

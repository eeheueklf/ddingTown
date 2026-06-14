import type { CreatureGrade } from './miner_processing';

export type GemId = 'chiron' | 'teraon' | 'silvanum' | 'raon' | 'zephyr' | 'astral' | 'nelt' | 'sepia' | 'pyrosia';
export type GemOreType = 'corum' | 'leaftone' | 'serent';

export interface GemType {
  id: GemId;
  name: string;
  oreType: GemOreType;
  dropRate: number;
  productName: string;
  productImage: string;
  gemImage: string;
  startGrade: CreatureGrade;
  craftGrades: CreatureGrade[];  // grades with 귀중품 recipes (MYTHIC = 탁월한)
}

export const GEM_TYPES: GemType[] = [
  {
    id: 'chiron', name: '키론', oreType: 'corum', dropRate: 0.6,
    productName: '키론 오르골', productImage: '/img/miner/luxury/luxury1_3.png',
    gemImage: '/img/miner/geode_gem/gem1_1.png',
    startGrade: 'COMMON', craftGrades: ['COMMON', 'NORMAL', 'RARE', 'MYTHIC'],
  },
  {
    id: 'teraon', name: '테라온', oreType: 'corum', dropRate: 0.3,
    productName: '테라온 축음기', productImage: '/img/miner/luxury/luxury2_3.png',
    gemImage: '/img/miner/geode_gem/gem2_1.png',
    startGrade: 'NORMAL', craftGrades: ['NORMAL', 'RARE', 'EPIC', 'MYTHIC'],
  },
  {
    id: 'silvanum', name: '실바니움', oreType: 'corum', dropRate: 0.1,
    productName: '실바니움 만년필', productImage: '/img/miner/luxury/luxury3_3.png',
    gemImage: '/img/miner/geode_gem/gem3_1.png',
    startGrade: 'RARE', craftGrades: ['RARE', 'EPIC', 'LEGENDARY', 'MYTHIC'],
  },
  {
    id: 'raon', name: '라온', oreType: 'leaftone', dropRate: 0.6,
    productName: '라온 만화경', productImage: '/img/miner/luxury/luxury4_3.png',
    gemImage: '/img/miner/geode_gem/gem4_1.png',
    startGrade: 'COMMON', craftGrades: ['COMMON', 'NORMAL', 'RARE', 'MYTHIC'],
  },
  {
    id: 'zephyr', name: '제피르', oreType: 'leaftone', dropRate: 0.3,
    productName: '제피르 라이터', productImage: '/img/miner/luxury/luxury5_3.png',
    gemImage: '/img/miner/geode_gem/gem5_1.png',
    startGrade: 'NORMAL', craftGrades: ['NORMAL', 'RARE', 'EPIC', 'MYTHIC'],
  },
  {
    id: 'astral', name: '아스트랄', oreType: 'leaftone', dropRate: 0.1,
    productName: '아스트랄 이어커프', productImage: '/img/miner/luxury/luxury6_3.png',
    gemImage: '/img/miner/geode_gem/gem6_1.png',
    startGrade: 'RARE', craftGrades: ['RARE', 'EPIC', 'LEGENDARY', 'MYTHIC'],
  },
  {
    id: 'nelt', name: '넬트', oreType: 'serent', dropRate: 0.6,
    productName: '넬트 천체관측기', productImage: '/img/miner/luxury/luxury7_3.png',
    gemImage: '/img/miner/geode_gem/gem7_1.png',
    startGrade: 'COMMON', craftGrades: ['COMMON', 'NORMAL', 'RARE', 'MYTHIC'],
  },
  {
    id: 'sepia', name: '세피아', oreType: 'serent', dropRate: 0.3,
    productName: '세피아 회중시계', productImage: '/img/miner/luxury/luxury8_3.png',
    gemImage: '/img/miner/geode_gem/gem8_1.png',
    startGrade: 'NORMAL', craftGrades: ['NORMAL', 'RARE', 'EPIC', 'MYTHIC'],
  },
  {
    id: 'pyrosia', name: '피로시아', oreType: 'serent', dropRate: 0.1,
    productName: '피로시아 단안경', productImage: '/img/miner/luxury/luxury9_3.png',
    gemImage: '/img/miner/geode_gem/gem9_1.png',
    startGrade: 'RARE', craftGrades: ['RARE', 'EPIC', 'LEGENDARY', 'MYTHIC'],
  },
];

// 귀중품 판매가 공식 (역설계)
// 가치 범위: 9,000 ~ 11,000 (랜덤, 생성 규칙 미확인)
// tier  = round(150 + 가치 × 0.015)
// price = round(floor(tier × 기본가 × 0.01) × profMult)
export const LUXURY_A = 150;           // 기본 시작 계단
export const LUXURY_B = 0.015;         // 가치 1당 계단 증가량
export const LUXURY_VALUE_MIN = 9000;
export const LUXURY_VALUE_MAX = 11000;

export function calcLuxuryPrice(baseCost: number, value: number, profMult: number): number {
  const tier = Math.round(LUXURY_A + value * LUXURY_B);
  const systemCost = Math.floor(tier * baseCost * 0.01);
  return Math.round(systemCost * profMult);
}

// 귀중품 원가 (등급별 고정 기준가)
export const GEM_BASE_PRICES: Record<GemId, Partial<Record<CreatureGrade, number>>> = {
  chiron: { COMMON: 9000, NORMAL: 9447, RARE: 11190, MYTHIC: 177600 },
  teraon: { NORMAL: 9900, RARE: 10372, EPIC: 12168, MYTHIC: 206976 },
  silvanum: { RARE: 10800, EPIC: 11282, LEGENDARY: 13086, MYTHIC: 232680 },
  raon: { COMMON: 9000, NORMAL: 9450, RARE: 11001, MYTHIC: 178542 },
  zephyr: { NORMAL: 9900, RARE: 10342, EPIC: 12210, MYTHIC: 208800 },
  astral: { RARE: 10800, EPIC: 11569, LEGENDARY: 13783, MYTHIC: 233138 },
  nelt: { COMMON: 9000, NORMAL: 9429, RARE: 11062, MYTHIC: 172480 },
  sepia: { NORMAL: 9900, RARE: 10605, EPIC: 12521, MYTHIC: 207000 },
  pyrosia: { RARE: 10800, EPIC: 12283, LEGENDARY: 13897, MYTHIC: 236340 },
};

// 귀중품 판매가 배율
// normal: 일반 보석 세공 시 가치 보너스 범위 (세공도 0~100% 기준 추가 골드 배율)
// mythic: 탁월한 보석(100% 마스터) 세공 시 판매 가치 배율
export const REVENUE_MULTIPLIER = {
  normal: { min: 1.5, max: 3.0 },
  mythic: { min: 3.0, max: 10.0, expected: 6.5 },
} as const;

export const EXPECTED_VALUE = 10000; // 시장 기대 가치 (범위 9,000~11,000 중간값)

// 세공 속성 종류 (각 원석 → 속성)
export const GEM_ATTRIBUTES = [
  { id: 'purity', name: '순도', ore: '바이올렛 원석', image: '/img/miner/ore_ingot/raw_violet.png', color: 'text-violet-400', bg: 'bg-violet-500/10', border: 'border-violet-500/30', increasePerUse: 10 },
  { id: 'luminance', name: '광도', ore: '오팔 원석', image: '/img/miner/ore_ingot/raw_opal.png', color: 'text-teal-400', bg: 'bg-teal-500/10', border: 'border-teal-500/30', increasePerUse: 10 },
  { id: 'strength', name: '강도', ore: '아다만티움 원석', image: '/img/miner/ore_ingot/raw_adamantium.png', color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/30', increasePerUse: 10 },
] as const;

// 광채 생성기 정보
export const BRILLIANCE_GENERATORS = [
  {
    tier: '하급' as const,
    genIntervalSec: 1.0,
    oreRatePct: 0.3,
    dailyCapacity: 5000,
    oreStorageLimit: 300,
    oresPerDay: 15,            // 5000 × 0.003
    oresPerAttrPerDay: 5,      // 15 × 33.33% (바이올렛20% + 심층암바이올렛13.33%)
  },
  {
    tier: '중급' as const,
    genIntervalSec: 0.5,
    oreRatePct: 0.5,
    dailyCapacity: 7500,
    oreStorageLimit: 1000,
    oresPerDay: 37.5,
    oresPerAttrPerDay: 12.5,
  },
  {
    tier: '상급' as const,
    genIntervalSec: 0.1,
    oreRatePct: 1.0,
    dailyCapacity: 10000,
    oreStorageLimit: 3000,
    oresPerDay: 100,
    oresPerAttrPerDay: 33.33,
  },
] as const;

export type GeneratorTier = typeof BRILLIANCE_GENERATORS[number]['tier'];

// 세이지 곡괭이 강화 단계별 광채 생성기 보너스
// 7강 미만은 광채 생성기 원석 채광 불가
export interface SagePickaxeBonus {
  speedBonus: number;    // % — 채광 속도 (유효 일일 용량 배율)
  oreRateBonus: number;  // % — 원석 등장 확률 (생성기 확률에 합산)
}

export const SAGE_PICKAXE_BONUSES: (SagePickaxeBonus | null)[] = [
  null,                                        // 0: 없음
  null, null, null, null, null, null,          // 1~6강: 광채 생성기 이용 불가
  { speedBonus: 0, oreRateBonus: 0 },        // 7강
  { speedBonus: 10, oreRateBonus: 0 },        // 8강
  { speedBonus: 20, oreRateBonus: 5 },        // 9강
  { speedBonus: 30, oreRateBonus: 8 },        // 10강
  { speedBonus: 40, oreRateBonus: 11 },        // 11강
  { speedBonus: 50, oreRateBonus: 14 },        // 12강
  { speedBonus: 60, oreRateBonus: 17 },        // 13강
  { speedBonus: 70, oreRateBonus: 20 },        // 14강
  { speedBonus: 90, oreRateBonus: 23 },        // 15강
];

// 세공 승급 조건 (등급 → 다음 등급 임계값)
export interface UpgradeCondition {
  nextGrade: CreatureGrade;   // threshold 이상 → 1단계 승급
  skipGrade: CreatureGrade;   // 100% → 2단계 승급
  threshold: number;           // nextGrade에 필요한 최소 속성 평균 %
}

export const UPGRADE_CONDITIONS: Partial<Record<CreatureGrade, UpgradeCondition>> = {
  COMMON: { nextGrade: 'NORMAL', skipGrade: 'RARE', threshold: 67 },
  NORMAL: { nextGrade: 'RARE', skipGrade: 'EPIC', threshold: 71 },
  RARE: { nextGrade: 'EPIC', skipGrade: 'LEGENDARY', threshold: 79 },
};

// 속성 평균 기준 도달 가능한 등급 계산
export function getReachableGrade(startGrade: CreatureGrade, avgPct: number): CreatureGrade {
  const cond = UPGRADE_CONDITIONS[startGrade];
  if (!cond) return startGrade;
  if (avgPct >= 100) return cond.skipGrade;
  if (avgPct >= cond.threshold) return cond.nextGrade;
  return startGrade;
}

// 세공의 신 스킬 레벨별 탁월한 보석 등장 확률 (%)
// 인덱스 = 스킬 레벨 (0 = 스킬 없음)
export const GEM_GOD_RATES = [0, 0.3, 0.5, 0.7, 1.0] as const;

export const ORE_COLORS: Record<GemOreType, {
  selected: string;
  unselected: string;
  accent: string;
  border: string;
  dot: string;
  gradient: string;
}> = {
  corum: {
    selected: 'bg-[#DE9C4F] text-white border-[#DE9C4F]',
    unselected: 'hover:border-[#DE9C4F]/60 hover:bg-[#DE9C4F]/5',
    accent: 'text-[#DE9C4F]',
    border: 'border-[#DE9C4F]/30',
    dot: 'bg-[#DE9C4F]',
    gradient: 'from-[#DE9C4F]/10',
  },
  leaftone: {
    selected: 'bg-[#58CE69] text-white border-[#58CE69]',
    unselected: 'hover:border-[#58CE69]/60 hover:bg-[#58CE69]/5',
    accent: 'text-[#58CE69]',
    border: 'border-[#58CE69]/30',
    dot: 'bg-[#58CE69]',
    gradient: 'from-[#58CE69]/10',
  },
  serent: {
    selected: 'bg-[#6B9FD4] text-white border-[#6B9FD4]',
    unselected: 'hover:border-[#6B9FD4]/60 hover:bg-[#6B9FD4]/5',
    accent: 'text-[#6B9FD4]',
    border: 'border-[#6B9FD4]/30',
    dot: 'bg-[#6B9FD4]',
    gradient: 'from-[#6B9FD4]/10',
  },
};

// 감정 시 부여되는 순도+광도+강도 초기 합 평균 (startGrade별)
// 보석이 드롭될 때 세 속성이 랜덤으로 일부 채워진 상태로 시작
// 총 300을 채우기 위해 필요한 원석 수 = (300 - 초기합) / 10
export const GEM_INITIAL_ATTR_SUM: Partial<Record<CreatureGrade, number>> = {
  COMMON: 62.5,
  NORMAL: 85,
  RARE: 140,
};

export function oresPerGem(startGrade: CreatureGrade): number {
  const initialSum = GEM_INITIAL_ATTR_SUM[startGrade] ?? 0;
  return (300 - initialSum) / 10;
}

export const GRADE_LABELS: Partial<Record<CreatureGrade, string>> = {
  COMMON: 'Common',
  NORMAL: 'Normal',
  RARE: 'Rare',
  EPIC: 'Epic',
  LEGENDARY: 'Legendary',
  MYTHIC: '탁월한',
};

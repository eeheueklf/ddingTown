import { MASTER_DATA, type CraftingItemName } from './fisher';
import { BASE_PRICES as CRAFT_BASE_PRICES } from './fisher_crafts';

const alchemyBase = (name: CraftingItemName): number => Math.round((MASTER_DATA[name]?.baseValue ?? 0) * 1.3);
const craftPrice = (name: string): number => Math.round((CRAFT_BASE_PRICES[name] ?? 0) * 1.5);

export type ExplorationTier = 'C' | 'B' | 'A';

export type ExplorationItem = {
  name: string;
  min: number;
  max: number;
  defaultPrice: number;
  priceUnit: number;
};

export type ExplorationReward = {
  name: string;
  min: number;
  max: number;
  probability: number;
  tradable: boolean;
  defaultPrice: number;
};

export type ExplorationShip = {
  tier: ExplorationTier;
  label: string;
  color: string;
  ancientCoinCost: number;
  returnHoursMin: number;
  returnHoursMax: number;
  deliverySlots: number;
  rewardSlots: number;
  deliveryPool: ExplorationItem[];
  rewardPool: ExplorationReward[];
};

export const TIER_STYLES: Record<
  ExplorationTier,
  { border: string; bg: string; text: string; label: string }
> = {
  C: { border: 'border-rose-400', bg: 'bg-rose-400/10', text: 'text-rose-500', label: 'C 등급' },
  B: { border: 'border-sky-400', bg: 'bg-sky-400/10', text: 'text-sky-500', label: 'B 등급' },
  A: { border: 'border-amber-400', bg: 'bg-amber-400/10', text: 'text-amber-500', label: 'A 등급' },
};

const item = (
  name: string,
  min: number,
  max: number,
  defaultPrice: number,
  priceUnit: number = 1,
): ExplorationItem => ({ name, min, max, defaultPrice, priceUnit });

const reward = (
  name: string,
  min: number,
  max: number,
  probability: number,
  tradable: boolean,
  defaultPrice: number = 0,
): ExplorationReward => ({ name, min, max, probability, tradable, defaultPrice });

export const EXPLORATION_SHIPS: Record<ExplorationTier, ExplorationShip> = {
  C: {
    tier: 'C',
    label: 'C 등급 탐사선',
    color: 'red',
    ancientCoinCost: 4,
    returnHoursMin: 24,
    returnHoursMax: 36,
    deliverySlots: 5,
    rewardSlots: 5,
    deliveryPool: [
      item('익힌 대구', 64, 64, 127),
      item('굴 ★', 64, 64, 482),
      item('소라 ★', 64, 64, 522),
      item('문어 ★', 64, 64, 519),
      item('미역 ★', 64, 64, 482),
      item('성게 ★', 64, 64, 533),
      item('깨진 조개껍데기', 8, 16, 0),
      item('캔', 4, 8, 1442),
      item('통조림', 4, 8, 5294),
      item('비닐봉지', 4, 8, 6230),
      item('페트병', 4, 8, 1204),
      item('신발', 4, 8, 1490),
      item('금속 재활용품', 4, 8, 876),
      item('합금 재활용품', 4, 8, 3284),
      item('합성수지 재활용품', 4, 8, 3879),
      item('플라스틱 재활용품', 4, 8, 844),
      item('섬유 재활용품', 4, 8, 934),
    ],
    rewardPool: [
      reward('루키 열쇠', 1, 1, 0.15, true, 19694),
      reward('노멀 열쇠', 1, 1, 0.10, true, 62502),
      reward('하급 라이프스톤', 1, 2, 0.065, true, 14440),
      reward('광휘의 결정', 1, 2, 0.05, true, 360),
      reward('위대한 결정', 1, 2, 0.05, true, 5672),
      reward('청명한 결정', 1, 2, 0.05, true, 11838),
      reward('영롱한 결정', 1, 2, 0.05, true, 994),
      reward('화사한 결정', 1, 2, 0.05, true, 34059),
      reward('음산한 열쇠', 2, 2, 0.05, true, 6105),
      reward('스태미나 드링크 I', 1, 2, 0.04, true, 64357),
      reward('중급 라이프스톤', 1, 2, 0.04, true, 40554),
      reward('어빌리티 스톤', 1, 2, 0.03, true, 27874),
      reward('골든티켓', 1, 8, 0.03, true, 7760),
      reward('인챈트북 조각', 1, 8, 0.03, true, 6900),
      reward('작업 램프', 1, 1, 0.02, true, 95000),
      reward('모험 램프', 1, 1, 0.02, true, 73000),
      reward('상급 라이프스톤', 1, 2, 0.02, true, 79827),
      reward('스킬 프리즘', 1, 2, 0.02, true, 100000),
      reward('스킬 아크', 1, 2, 0.02, true, 104000),
      reward('스태미나 드링크 II', 1, 1, 0.01, true, 354000),
      reward('그린 일반 인챈트 캡슐', 1, 1, 0.01, true, 160000),
      reward('영생의 아쿠티스★', 16, 24, 0.01, true, alchemyBase('영생의 아쿠티스')),
      reward('크라켄의 광란체★', 16, 24, 0.01, true, alchemyBase('크라켄의 광란체')),
      reward('리바이던의 깃털★', 16, 24, 0.01, true, alchemyBase('리바이던의 깃털')),
      reward('블루 일반 인챈트 캡슐', 1, 1, 0.005, true, 498000),
      reward('봉인된 홍옥의 팔찌', 1, 1, 0.005, false),
      reward('봉인된 회복의 팔찌', 1, 1, 0.005, false),
      reward('봉인된 도약의 원반', 1, 1, 0.005, false),
      reward('봉인된 번개의 활', 1, 1, 0.005, false),
      reward('봉인된 가벼운 바람깃', 1, 1, 0.005, false),
      reward('봉인된 가벼운 도끼날', 1, 1, 0.005, false),
      reward('봉인된 완충의 양산', 1, 1, 0.005, false),
      reward('봉인된 심해의 결정', 1, 1, 0.005, false),
      reward('봉인된 은신자의 가면', 1, 1, 0.005, false),
      reward('봉인된 제사의 창', 1, 1, 0.005, false),
      reward('봉인된 밤의 반지', 1, 1, 0.005, false),
      reward('봉인된 선조의 검', 1, 1, 0.005, false),
    ],
  },

  B: {
    tier: 'B',
    label: 'B 등급 탐사선',
    color: 'blue',
    ancientCoinCost: 7,
    returnHoursMin: 36,
    returnHoursMax: 48,
    deliverySlots: 5,
    rewardSlots: 5,
    deliveryPool: [
      item('익힌 새우', 64, 64, 39000, 64),
      item('익힌 도미', 64, 64, 55000, 64),
      item('익힌 청어', 64, 64, 40000, 64),
      item('농어', 64, 64, 9000, 64),
      item('금붕어', 64, 64, 30000, 64),
      item('익힌 연어', 64, 64, 0, 64),
      item('굴 ★★', 64, 64, 1448),
      item('소라 ★★', 64, 64, 1535),
      item('문어 ★★', 64, 64, 1530),
      item('미역 ★★', 64, 64, 1623),
      item('성게 ★★', 64, 64, 1475),
      item('깨진 조개껍데기', 16, 24, 0),
      item('노란빛 진주', 2, 4, 42750),
      item('푸른빛 진주', 2, 4, 99750),
      item('청록빛 진주', 2, 4, 213750),
      item('조개껍데기 브로치', 1, 2, craftPrice('조개껍데기 브로치')),
      item('푸른 향수병', 1, 2, craftPrice('푸른 향수병')),
      item('자개 손거울', 1, 2, craftPrice('자개 손거울')),
    ],
    rewardPool: [
      reward('루키 열쇠', 2, 2, 0.102, true, 19694),
      reward('스태미나 드링크 I', 1, 1, 0.10, true, 64357),
      reward('어빌리티 스톤', 1, 3, 0.10, true, 27874),
      reward('일일 의뢰 리롤권', 1, 1, 0.08, true, 30000),
      reward('주간 의뢰 리롤권', 1, 1, 0.08, true, 32000),
      reward('노멀 열쇠', 2, 2, 0.08, true, 62502),
      reward('스킬 프리즘', 1, 3, 0.04, true, 100000),
      reward('스킬 아크', 1, 3, 0.04, true, 104000),
      reward('해구의 파동 코어★★', 10, 15, 0.03, true, alchemyBase('해구의 파동 코어')),
      reward('침묵의 심해 비약★★', 10, 15, 0.03, true, alchemyBase('침묵의 심해 비약')),
      reward('청해룡의 날개★★', 10, 15, 0.03, true, alchemyBase('청해룡의 날개')),
      reward('스태미나 드링크 II', 1, 1, 0.02, true, 354000),
      reward('상급 특수 인챈트 캡슐', 1, 1, 0.01, true, 283000),
      reward('스태미나 드링크 III', 1, 1, 0.01, true, 853000),
      reward('봉인된 맑은 생명의 조각', 1, 1, 0.01, false),
      reward('봉인된 재생의 백합', 1, 1, 0.01, false),
      reward('봉인된 경쾌한 새 친구', 1, 1, 0.01, false),
      reward('봉인된 심해의 삼지창', 1, 1, 0.01, false),
      reward('봉인된 속행의 묘약', 1, 1, 0.01, false),
      reward('봉인된 영혼의 도끼', 1, 1, 0.01, false),
      reward('봉인된 분홍 나비 날개', 1, 1, 0.01, false),
      reward('봉인된 해류의 투구', 1, 1, 0.01, false),
      reward('친수성 인챈트북 (30%)', 1, 1, 0.01, true, 79000),
      reward('물갈퀴 인챈트북 (30%)', 1, 1, 0.01, true, 100000),
      reward('가벼운 착지 인챈트북 (30%)', 1, 1, 0.01, true, 94000),
      reward('호흡 인챈트북 (30%)', 1, 1, 0.01, true, 103000),
      reward('영혼 가속 인챈트북 (30%)', 1, 1, 0.01, true, 100000),
      reward('신속한 잠행 인챈트북 (30%)', 1, 1, 0.01, true, 91000),
      reward('약탈 인챈트북 (30%)', 1, 1, 0.01, true, 200000),
      reward('섬세한 손길 인챈트북 (30%)', 1, 1, 0.01, true, 490000),
      reward('발화 인챈트북 (20%)', 1, 1, 0.01, true, 471000),
      reward('강타 인챈트북 (70%)', 1, 1, 0.01, true, 554000),
      reward('수선 인챈트북 (30%)', 1, 1, 0.01, true, 863000),
      reward('좀비 인챈트북 (10%)', 1, 1, 0.01, true, 1780000),
      reward('스켈레톤 인챈트북 (10%)', 1, 1, 0.01, true, 1230000),
      reward('거미 인챈트북 (10%)', 1, 1, 0.01, true, 1400000),
      reward('크리퍼 인챈트북 (10%)', 1, 1, 0.01, true, 2466000),
      reward('봉인된 해풍의 나비', 1, 1, 0.003, false),
      reward('봉인된 추락한 날개의 편린', 1, 1, 0.003, false),
      reward('봉인된 설계자의 서신', 1, 1, 0.003, false),
      reward('봉인된 건축용 톱날', 1, 1, 0.003, false),
      reward('봉인된 건축가의 가방', 1, 1, 0.003, false),
      reward('봉인된 고대의 계단', 1, 1, 0.003, false),
    ],
  },

  A: {
    tier: 'A',
    label: 'A 등급 탐사선',
    color: 'gold',
    ancientCoinCost: 15,
    returnHoursMin: 48,
    returnHoursMax: 60,
    deliverySlots: 5,
    rewardSlots: 5,
    deliveryPool: [
      item('굴 ★★★', 64, 64, 3300),
      item('소라 ★★★', 64, 64, 3512),
      item('문어 ★★★', 64, 64, 3766),
      item('미역 ★★★', 64, 64, 3533),
      item('성게 ★★★', 64, 64, 3467),
      item('깨진 조개껍데기', 24, 32, 0),
      item('복어', 8, 16, 449),
      item('열대어', 4, 8, 202),
      item('분홍빛 진주', 1, 2, 356250),
      item('보라빛 진주', 1, 2, 498750),
      item('흑진주', 1, 1, 1425000),
      item('분홍 헤어핀', 1, 1, craftPrice('분홍 헤어핀')),
      item('자개 부채', 1, 1, craftPrice('자개 부채')),
      item('흑진주 시계', 1, 1, craftPrice('흑진주 시계')),
    ],
    rewardPool: [
      reward('어빌리티 스톤', 5, 8, 0.15, true, 27874),
      reward('스킬 프리즘', 2, 4, 0.1225, true, 100000),
      reward('일일 의뢰 리롤권', 1, 2, 0.10, true, 30000),
      reward('주간 의뢰 리롤권', 1, 2, 0.10, true, 32000),
      reward('스킬 아크 (x10)', 1, 1, 0.0995, true, 1040000),
      reward('아쿠아 펄스 파편★★★', 10, 13, 0.0605, true, alchemyBase('아쿠아 펄스 파편')),
      reward('나우틸러스의 손★★★', 10, 13, 0.0605, true, alchemyBase('나우틸러스의 손')),
      reward('무저의 척추★★★', 10, 13, 0.0605, true, alchemyBase('무저의 척추')),
      reward('블루 일반 인챈트 캡슐', 1, 1, 0.036, true, 498000),
      reward('전설 열쇠', 1, 1, 0.02, true, 667000),
      reward('스태미나 드링크 IV', 1, 1, 0.02, true, 1444000),
      reward('파쇄 인챈트북 (10%)', 1, 1, 0.0125, true, 2688000),
      reward('초목 인챈트북 (10%)', 1, 1, 0.0125, true, 2313000),
      reward('해류 인챈트북 (10%)', 1, 1, 0.0125, true, 2315000),
      reward('신화 열쇠', 1, 1, 0.01, true, 1310000),
      reward('스태미나 드링크 V', 1, 1, 0.01, true, 2556000),
      reward('신화 특수 인챈트 캡슐', 1, 1, 0.01, true, 704000),
      reward('상급 효율 인챈트북 (10%)', 1, 1, 0.005, true, 4694000),
      reward('상급 행운 인챈트북 (10%)', 1, 1, 0.005, true, 2564000),
      reward('상급 보호 인챈트북 (10%)', 1, 1, 0.005, true, 210000),
      reward('상급 날카로움 인챈트북 (10%)', 1, 1, 0.005, true, 468000),
      reward('가속화 인챈트북 (20%)', 1, 1, 0.005, true, 3713000),
      reward('투시 인챈트북 (20%)', 1, 1, 0.005, true, 936000),
      reward('서두름 인챈트북 (20%)', 1, 1, 0.005, true, 3989000),
      reward('견고함 인챈트북 (20%)', 1, 1, 0.005, true, 3500000),
      reward('노련한 손길 인챈트북 (20%)', 1, 1, 0.005, true, 2177000),
      reward('제련의 손길 인챈트북 (20%)', 1, 1, 0.005, true, 3280000),
      reward('상급 약탈 인챈트북 (20%)', 1, 1, 0.005, true, 7822000),
      reward('상급 미끼 인챈트북 (20%)', 1, 1, 0.005, true, 3909000),
      reward('봉인된 활강의 영약', 1, 1, 0.005, true, 969000),
      reward('봉인된 거인의 여신상', 1, 1, 0.005, true, 1902000),
      reward('봉인된 불가사의한 상자', 1, 1, 0.005, true, 4132000),
      reward('봉인된 소중한 귀걸이', 1, 1, 0.005, true, 14709000),
      reward('봉인된 지혜의 고서', 1, 1, 0.005, true, 2906000),
      reward('봉인된 천상의 성배', 1, 1, 0.005, true, 8836000),
      reward('정교한 각인석 보급품', 1, 1, 0.004, false),
      reward('겉날개', 1, 1, 0.003, true, 4284000),
      reward('[캡틴anchor] 칭호 획득권 (30일)', 1, 1, 0.003, true),
      reward('[아쿠아블루] 닉네임 색상 획득권 (30일)', 1, 1, 0.003, true),
    ],
  },
};

export const EXPLORATION_TIERS: readonly ExplorationTier[] = ['C', 'B', 'A'] as const;

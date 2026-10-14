export const HUNTER_SKILL_DATA = {
  // [아일랜드] 사냥학개론 (경험치 증가 %)
  HUNT_STUDY: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 1 },
    { lv: 2, point: 2, gold: 10000, stone: 4, effect: 2 },
    { lv: 3, point: 5, gold: 25000, stone: 10, effect: 3 },
    { lv: 4, point: 10, gold: 100000, stone: 20, effect: 5 },
    { lv: 5, point: 25, gold: 400000, stone: 50, effect: 7 },
    { lv: 6, point: 30, gold: 2000000, stone: 60, effect: 9 },
    { lv: 7, point: 50, gold: 5000000, stone: 100, effect: 15 },
  ],

  // [아일랜드] 끝까지 간다! (초식 동물 최대 콤보 수)
  COMBO_MAX: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 5 },
    { lv: 2, point: 15, gold: 150000, stone: 30, effect: 7 },
    { lv: 3, point: 50, gold: 1000000, stone: 100, effect: 10 },
    { lv: 4, point: 70, gold: 10000000, stone: 140, effect: 15 },
    { lv: 5, point: 100, gold: 15000000, stone: 200, effect: 20 },
  ],

  // [아일랜드] 값어치 증명 (영혼 판매가 증가 %)
  SOUL_PRICE: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 5 },
    { lv: 2, point: 3, gold: 15000, stone: 6, effect: 7 },
    { lv: 3, point: 5, gold: 200000, stone: 10, effect: 10 },
    { lv: 4, point: 30, gold: 1000000, stone: 60, effect: 20 },
    { lv: 5, point: 60, gold: 5000000, stone: 120, effect: 30 },
    { lv: 6, point: 80, gold: 7000000, stone: 160, effect: 50 },
  ],

  // [야생] 야수의 심장 (몬스터 사냥 시 심장 추가 드롭 확률 %)
  BEAST_HEART: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 1, amt: 1 },
    { lv: 2, point: 3, gold: 10000, stone: 6, effect: 2, amt: 1 },
    { lv: 3, point: 7, gold: 25000, stone: 14, effect: 3, amt: 1 },
    { lv: 4, point: 15, gold: 75000, stone: 30, effect: 4, amt: 1 },
    { lv: 5, point: 40, gold: 500000, stone: 80, effect: 5, amt: 1 },
    { lv: 6, point: 100, gold: 5000000, stone: 200, effect: 7, amt: 2 },
    { lv: 7, point: 150, gold: 7000000, stone: 300, effect: 10, amt: 2 },
  ],

  // [아일랜드] 흐름 유지 (콤보 유지 시간 초)
  COMBO_TIME: [
    { lv: 1, point: 1, gold: 10000, stone: 2, effect: 3.5 },
    { lv: 2, point: 3, gold: 30000, stone: 6, effect: 4 },
    { lv: 3, point: 7, gold: 50000, stone: 14, effect: 4.5 },
    { lv: 4, point: 15, gold: 300000, stone: 30, effect: 5 },
    { lv: 5, point: 30, gold: 1000000, stone: 60, effect: 5.5 },
    { lv: 6, point: 50, gold: 2000000, stone: 100, effect: 6 },
    { lv: 7, point: 60, gold: 3000000, stone: 120, effect: 15 },
    { lv: 8, point: 70, gold: 5000000, stone: 140, effect: 30 },
    { lv: 9, point: 80, gold: 10000000, stone: 160, effect: 60 },
    { lv: 10, point: 100, gold: 15000000, stone: 200, effect: 120 },
  ],

  // [아일랜드] 누구보다 빠르게 (콤보 시 신속 부여 시간 초)
  SPEED_BUFF: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 1 },
    { lv: 2, point: 3, gold: 10000, stone: 6, effect: 1.5 },
    { lv: 3, point: 7, gold: 25000, stone: 14, effect: 2 },
    { lv: 4, point: 50, gold: 250000, stone: 100, effect: 2.5 },
    { lv: 5, point: 100, gold: 500000, stone: 200, effect: 3 },
    { lv: 6, point: 150, gold: 7000000, stone: 300, effect: 4 },
    { lv: 7, point: 200, gold: 12500000, stone: 400, effect: 5 },
  ],

  // [아일랜드] 추가 손질 (초식 동물 전리품 추가 드롭 확률 %)
  LOOT_DROP: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 1, amt: 1 },
    { lv: 2, point: 3, gold: 10000, stone: 6, effect: 2, amt: 1 },
    { lv: 3, point: 7, gold: 25000, stone: 14, effect: 3, amt: 1 },
    { lv: 4, point: 15, gold: 75000, stone: 30, effect: 4, amt: 1 },
    { lv: 5, point: 40, gold: 500000, stone: 80, effect: 5, amt: 1 },
    { lv: 6, point: 100, gold: 5000000, stone: 200, effect: 7, amt: 2 },
    { lv: 7, point: 150, gold: 7000000, stone: 300, effect: 10, amt: 2 },
  ],

  // [아일랜드] 고속 영혼 가공기 (영혼 가공 시설 제작 시간 감소 %)
  SOUL_CRAFT_TIME: [
    { lv: 1, point: 10, gold: 5000, stone: 20, effect: 10 },
    { lv: 2, point: 30, gold: 1000000, stone: 60, effect: 30 },
    { lv: 3, point: 50, gold: 3000000, stone: 100, effect: 40 },
    { lv: 4, point: 70, gold: 5000000, stone: 140, effect: 60 },
    { lv: 5, point: 100, gold: 7000000, stone: 200, effect: 80 },
  ],

  // [아일랜드] 남들과는 다르게 (콤보 활성화 시 전리품 추가 드롭 확률 %)
  COMBO_LOOT: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 3 },
    { lv: 2, point: 3, gold: 10000, stone: 6, effect: 5 },
    { lv: 3, point: 7, gold: 25000, stone: 14, effect: 7 },
    { lv: 4, point: 50, gold: 250000, stone: 100, effect: 10 },
    { lv: 5, point: 100, gold: 500000, stone: 200, effect: 15 },
    { lv: 6, point: 150, gold: 7000000, stone: 300, effect: 20 },
    { lv: 7, point: 200, gold: 12500000, stone: 400, effect: 30 },
  ],

  // [아일랜드] 변종 개체 (사냥 시 영혼 추가 드롭 확률 %)
  SOUL_DROP: [
    { lv: 1, point: 1, gold: 10000, stone: 2, effect: 1 },
    { lv: 2, point: 3, gold: 30000, stone: 6, effect: 2 },
    { lv: 3, point: 7, gold: 50000, stone: 14, effect: 3 },
    { lv: 4, point: 10, gold: 300000, stone: 20, effect: 4 },
    { lv: 5, point: 20, gold: 700000, stone: 40, effect: 5 },
    { lv: 6, point: 35, gold: 1000000, stone: 70, effect: 6 },
    { lv: 7, point: 70, gold: 2000000, stone: 140, effect: 7 },
    { lv: 8, point: 100, gold: 3000000, stone: 200, effect: 8 },
    { lv: 9, point: 120, gold: 5000000, stone: 240, effect: 9 },
    { lv: 10, point: 150, gold: 7000000, stone: 300, effect: 15 },
  ],

  // [아일랜드] 가공실 증설 (영혼 가공 시설 대기 슬롯)
  SOUL_CRAFT_SLOT: [
    { lv: 1, point: 10, gold: 10000, stone: 20, effect: 5 },
    { lv: 2, point: 30, gold: 500000, stone: 60, effect: 6 },
    { lv: 3, point: 50, gold: 1000000, stone: 100, effect: 7 },
    { lv: 4, point: 70, gold: 3000000, stone: 140, effect: 8 },
    { lv: 5, point: 100, gold: 5000000, stone: 200, effect: 9 },
  ],

  // [아일랜드] 피 냄새가 나 (초식 동물 사냥 시 육식 동물 등장 확률 %)
  PREDATOR_SPAWN: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 3 },
    { lv: 2, point: 30, gold: 1000000, stone: 60, effect: 7 },
    { lv: 3, point: 50, gold: 5000000, stone: 100, effect: 10 },
  ],

  // [아일랜드] 검증된 방식 (수상한 각인석 조사 성공 확률 %)
  ENGRAVE_SUCCESS: [
    { lv: 1, point: 30, gold: 1000000, stone: 60, effect: 35 },
    { lv: 2, point: 50, gold: 5000000, stone: 100, effect: 40 },
    { lv: 3, point: 100, gold: 10000000, stone: 200, effect: 45 },
    { lv: 4, point: 250, gold: 15000000, stone: 500, effect: 50 },
  ],

  // [아일랜드] 상태 좋네! (포획물 판매가 증가 %)
  CAPTURE_PRICE: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 5 },
    { lv: 2, point: 3, gold: 15000, stone: 6, effect: 7 },
    { lv: 3, point: 5, gold: 200000, stone: 10, effect: 10 },
    { lv: 4, point: 50, gold: 3000000, stone: 100, effect: 20 },
    { lv: 5, point: 80, gold: 7000000, stone: 160, effect: 30 },
    { lv: 6, point: 100, gold: 10000000, stone: 200, effect: 50 },
  ],

  // [아일랜드] 넌 내 거야! (육식 동물 덫 포획 성공 확률 %)
  TRAP_SUCCESS: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 12 },
    { lv: 2, point: 35, gold: 300000, stone: 10, effect: 15 },
    { lv: 3, point: 10, gold: 1000000, stone: 20, effect: 17 },
    { lv: 4, point: 50, gold: 3000000, stone: 100, effect: 20 },
    { lv: 5, point: 100, gold: 5000000, stone: 200, effect: 25 },
    { lv: 6, point: 150, gold: 7000000, stone: 300, effect: 30 },
  ],

  // [아일랜드] 언제까지 기다려? (포획물 납품 대금 지급 시간 감소 %)
  PAYMENT_TIME: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 10 },
    { lv: 2, point: 5, gold: 300000, stone: 10, effect: 20 },
    { lv: 3, point: 30, gold: 3000000, stone: 60, effect: 30 },
    { lv: 4, point: 70, gold: 5000000, stone: 140, effect: 50 },
    { lv: 5, point: 90, gold: 7000000, stone: 180, effect: 70 },
  ],

  // [아일랜드] 원혼 사냥꾼 (원혼 판매가 증가 %)
  WRAITH_PRICE: [
    { lv: 1, point: 1, gold: 10000, stone: 2, effect: 1 },
    { lv: 2, point: 2, gold: 25000, stone: 4, effect: 2 },
    { lv: 3, point: 5, gold: 50000, stone: 10, effect: 3 },
    { lv: 4, point: 7, gold: 250000, stone: 14, effect: 4 },
    { lv: 5, point: 10, gold: 500000, stone: 20, effect: 5 },
    { lv: 6, point: 15, gold: 700000, stone: 30, effect: 6 },
    { lv: 7, point: 25, gold: 1000000, stone: 50, effect: 10 },
    { lv: 8, point: 30, gold: 2000000, stone: 60, effect: 15 },
    { lv: 9, point: 40, gold: 5000000, stone: 80, effect: 30 },
    { lv: 10, point: 50, gold: 7000000, stone: 100, effect: 50 },
  ],

  // [세레니티] 섬세한 손질 (육실 동물 공격 시 동물이 죽지 않는 확률 %)
  DELICATE_HANDLING: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 20 },
    { lv: 2, point: 5, gold: 300000, stone: 10, effect: 40 },
    { lv: 3, point: 30, gold: 3000000, stone: 60, effect: 60 },
    { lv: 4, point: 70, gold: 5000000, stone: 140, effect: 80 },
    { lv: 5, point: 90, gold: 7000000, stone: 180, effect: 100 },
  ],

  // [세레니티] 맹수 대량 입고 (수렵꾼 판매 대기 슬롯 개)
  BEAST_STOCK: [
    { lv: 1, point: 10, gold: 10000, stone: 20, effect: 2 },
    { lv: 2, point: 30, gold: 3000000, stone: 60, effect: 3 },
    { lv: 3, point: 50, gold: 5000000, stone: 100, effect: 4 },
    { lv: 4, point: 70, gold: 7000000, stone: 140, effect: 5 },
  ],

  // [아일랜드] 일격필살 (세레니티 공룡 즉시 처형 확률 %)
  INSTA_KILL: [
    { lv: 1, point: 10, gold: 1000000, stone: 20, effect: 1 },
    { lv: 2, point: 15, gold: 2000000, stone: 30, effect: 3 },
    { lv: 3, point: 30, gold: 4000000, stone: 60, effect: 5 },
  ],

  // [세레니티] 현상금 사냥꾼 (초식 동물 사냥 시 혼이 깃든 가죽 드롭 확률 %)
  BOUNTY_HUNTER: [
    { lv: 1, point: 5, gold: 50000, stone: 10, effect: 4 },
    { lv: 2, point: 10, gold: 700000, stone: 20, effect: 5 },
    { lv: 3, point: 20, gold: 1000000, stone: 40, effect: 6 },
    { lv: 4, point: 30, gold: 2000000, stone: 60, effect: 8 },
    { lv: 5, point: 50, gold: 3500000, stone: 100, effect: 10 },
  ],

  // [세레니티] 장인의 품격 (영혼 명품 판매가 증가 %)
  CRAFTSMAN_DIGNITY: [
    { lv: 1, point: 1, gold: 10000, stone: 2, effect: 1 },
    { lv: 2, point: 3, gold: 30000, stone: 6, effect: 2 },
    { lv: 3, point: 7, gold: 50000, stone: 14, effect: 3 },
    { lv: 4, point: 10, gold: 300000, stone: 20, effect: 4 },
    { lv: 5, point: 20, gold: 500000, stone: 40, effect: 5 },
    { lv: 6, point: 30, gold: 1000000, stone: 60, effect: 6 },
    { lv: 7, point: 45, gold: 2000000, stone: 90, effect: 10 },
    { lv: 8, point: 60, gold: 5000000, stone: 120, effect: 15 },
    { lv: 9, point: 80, gold: 7000000, stone: 160, effect: 30 },
  ],

  // [세레니티] 원터치 모래 (솔을 든 채로 쉬프트 우클릭 시 수상한 모래 조사 즉시 완료)
  ONE_TOUCH_SAND: [
    { lv: 1, point: 100, gold: 10000000, stone: 200, effect: 1 },
  ],

  // [세레니티] 널 위해 준비했어 (하루 수렵꾼 호감도 아이템 개수)
  GIFT_READY: [
    { lv: 1, point: 25, gold: 2500000, stone: 50, effect: 4 },
    { lv: 2, point: 50, gold: 4500000, stone: 100, effect: 5 },
  ],
};

// ────────────────────────────────────────────────────────────────
// 세이지 대검 강화 레벨별 사냥 드랍 (강화 1-15)
// lootDrops: 초식 동물 사냥 시 전리품 기본 드랍 개수
// fragmentChance: 각인석 조각 드랍 확률 %
// sandChance: 수상한 모래 드랍 확률 %
// ────────────────────────────────────────────────────────────────
export const SWORD_DATA = [
  { level: 1, lootDrops: 1, fragmentChance: 2, sandChance: 0 },
  { level: 2, lootDrops: 2, fragmentChance: 5, sandChance: 0 },
  { level: 3, lootDrops: 2, fragmentChance: 5, sandChance: 0 },
  { level: 4, lootDrops: 2, fragmentChance: 7, sandChance: 0 },
  { level: 5, lootDrops: 3, fragmentChance: 7, sandChance: 0 },
  { level: 6, lootDrops: 3, fragmentChance: 9, sandChance: 0 },
  { level: 7, lootDrops: 3, fragmentChance: 9, sandChance: 0 },
  { level: 8, lootDrops: 4, fragmentChance: 12, sandChance: 0 },
  { level: 9, lootDrops: 4, fragmentChance: 12, sandChance: 3 },
  { level: 10, lootDrops: 6, fragmentChance: 17, sandChance: 3 },
  { level: 11, lootDrops: 6, fragmentChance: 17, sandChance: 3 },
  { level: 12, lootDrops: 7, fragmentChance: 22, sandChance: 4 },
  { level: 13, lootDrops: 7, fragmentChance: 22, sandChance: 4 },
  { level: 14, lootDrops: 8, fragmentChance: 27, sandChance: 5 },
  { level: 15, lootDrops: 10, fragmentChance: 32, sandChance: 5 },
] as const;

// 혼이 깃든 가죽 희귀도 → 영혼 명품(가죽 명품) 등급 매핑
export const LEATHER_TIERS = [
  { rarity: '고독한', grade: 'NORMAL', rate: 0.40, price: 35000 },
  { rarity: '신비한', grade: 'RARE', rate: 0.30, price: 38000 },
  { rarity: '활기찬', grade: 'EPIC', rate: 0.15, price: 70000 },
  { rarity: '특이한', grade: 'LEGENDARY', rate: 0.10, price: 105000 },
  { rarity: '화끈한', grade: 'MYTHIC', rate: 0.05, price: 210000 },
] as const;

// 명품 1개 제작당 소모되는 초식 전리품 (반짝 광택제 32 + 장인 인증 도장 32)
export const LOOT_PER_LEATHER = 64;

// ────────────────────────────────────────────────────────────────
// 수렵꾼 호감도 등 스킬트리 외부 progression effect per level (index = level, 0 = 미보유)
// ────────────────────────────────────────────────────────────────
// 흔적 추적: 추가 육식 동물 소환 알 드랍 확률 %
export const TRAIL_TRACK_RATES = [0, 1, 2, 3, 4, 5];
// 조각 탐색: 각인석 조각 드랍 확률 bonus %
export const FRAGMENT_SEARCH_BONUSES = [0, 1, 3, 5];
// 조각 공명: 공명 발동 확률 %
export const FRAGMENT_RESONANCE_RATES = [0, 0.5, 1.0, 1.5, 2.0, 3.0];
// 모래 탐색: 수상한 모래 드랍 확률 bonus %
export const SAND_SEARCH_BONUSES = [0, 1, 2, 3];
// 전리품 행운: 추가 전리품 드랍 확률 %
export const LOOT_LUCK_RATES = [0, 25, 50, 75, 100];
// 사냥꾼 룰렛: 주사위 등장 확률 %
export const HUNTER_ROULETTE_RATES = [0, 1, 2, 3, 4, 5];

// ────────────────────────────────────────────────────────────────
// 스킬트리 effect를 lv0(기본값) 포함 배열로 변환
// → HUNTER_SKILL_DATA가 단일 진실 소스가 되도록 derived
// ────────────────────────────────────────────────────────────────
const withBase = <K extends keyof typeof HUNTER_SKILL_DATA>(base: number, key: K): number[] =>
  [base, ...HUNTER_SKILL_DATA[key].map((d) => d.effect)];

// 피 냄새가 나: 육식 동물 등장 확률 %
export const PREDATOR_SPAWN_RATES = withBase(0, 'PREDATOR_SPAWN');
// 상태 좋네!: 포획물 판매가 증가 %
export const CAPTURE_PRICE_BONUSES = withBase(0, 'CAPTURE_PRICE');
// 검증된 방식: 각인석 조사 성공 확률 % (lv0 base 30%)
export const ENGRAVE_SUCCESS_RATES = withBase(30, 'ENGRAVE_SUCCESS');
// 원혼 사냥꾼: 원혼 판매가 증가 %
export const WRAITH_PRICE_BONUSES = withBase(0, 'WRAITH_PRICE');
// 변종 개체: 영혼 추가 드랍 확률 %
export const VARIANT_SOUL_RATES = withBase(0, 'SOUL_DROP');
// 넌 내 거야!: 덫 포획 성공 확률 % (lv0 base 10%)
export const TRAP_SUCCESS_RATES = withBase(10, 'TRAP_SUCCESS');
// 현상금 사냥꾼: 혼이 깃든 가죽 드랍 확률 % (lv0 base 3%)
export const BOUNTY_HIDE_RATES = withBase(3, 'BOUNTY_HUNTER');
// 장인의 품격: 영혼 명품 판매가 증가 %
export const CRAFTSMAN_DIGNITY_BONUSES = withBase(0, 'CRAFTSMAN_DIGNITY');

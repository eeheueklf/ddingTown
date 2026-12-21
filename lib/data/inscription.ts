// 각인 시스템 전체 데이터
import { cdn } from '@/lib/utils/cdn'

// ── 타입 ──────────────────────────────────────────────────────────────────

export type StoneGrade = 'rough' | 'neat' | 'precise';
export type InscriptionGrade = 'Normal' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic';
export type ToolGrade = 'Normal' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic';

// ── 각인석 등급별 성공률 & 루비 비용 ─────────────────────────────────────

export const STONE_STATS = {
  rough: { label: '투박한', successRate: 0.10, ruby: 3 },
  neat: { label: '단정한', successRate: 0.20, ruby: 5 },
  precise: { label: '정교한', successRate: 0.30, ruby: 7 },
} as const;

export const STONE_GRADES: StoneGrade[] = ['rough', 'neat', 'precise'];

// ── 각인 골드 비용 (도구 등급 × 각인석 등급) ──────────────────────────────

export const INSCRIPTION_GOLD = {
  Normal: { rough: 32_000, neat: 65_000, precise: 100_000 },
  Rare: { rough: 100_000, neat: 200_000, precise: 300_000 },
  Epic: { rough: 230_000, neat: 460_000, precise: 700_000 },
  Legendary: { rough: 500_000, neat: 1_000_000, precise: 1_500_000 },
  Mythic: { rough: 1_000_000, neat: 2_000_000, precise: 3_000_000 },
} as const;

// ── 각인 레벨별 영혼 계약서 필요 수량 (인덱스 = 각인 레벨) ────────────────

export const CONTRACT_REQUIRED = [0, 5, 10, 15, 20, 25] as const;

export const SOUL_CONTRACT_PRICE = 26_000;

// ── 직업별 영혼 계약서 이름 ─────────────────────────────────────────────

export const SOUL_CONTRACT = {
  farmer: '번영의 영혼 계약서',
  miner: '파쇄의 영혼 계약서',
  fisher: '만조의 영혼 계약서',
  hunter: '정복의 영혼 계약서',
} as const;

// ── 메타데이터 타입 ────────────────────────────────────────────────────

export interface InscriptionMeta {
  name: string;
  icon: string;
  image: string;
  grade: InscriptionGrade;
  desc: string;
}

// ── 세이지 괭이 (Farmer) ──────────────────────────────────────────────────
// effect 단위: 채집력/속도/확률은 %, 빠른 농부는 신속 레벨(1~5)

export const FARMER_ENGRAVING = {
  // 🌱 채집 강화 — 채집력 +effect%
  HARVEST_BOOST: [
    { lv: 1, effect: 15, minEnhance: 5 },
    { lv: 2, effect: 25, minEnhance: 7 },
    { lv: 3, effect: 40, minEnhance: 9 },
  ],
  // ⚡ 채집 가속 — 채집 속도 +effect%
  HARVEST_SPEED: [
    { lv: 1, effect: 10, minEnhance: 3 },
    { lv: 2, effect: 15, minEnhance: 5 },
    { lv: 3, effect: 30, minEnhance: 7 },
  ],
  // 🫘 씨앗 행운 — 작물 채집 시 effect% 확률로 씨앗 2개 추가
  SEED_LUCK: [
    { lv: 1, effect: 25, minEnhance: 5 },
    { lv: 2, effect: 50, minEnhance: 7 },
    { lv: 3, effect: 75, minEnhance: 9 },
    { lv: 4, effect: 100, minEnhance: 11 },
  ],
  // 🍏 과일 행운 — 과일 채집 시 effect% 확률로 과일 1개 추가
  FRUIT_LUCK: [
    { lv: 1, effect: 25, minEnhance: 5 },
    { lv: 2, effect: 50, minEnhance: 7 },
    { lv: 3, effect: 75, minEnhance: 9 },
    { lv: 4, effect: 100, minEnhance: 11 },
  ],
  // ⚡ 과일 가속 — 과일 채집 시간 -effect%
  FRUIT_SPEED: [
    { lv: 1, effect: 20, minEnhance: 3 },
    { lv: 2, effect: 40, minEnhance: 5 },
    { lv: 3, effect: 70, minEnhance: 7 },
  ],
  // 🫘 원두 행운 — 두더지 처치 시 effect% 확률로 원두 2개 추가
  BEAN_LUCK: [
    { lv: 1, effect: 25, minEnhance: 5 },
    { lv: 2, effect: 50, minEnhance: 7 },
    { lv: 3, effect: 75, minEnhance: 9 },
    { lv: 4, effect: 100, minEnhance: 11 },
  ],
  // 👟 빠른 농부 — 신속 effect 레벨 부여
  SWIFT_FARMER: [
    { lv: 1, effect: 1, minEnhance: 9 },
    { lv: 2, effect: 2, minEnhance: 9 },
    { lv: 3, effect: 3, minEnhance: 11 },
    { lv: 4, effect: 4, minEnhance: 11 },
    { lv: 5, effect: 5, minEnhance: 13 },
  ],
  // 📦 작물 상자 — 작물 채집 시 effect% 확률로 작물 상자 등장
  CROP_BOX: [
    { lv: 1, effect: 1, minEnhance: 7 },
    { lv: 2, effect: 2, minEnhance: 7 },
    { lv: 3, effect: 3, minEnhance: 9 },
    { lv: 4, effect: 4, minEnhance: 9 },
    { lv: 5, effect: 5, minEnhance: 11 },
  ],
  // 🍎 과일 바구니 — 과일 채집 시 effect% 확률로 과일 바구니 등장
  FRUIT_BASKET: [
    { lv: 1, effect: 3, minEnhance: 9 },
    { lv: 2, effect: 6, minEnhance: 9 },
    { lv: 3, effect: 9, minEnhance: 11 },
    { lv: 4, effect: 12, minEnhance: 11 },
    { lv: 5, effect: 15, minEnhance: 13 },
  ],
  // 🌠 유성 낙하 — 작물 채집 시 effect% 확률로 유성 낙하
  METEOR_FALL: [
    { lv: 1, effect: 2, minEnhance: 9 },
    { lv: 2, effect: 4, minEnhance: 9 },
    { lv: 3, effect: 6, minEnhance: 11 },
    { lv: 4, effect: 8, minEnhance: 11 },
    { lv: 5, effect: 10, minEnhance: 13 },
  ],
  // 🎲 농부 룰렛 — 작물 채집 시 effect% 확률로 주사위 등장
  FARMER_ROULETTE: [
    { lv: 1, effect: 1, minEnhance: 5 },
    { lv: 2, effect: 2, minEnhance: 5 },
    { lv: 3, effect: 3, minEnhance: 7 },
    { lv: 4, effect: 4, minEnhance: 7 },
    { lv: 5, effect: 5, minEnhance: 9 },
  ],
  // ✨ 금 가루 탐색 — 금 가루 획득 확률 +effect%
  GOLD_DUST_SEARCH: [
    { lv: 1, effect: 1, minEnhance: 7 },
    { lv: 2, effect: 2, minEnhance: 9 },
    { lv: 3, effect: 3, minEnhance: 11 },
    { lv: 4, effect: 5, minEnhance: 13 },
  ],
  // 💧 이슬 탐색 — 향기로운 이슬 획득 확률 +effect%
  DEW_SEARCH: [
    { lv: 1, effect: 0.1, minEnhance: 7 },
    { lv: 2, effect: 0.4, minEnhance: 9 },
    { lv: 3, effect: 0.7, minEnhance: 11 },
    { lv: 4, effect: 1, minEnhance: 13 },
  ],
} as const;

export const FARMER_INSCRIPTION_META: Record<keyof typeof FARMER_ENGRAVING, InscriptionMeta> = {
  HARVEST_BOOST: { name: '채집 강화', icon: '🌱', image: cdn('/img/shared/enchant_icon/engraving/soulbound.png'), grade: 'Rare', desc: '도구의 채집력이 증가합니다.' },
  HARVEST_SPEED: { name: '채집 가속', icon: '⚡', image: cdn('/img/shared/enchant_icon/engraving/bunny_hop.png'), grade: 'Normal', desc: '도구의 채집 속도가 증가합니다.' },
  SEED_LUCK: { name: '씨앗 행운', icon: '🫘', image: cdn('/img/shared/enchant_icon/engraving/replanter.png'), grade: 'Legendary', desc: '일정 확률로 추가 씨앗을 얻습니다.' },
  FRUIT_LUCK: { name: '과일 행운', icon: '🍏', image: cdn('/img/shared/enchant_icon/engraving/replanter.png'), grade: 'Rare', desc: '일정 확률로 추가 과일을 얻습니다.' },
  FRUIT_SPEED: { name: '과일 가속', icon: '⚡', image: cdn('/img/shared/enchant_icon/engraving/bunny_hop.png'), grade: 'Normal', desc: '도구의 과일 채집 속도가 증가합니다.' },
  BEAN_LUCK: { name: '원두 행운', icon: '🫘', image: cdn('/img/shared/enchant_icon/engraving/replanter.png'), grade: 'Epic', desc: '일정 확률로 추가 원두를 얻습니다.' },
  SWIFT_FARMER: { name: '빠른 농부', icon: '👟', image: cdn('/img/shared/enchant_icon/engraving/sonic.png'), grade: 'Normal', desc: '도구를 들면 신속이 부여됩니다.' },
  CROP_BOX: { name: '작물 상자', icon: '📦', image: cdn('/img/shared/enchant_icon/engraving/thorns.png'), grade: 'Legendary', desc: '일정 확률로 작물 상자가 등장합니다. 좌클릭하여 파괴 시 1~50개의 씨앗을 얻을 수 있습니다.' },
  FRUIT_BASKET: { name: '과일 바구니', icon: '🍎', image: cdn('/img/shared/enchant_icon/engraving/regrowth.png'), grade: 'Normal', desc: '일정 확률로 과일 바구니가 등장합니다. 1~5개의 과일을 얻을 수 있습니다.' },
  METEOR_FALL: { name: '유성 낙하', icon: '🌠', image: cdn('/img/shared/enchant_icon/engraving/flare.png'), grade: 'Epic', desc: '일정 확률로 하늘에서 유성이 떨어집니다. 유성은 반경 내 작물을 모두 채집합니다.' },
  FARMER_ROULETTE: { name: '농부 룰렛', icon: '🎲', image: cdn('/img/shared/enchant_icon/engraving/wind_burst.png'), grade: 'Rare', desc: '일정 확률로 주사위가 등장합니다. 주사위 눈의 값 × 6개의 씨앗을 얻을 수 있습니다. 10% 확률로 골드 주사위가 등장하기도 하며, 등장 시 주사위 눈의 값 × 12개의 씨앗을 획득합니다.' },
  GOLD_DUST_SEARCH: { name: '금 가루 탐색', icon: '✨', image: cdn('/img/shared/enchant_icon/engraving/treasure_hunter.png'), grade: 'Mythic', desc: '세이지 괭이의 금 가루 획득 확률이 증가합니다.' },
  DEW_SEARCH: { name: '이슬 탐색', icon: '💧', image: cdn('/img/shared/enchant_icon/engraving/treasure_hunter.png'), grade: 'Epic', desc: '향기로운 이슬 탐색 확률이 증가합니다.' },
};

// ── 세이지 곡괭이 (Miner) ─────────────────────────────────────────────────
// effect 단위: 채광력/속도/확률은 %, 빠른 광부는 신속 레벨(1~5), 광산 수레는 소수점 확률

export const MINER_ENGRAVING = {
  // 🪨 채광 강화 — 채광력 +effect%
  MINING_BOOST: [
    { lv: 1, effect: 15, minEnhance: 5 },
    { lv: 2, effect: 25, minEnhance: 7 },
    { lv: 3, effect: 40, minEnhance: 9 },
  ],
  // ⚡ 채광 가속 — 채광 속도 +effect%
  MINING_SPEED: [
    { lv: 1, effect: 10, minEnhance: 3 },
    { lv: 2, effect: 15, minEnhance: 5 },
    { lv: 3, effect: 30, minEnhance: 7 },
  ],
  // 💎 광물 행운 — 광석 채광 시 effect% 확률로 광물 1개 추가
  MINERAL_LUCK: [
    { lv: 1, effect: 25, minEnhance: 5 },
    { lv: 2, effect: 50, minEnhance: 7 },
    { lv: 3, effect: 75, minEnhance: 9 },
    { lv: 4, effect: 100, minEnhance: 11 },
  ],
  // 🗿 유물 탐색 — 유물 획득 확률 +effect%
  RELIC_SEARCH: [
    { lv: 1, effect: 1, minEnhance: 3 },
    { lv: 2, effect: 3, minEnhance: 5 },
    { lv: 3, effect: 5, minEnhance: 7 },
  ],
  // 💫 코비 탐색 — 코비 소환 확률 +effect%
  KOBI_SEARCH: [
    { lv: 1, effect: 1, minEnhance: 3 },
    { lv: 2, effect: 3, minEnhance: 5 },
    { lv: 3, effect: 5, minEnhance: 7 },
  ],
  // 👟 빠른 광부 — 신속 effect 레벨 부여
  SWIFT_MINER: [
    { lv: 1, effect: 1, minEnhance: 9 },
    { lv: 2, effect: 2, minEnhance: 9 },
    { lv: 3, effect: 3, minEnhance: 11 },
    { lv: 4, effect: 4, minEnhance: 11 },
    { lv: 5, effect: 5, minEnhance: 13 },
  ],
  // 💎 정동석 코비 — 코비 등장 시 effect% 확률로 정동석 코비 변신
  GEM_KOBI: [
    { lv: 1, effect: 5, minEnhance: 9 },
    { lv: 2, effect: 10, minEnhance: 9 },
    { lv: 3, effect: 20, minEnhance: 11 },
    { lv: 4, effect: 30, minEnhance: 11 },
    { lv: 5, effect: 50, minEnhance: 13 },
  ],
  // ⛏️ 광산 수레 — 광석 채광 시 effect% 확률로 광산 수레 등장 (×10 = 실제 확률%)
  MINE_CART: [
    { lv: 1, effect: 5, minEnhance: 7 },
    { lv: 2, effect: 10, minEnhance: 7 },
    { lv: 3, effect: 15, minEnhance: 9 },
    { lv: 4, effect: 20, minEnhance: 9 },
    { lv: 5, effect: 30, minEnhance: 11 },
  ],
  // 🎲 광부 룰렛 — 광석 채광 시 effect% 확률로 주사위 등장
  MINER_ROULETTE: [
    { lv: 1, effect: 1, minEnhance: 5 },
    { lv: 2, effect: 2, minEnhance: 5 },
    { lv: 3, effect: 3, minEnhance: 7 },
    { lv: 4, effect: 4, minEnhance: 7 },
    { lv: 5, effect: 5, minEnhance: 9 },
  ],
  // ✨ 광채 탐색 — 광채 원석 생성 확률 +effect%
  RADIANCE_SEARCH: [
    { lv: 1, effect: 1, minEnhance: 7 },
    { lv: 2, effect: 3, minEnhance: 9 },
    { lv: 3, effect: 5, minEnhance: 11 },
    { lv: 4, effect: 7, minEnhance: 13 },
  ],
} as const;

export const MINER_INSCRIPTION_META: Record<keyof typeof MINER_ENGRAVING, InscriptionMeta> = {
  MINING_BOOST: { name: '채광 강화', icon: '🪨', image: cdn('/img/shared/enchant_icon/engraving/soulbound.png'), grade: 'Epic', desc: '도구의 채광력이 증가합니다.' },
  MINING_SPEED: { name: '채광 가속', icon: '⚡', image: cdn('/img/shared/enchant_icon/engraving/bunny_hop.png'), grade: 'Rare', desc: '도구의 채광 속도가 증가합니다.' },
  MINERAL_LUCK: { name: '광물 행운', icon: '💎', image: cdn('/img/shared/enchant_icon/engraving/fortune.png'), grade: 'Legendary', desc: '일정 확률로 추가 광물을 얻습니다.' },
  RELIC_SEARCH: { name: '유물 탐색', icon: '🗿', image: cdn('/img/shared/enchant_icon/engraving/treasure_hunter.png'), grade: 'Legendary', desc: '도구의 유물 획득 확률이 증가합니다.' },
  KOBI_SEARCH: { name: '코비 탐색', icon: '💫', image: cdn('/img/shared/enchant_icon/engraving/treasure_hunter.png'), grade: 'Normal', desc: '도구의 코비 소환 확률이 증가합니다.' },
  SWIFT_MINER: { name: '빠른 광부', icon: '👟', image: cdn('/img/shared/enchant_icon/engraving/sonic.png'), grade: 'Rare', desc: '도구를 들면 신속이 부여됩니다.' },
  GEM_KOBI: { name: '정동석 코비', icon: '💎', image: cdn('/img/shared/enchant_icon/engraving/restore.png'), grade: 'Legendary', desc: '일정 확률로 코비가 광석에 맞는 정동석 코비로 변신합니다. 처치 시 정동석 1개를 드롭합니다.' },
  MINE_CART: { name: '광산 수레', icon: '⛏️', image: cdn('/img/shared/enchant_icon/engraving/darkness_cloak.png'), grade: 'Mythic', desc: '일정 확률로 광산 수레가 등장합니다. 1~3개의 유물을 획득할 수 있습니다.' },
  MINER_ROULETTE: { name: '광부 룰렛', icon: '🎲', image: cdn('/img/shared/enchant_icon/engraving/wind_burst.png'), grade: 'Legendary', desc: '일정 확률로 주사위가 등장합니다. 주사위 눈의 값 × 6개의 광물을 얻을 수 있습니다. 10% 확률로 골드 주사위가 등장하기도 하며, 등장 시 주사위 눈의 값 × 12개의 광물을 획득합니다.' },
  RADIANCE_SEARCH: { name: '광채 탐색', icon: '✨', image: cdn('/img/shared/enchant_icon/engraving/treasure_hunter.png'), grade: 'Mythic', desc: '세이지 곡괭이의 광채 원석 생성 확률이 증가합니다.' },
};

// ── 세이지 낚싯대 (Fisher) ────────────────────────────────────────────────
// effect 단위: 어획력/확률은 %, 빠른 어부는 신속 레벨(1~5), 수중 호흡은 레벨(항상 1)

export const FISHER_INSCRIPTION_ENGRAVING = {
  // 🐟 낚시 행운 — 낚시 시 effect% 확률로 어획물 1개 추가
  FISH_LUCK: [
    { lv: 1, effect: 25, minEnhance: 5 },
    { lv: 2, effect: 50, minEnhance: 7 },
    { lv: 3, effect: 75, minEnhance: 9 },
    { lv: 4, effect: 100, minEnhance: 11 },
  ],
  // 🎣 어획 강화 — 수중 어획력 +effect%
  CATCH_BOOST: [
    { lv: 1, effect: 15, minEnhance: 5 },
    { lv: 2, effect: 25, minEnhance: 7 },
    { lv: 3, effect: 40, minEnhance: 9 },
  ],
  // 🐚 조개 탐색 — 조개 등장 확률 +effect%
  CLAM_SEARCH: [
    { lv: 1, effect: 1, minEnhance: 3 },
    { lv: 2, effect: 3, minEnhance: 5 },
    { lv: 3, effect: 5, minEnhance: 7 },
  ],
  // 🦪 어패 행운 — 수중 어획 시 effect% 확률로 어패류 1개 추가
  SEAFOOD_LUCK: [
    { lv: 1, effect: 25, minEnhance: 5 },
    { lv: 2, effect: 50, minEnhance: 7 },
    { lv: 3, effect: 75, minEnhance: 9 },
    { lv: 4, effect: 100, minEnhance: 11 },
  ],
  // 🫧 수중 호흡 — 수중 호흡 부여 (레벨 1만 존재)
  UNDERWATER_BREATH: [
    { lv: 1, effect: 1, minEnhance: 9 },
  ],
  // 👟 빠른 어부 — 신속 effect 레벨 부여
  SWIFT_FISHER: [
    { lv: 1, effect: 1, minEnhance: 9 },
    { lv: 2, effect: 2, minEnhance: 9 },
    { lv: 3, effect: 3, minEnhance: 11 },
    { lv: 4, effect: 4, minEnhance: 11 },
    { lv: 5, effect: 5, minEnhance: 13 },
  ],
  // 🐋 정령 고래 — 수중 어획 시 effect% 확률로 정령 고래 등장
  SPIRIT_WHALE: [
    { lv: 1, effect: 1, minEnhance: 7 },
    { lv: 2, effect: 2, minEnhance: 7 },
    { lv: 3, effect: 3, minEnhance: 9 },
    { lv: 4, effect: 4, minEnhance: 9 },
    { lv: 5, effect: 5, minEnhance: 11 },
  ],
  // 🐡 가오리 인도 — 수중 어획 시 effect% 확률로 가오리 등장
  RAY_GUIDE: [
    { lv: 1, effect: 1, minEnhance: 9 },
    { lv: 2, effect: 2, minEnhance: 9 },
    { lv: 3, effect: 3, minEnhance: 11 },
    { lv: 4, effect: 4, minEnhance: 11 },
    { lv: 5, effect: 5, minEnhance: 13 },
  ],
  // 🎲 어부 룰렛 — 수중 어획 시 effect% 확률로 주사위 등장
  FISHERMAN_ROULETTE: [
    { lv: 1, effect: 1, minEnhance: 5 },
    { lv: 2, effect: 2, minEnhance: 5 },
    { lv: 3, effect: 3, minEnhance: 7 },
    { lv: 4, effect: 4, minEnhance: 7 },
    { lv: 5, effect: 5, minEnhance: 9 },
  ],
  // 🪙 주화 탐색 — 수중 어획 시 고대 주화 획득 확률 +effect%
  COIN_SEARCH: [
    { lv: 1, effect: 1, minEnhance: 3 },
    { lv: 2, effect: 2, minEnhance: 5 },
    { lv: 3, effect: 3, minEnhance: 7 },
  ],
  // ⛵ 어선 보호 — 낚시 시 effect% 확률로 어선의 내구도 감소 무효
  BOAT_PROTECTION: [
    { lv: 1, effect: 1, minEnhance: 9 },
    { lv: 2, effect: 3, minEnhance: 11 },
    { lv: 3, effect: 5, minEnhance: 11 },
    { lv: 4, effect: 7, minEnhance: 11 },
    { lv: 5, effect: 10, minEnhance: 13 },
  ],
  // 🐠 반려어 탐색 — 수중 어획 시 반려 물고기 소환 확률 +effect%
  COMPANION_FISH_SEARCH: [
    { lv: 1, effect: 0.1, minEnhance: 7 },
    { lv: 2, effect: 0.4, minEnhance: 9 },
    { lv: 3, effect: 0.7, minEnhance: 11 },
    { lv: 4, effect: 1, minEnhance: 13 },
  ],
} as const;

export const FISHER_INSCRIPTION_META: Record<keyof typeof FISHER_INSCRIPTION_ENGRAVING, InscriptionMeta> = {
  FISH_LUCK: { name: '낚시 행운', icon: '🐟', image: cdn('/img/shared/enchant_icon/engraving/luck_of_the_sea.png'), grade: 'Mythic', desc: '일정 확률로 추가 어획물을 낚습니다.' },
  CATCH_BOOST: { name: '어획 강화', icon: '🎣', image: cdn('/img/shared/enchant_icon/engraving/seasoned_angler.png'), grade: 'Normal', desc: '도구의 수중 어획력이 증가합니다.' },
  CLAM_SEARCH: { name: '조개 탐색', icon: '🐚', image: cdn('/img/shared/enchant_icon/engraving/treasure_hunter.png'), grade: 'Legendary', desc: '도구의 조개 등장 확률이 증가합니다.' },
  SEAFOOD_LUCK: { name: '어패 행운', icon: '🦪', image: cdn('/img/shared/enchant_icon/engraving/luck_of_the_sea.png'), grade: 'Legendary', desc: '일정 확률로 추가 어패류를 얻습니다.' },
  UNDERWATER_BREATH: { name: '수중 호흡', icon: '🫧', image: cdn('/img/shared/enchant_icon/engraving/respiration.png'), grade: 'Rare', desc: '도구를 들면 수중 호흡이 부여됩니다.' },
  SWIFT_FISHER: { name: '빠른 어부', icon: '👟', image: cdn('/img/shared/enchant_icon/engraving/sonic.png'), grade: 'Epic', desc: '도구를 들면 신속이 부여됩니다.' },
  SPIRIT_WHALE: { name: '정령 고래', icon: '🐋', image: cdn('/img/shared/enchant_icon/engraving/respiration.png'), grade: 'Mythic', desc: '일정 확률로 정령 고래가 등장합니다. 고래는 깨진 조개껍데기나 공예품을 주고 돌아갑니다.' },
  RAY_GUIDE: { name: '가오리 인도', icon: '🐡', image: cdn('/img/shared/enchant_icon/engraving/depth_strider.png'), grade: 'Epic', desc: '일정 확률로 가오리가 등장합니다. 가오리는 해양 잔해로 유저를 인도하며, 해양 잔해를 우클릭하여 열 시 1~5개의 재활용품을 얻을 수 있습니다.' },
  FISHERMAN_ROULETTE: { name: '어부 룰렛', icon: '🎲', image: cdn('/img/shared/enchant_icon/engraving/wind_burst.png'), grade: 'Legendary', desc: '일정 확률로 주사위가 등장합니다. 주사위 눈의 값 × 5개의 어패류를 얻을 수 있습니다. 10% 확률로 골드 주사위가 등장하기도 하며, 등장 시 주사위 눈의 값 × 10개의 어패류를 획득합니다.' },
  COIN_SEARCH: { name: '주화 탐색', icon: '🪙', image: cdn('/img/shared/enchant_icon/engraving/treasure_hunter.png'), grade: 'Epic', desc: '세이지 낚싯대로 수중 어획 시 고대 주화를 획득할 확률이 증가합니다.' },
  BOAT_PROTECTION: { name: '어선 보호', icon: '⛵', image: cdn('/img/shared/enchant_icon/engraving/restore.png'), grade: 'Mythic', desc: '세이지 낚싯대로 낚시 시 확률적으로 어선의 내구도가 감소하지 않습니다.' },
  COMPANION_FISH_SEARCH: { name: '반려어 탐색', icon: '🐠', image: cdn('/img/shared/enchant_icon/engraving/treasure_hunter.png'), grade: 'Epic', desc: '수중 어획 시 반려 물고기가 소환될 확률이 증가합니다.' },
};

// ── 세이지 대검 (Hunter) ──────────────────────────────────────────────────
// effect 단위: 공격력/속도/확률은 %, 빠른 사냥꾼은 신속 레벨(1~5), 조각 공명은 ×10 = 실제 확률%

export const HUNTER_ENGRAVING = {
  // ⚔️ 공격 강화 — 공격력 +effect%
  ATTACK_BOOST: [
    { lv: 1, effect: 5, minEnhance: 5 },
    { lv: 2, effect: 7, minEnhance: 7 },
    { lv: 3, effect: 10, minEnhance: 9 },
  ],
  // ⚡ 공격 가속 — 공격 속도 +effect%
  ATTACK_SPEED: [
    { lv: 1, effect: 8, minEnhance: 3 },
    { lv: 2, effect: 15, minEnhance: 5 },
    { lv: 3, effect: 25, minEnhance: 7 },
  ],
  // 🦩 전리품 행운 — 초식 동물 사냥 시 effect% 확률로 전리품 1개 추가
  LOOT_LUCK: [
    { lv: 1, effect: 25, minEnhance: 5 },
    { lv: 2, effect: 50, minEnhance: 7 },
    { lv: 3, effect: 75, minEnhance: 9 },
    { lv: 4, effect: 100, minEnhance: 11 },
  ],
  // 🔍 조각 탐색 — 수상한 각인석 조각 획득 확률 +effect%
  FRAGMENT_SEARCH: [
    { lv: 1, effect: 1, minEnhance: 5 },
    { lv: 2, effect: 3, minEnhance: 7 },
    { lv: 3, effect: 5, minEnhance: 9 },
  ],
  // 👟 빠른 사냥꾼 — 신속 effect 레벨 부여
  SWIFT_HUNTER: [
    { lv: 1, effect: 1, minEnhance: 9 },
    { lv: 2, effect: 2, minEnhance: 9 },
    { lv: 3, effect: 3, minEnhance: 11 },
    { lv: 4, effect: 4, minEnhance: 11 },
    { lv: 5, effect: 5, minEnhance: 13 },
  ],
  // 🐾 흔적 추적 — 초식 동물 사냥 시 effect% 확률로 흔적 추적
  TRAIL_TRACK: [
    { lv: 1, effect: 1, minEnhance: 7 },
    { lv: 2, effect: 2, minEnhance: 7 },
    { lv: 3, effect: 3, minEnhance: 9 },
    { lv: 4, effect: 4, minEnhance: 9 },
    { lv: 5, effect: 5, minEnhance: 11 },
  ],
  // ✨ 조각 공명 — 초식 동물 사냥 시 effect×0.1% 확률로 각인석 공명
  FRAGMENT_RESONANCE: [
    { lv: 1, effect: 5, minEnhance: 9 },
    { lv: 2, effect: 10, minEnhance: 9 },
    { lv: 3, effect: 15, minEnhance: 11 },
    { lv: 4, effect: 20, minEnhance: 11 },
    { lv: 5, effect: 30, minEnhance: 13 },
  ],
  // 💥 흡인 사냥 — 초식 동물 사냥 시 effect% 확률로 중력 폭탄 발사
  GRAVITY_HUNT: [
    { lv: 1, effect: 2, minEnhance: 9 },
    { lv: 2, effect: 4, minEnhance: 9 },
    { lv: 3, effect: 6, minEnhance: 11 },
    { lv: 4, effect: 8, minEnhance: 11 },
    { lv: 5, effect: 10, minEnhance: 13 },
  ],
  // 🎲 사냥꾼 룰렛 — 초식 동물 사냥 시 effect% 확률로 주사위 등장
  HUNTER_ROULETTE: [
    { lv: 1, effect: 1, minEnhance: 5 },
    { lv: 2, effect: 2, minEnhance: 5 },
    { lv: 3, effect: 3, minEnhance: 7 },
    { lv: 4, effect: 4, minEnhance: 7 },
    { lv: 5, effect: 5, minEnhance: 9 },
  ],
  // 🏜️ 모래 탐색 — 세이지 대검의 모래 획득 확률 +effect%
  SAND_SEARCH: [
    { lv: 1, effect: 1, minEnhance: 9 },
    { lv: 2, effect: 2, minEnhance: 11 },
    { lv: 3, effect: 3, minEnhance: 13 },
  ],
} as const;

export const HUNTER_INSCRIPTION_META: Record<keyof typeof HUNTER_ENGRAVING, InscriptionMeta> = {
  ATTACK_BOOST: { name: '공격 강화', icon: '⚔️', image: cdn('/img/shared/enchant_icon/engraving/soulbound.png'), grade: 'Rare', desc: '도구의 공격력이 증가합니다.' },
  ATTACK_SPEED: { name: '공격 가속', icon: '⚡', image: cdn('/img/shared/enchant_icon/engraving/bunny_hop.png'), grade: 'Normal', desc: '도구의 공격 속도가 증가합니다.' },
  LOOT_LUCK: { name: '전리품 행운', icon: '🦩', image: cdn('/img/shared/enchant_icon/engraving/looting.png'), grade: 'Normal', desc: '일정 확률로 추가 전리품을 얻습니다.' },
  FRAGMENT_SEARCH: { name: '조각 탐색', icon: '🔍', image: cdn('/img/shared/enchant_icon/engraving/treasure_hunter.png'), grade: 'Mythic', desc: '수상한 각인석 조각 획득 확률이 증가합니다.' },
  SWIFT_HUNTER: { name: '빠른 사냥꾼', icon: '👟', image: cdn('/img/shared/enchant_icon/engraving/sonic.png'), grade: 'Rare', desc: '도구를 들면 신속이 부여됩니다.' },
  TRAIL_TRACK: { name: '흔적 추적', icon: '🐾', image: cdn('/img/shared/enchant_icon/engraving/regrowth.png'), grade: 'Epic', desc: '일정 확률로 육식 동물의 발자국 흔적을 추적하여 초식 동물에 맞는 육식 동물 소환 알을 드롭합니다.' },
  FRAGMENT_RESONANCE: { name: '조각 공명', icon: '✨', image: cdn('/img/shared/enchant_icon/engraving/restore.png'), grade: 'Mythic', desc: '일정 확률로 각인석이 공명합니다. 각인석이 깨지며 1~5개의 수상한 각인석 조각을 드롭합니다.' },
  GRAVITY_HUNT: { name: '흡인 사냥', icon: '💥', image: cdn('/img/shared/enchant_icon/engraving/thunder.png'), grade: 'Epic', desc: '일정 확률로 중력 폭탄을 발사합니다. 중력 폭탄은 반경 내 초식 동물을 모두 모아 처치합니다.' },
  HUNTER_ROULETTE: { name: '사냥꾼 룰렛', icon: '🎲', image: cdn('/img/shared/enchant_icon/engraving/wind_burst.png'), grade: 'Rare', desc: '일정 확률로 주사위가 등장합니다. 주사위 눈의 값 × 5개의 전리품을 얻을 수 있습니다. 10% 확률로 골드 주사위가 등장하기도 하며, 등장 시 주사위 눈의 값 × 10개의 전리품을 획득합니다.' },
  SAND_SEARCH: { name: '모래 탐색', icon: '🏜️', image: cdn('/img/shared/enchant_icon/engraving/treasure_hunter.png'), grade: 'Mythic', desc: '세이지 대검의 모래 획득 확률이 증가합니다.' },
};

// ── 각인석 시세 키 ────────────────────────────────────────────────────────

export type InscriptionJob = 'miner' | 'fisher' | 'farmer' | 'hunter';

export const INSCRIPTION_JOBS: { id: InscriptionJob; label: string; meta: Record<string, Pick<InscriptionMeta, 'name' | 'grade'>>; engraving: Record<string, readonly unknown[]> }[] = [
  { id: 'miner', label: '채광', meta: { ...MINER_INSCRIPTION_META, DEEP_LAYER_EYE: { name: '심층의 눈', grade: 'Mythic' } }, engraving: { ...MINER_ENGRAVING, DEEP_LAYER_EYE: [{ lv: 1 }] } },
  { id: 'fisher', label: '해양', meta: { ...FISHER_INSCRIPTION_META, DEEP_SEA_EYE: { name: '심해의 눈', grade: 'Mythic' } }, engraving: { ...FISHER_INSCRIPTION_ENGRAVING, DEEP_SEA_EYE: [{ lv: 1 }] } },
  { id: 'farmer', label: '재배', meta: { ...FARMER_INSCRIPTION_META, EARTH_EYE: { name: '대지의 눈', grade: 'Mythic' } }, engraving: { ...FARMER_ENGRAVING, EARTH_EYE: [{ lv: 1 }] } },
  { id: 'hunter', label: '사냥', meta: { ...HUNTER_INSCRIPTION_META, BEAST_EYE: { name: '맹수의 눈', grade: 'Mythic' } }, engraving: { ...HUNTER_ENGRAVING, BEAST_EYE: [{ lv: 1 }] } },
];

const STONE_IMAGE_TIER: Record<StoneGrade, string> = { rough: 'low', neat: 'medium', precise: 'high' };
const JOB_ITEM_COLOR: Record<InscriptionJob, string> = { miner: 'yellow', fisher: 'blue', farmer: 'green', hunter: 'red' };

export function inscriptionStoneImage(job: InscriptionJob, grade: StoneGrade): string {
  return cdn(`/img/hunter/engraving_stone/${STONE_IMAGE_TIER[grade]}_${JOB_ITEM_COLOR[job]}_engraving_stone.png`);
}

export function inscriptionStoneKey(job: InscriptionJob, engraving: string, grade: StoneGrade): string {
  return `${job}:${engraving}:${grade}`;
}

export function soulContractKey(job: InscriptionJob): string {
  return `${job}:SOUL_CONTRACT`;
}

export function soulContractImage(job: InscriptionJob): string {
  return cdn(`/img/hunter/island/soul_contract_${JOB_ITEM_COLOR[job]}.png`);
}

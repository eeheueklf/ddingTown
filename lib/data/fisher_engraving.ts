import { BASE_PRICES } from "./fisher_crafts";

// 정령 고래 드롭표 (확률 합 = 100%)
// 공예품 가격은 BASE_PRICES(fisher_crafts.ts) 기준. 깨진 조개껍데기는 0원 처리.
export const WHALE_DROPS = [
  { name: "깨진 조개껍데기", qty: 1, chance: 0.29, price: 0 },
  { name: "깨진 조개껍데기", qty: 2, chance: 0.15, price: 0 },
  { name: "깨진 조개껍데기", qty: 3, chance: 0.10, price: 0 },
  { name: "깨진 조개껍데기", qty: 4, chance: 0.05, price: 0 },
  { name: "조개껍데기 브로치", qty: 1, chance: 0.15, price: BASE_PRICES["조개껍데기 브로치"] },
  { name: "푸른 향수병",       qty: 1, chance: 0.10, price: BASE_PRICES["푸른 향수병"] },
  { name: "자개 손거울",       qty: 1, chance: 0.07, price: BASE_PRICES["자개 손거울"] },
  { name: "분홍 헤어핀",       qty: 1, chance: 0.05, price: BASE_PRICES["분홍 헤어핀"] },
  { name: "자개 부채",         qty: 1, chance: 0.03, price: BASE_PRICES["자개 부채"] },
  { name: "흑진주 시계",       qty: 1, chance: 0.01, price: BASE_PRICES["흑진주 시계"] },
] as const;

// 정령 고래 1회 등장 시 기대 가치 (조개 좀 사조개 보너스 반영 가능)
export function calcWhaleExpectedValue(craftPriceBonus = 0): number {
  return WHALE_DROPS.reduce(
    (sum, d) => sum + d.chance * d.qty * d.price * (1 + craftPriceBonus),
    0,
  );
}

export const WHALE_EXPECTED_VALUE = calcWhaleExpectedValue(0);

// 어부 룰렛 1회 등장 시 기대 어패류 수
// 주사위 눈 1~6 (평균 3.5), 90%는 ×5, 10% 골드는 ×10
export const ROULETTE_EXPECTED_FISH = 0.9 * 3.5 * 5 + 0.1 * 3.5 * 10; // = 19.25

// 반려 물고기 드롭표 (반려 물고기 등장 시 종류별 확률)
// 방생 대금 = 기본 방생 대금 × 3
export const BABY_FISH_DROPS = [
  { name: "글라이",   grade: "Rare",      chance: 0.20, basePrice: 55_000,  image: "/img/fisher/aquarium/aquarium_fish_1.png" },
  { name: "체다",     grade: "Rare",      chance: 0.20, basePrice: 55_000,  image: "/img/fisher/aquarium/aquarium_fish_2.png" },
  { name: "먹",       grade: "Rare",      chance: 0.20, basePrice: 55_000,  image: "/img/fisher/aquarium/aquarium_fish_3.png" },
  { name: "루모스",   grade: "Epic",      chance: 0.08, basePrice: 75_000,  image: "/img/fisher/aquarium/aquarium_fish_4.png" },
  { name: "토라",     grade: "Epic",      chance: 0.08, basePrice: 75_000,  image: "/img/fisher/aquarium/aquarium_fish_5.png" },
  { name: "팽",       grade: "Epic",      chance: 0.08, basePrice: 75_000,  image: "/img/fisher/aquarium/aquarium_fish_6.png" },
  { name: "비비드",   grade: "Legendary", chance: 0.06, basePrice: 90_000,  image: "/img/fisher/aquarium/aquarium_fish_7.png" },
  { name: "길드",     grade: "Legendary", chance: 0.06, basePrice: 90_000,  image: "/img/fisher/aquarium/aquarium_fish_8.png" },
  { name: "에테리아", grade: "Mythic",    chance: 0.04, basePrice: 100_000, image: "/img/fisher/aquarium/aquarium_fish_9.png" },
] as const;

export const BABY_FISH_RELEASE_MULTIPLIER = 3;

// 반려 물고기 1회 등장 시 방생 대금 기대값 (기본 × 3)
export const BABY_FISH_EXPECTED_VALUE = BABY_FISH_DROPS.reduce(
  (sum, d) => sum + d.chance * d.basePrice * BABY_FISH_RELEASE_MULTIPLIER,
  0,
);

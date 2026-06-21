import { SEAFOOD_TYPES, type SeafoodType } from "@/lib/data/fisher";
import { calculateSeafoodProfit } from "@/features/(fisher)/fisher/calculator/lib/calculate-seafood-profit";
import { simulateStamina, STAMINA_PER_CATCH } from "@/features/(fisher)/fisher/stamina/lib/stamina-simulator";

export interface HarvestInput {
  stamina: number;
  inventory: Record<string, number>;
  rodStage: number;
  deepSea: number;
  starStar: number;
  alchemyBonus: number;
  /**
   * 부재료 시세. 연금 계산기와 동일하게 "선택한 부재료만" 가격을 매기고
   * 나머지는 0으로 넘긴다(미설정 시 전부 0 = 무료). 모든 부재료에 기본 시세를
   * 전액 적용하면 모든 레시피 마진이 음수가 되어 이익 신호가 사라진다.
   */
  prices: Record<string, number>;
  seafoodLuck?: number;
  fishermanRoulette?: number;
}

export interface TypeAllocation {
  type: SeafoodType;
  catches: number;
  stamina: number;
}

export interface HarvestResult {
  allocations: TypeAllocation[];
  expectedInventory: Record<string, number>;
  totalCatches: number;
}

function addCatches(
  inv: Record<string, number>,
  type: SeafoodType,
  catches: number,
  p1: number,
  p2: number,
  p3: number,
  dropsPerCatch: number,
): Record<string, number> {
  const next = { ...inv };
  next[`${type}1`] = (next[`${type}1`] || 0) + catches * dropsPerCatch * p1;
  next[`${type}2`] = (next[`${type}2`] || 0) + catches * dropsPerCatch * p2;
  next[`${type}3`] = (next[`${type}3`] || 0) + catches * dropsPerCatch * p3;
  return next;
}

function getProfit(
  inv: Record<string, number>,
  prices: Record<string, number>,
  alchemyBonus: number,
): number {
  return calculateSeafoodProfit({
    inventory: inv,
    prices,
    extractMode: "all",
    intermediateInventory: {},
    alchemyBonus,
  }).netProfit;
}

const ITERATIONS = 20;

export function calculateHarvest(input: HarvestInput): HarvestResult {
  const { stamina, inventory, rodStage, deepSea, starStar, alchemyBonus, prices, seafoodLuck, fishermanRoulette } = input;
  const totalCatches = Math.floor(stamina / STAMINA_PER_CATCH);

  if (totalCatches === 0 || rodStage === 0) {
    return {
      allocations: SEAFOOD_TYPES.map(type => ({ type, catches: 0, stamina: 0 })),
      expectedInventory: { ...inventory },
      totalCatches: 0,
    };
  }

  const sim = simulateStamina({ stamina: STAMINA_PER_CATCH, rodStage, deepSea, starStar, clamRefill: 0, seafoodLuck, fishermanRoulette });
  const { p1, p2, p3, totalDrops } = sim.perCatch;

  if (totalDrops === 0) {
    return {
      allocations: SEAFOOD_TYPES.map(type => ({ type, catches: 0, stamina: 0 })),
      expectedInventory: { ...inventory },
      totalCatches: 0,
    };
  }

  // 채집 배분 + 기준 인벤토리 → 어패류 인벤토리로 변환
  const allocToInv = (
    baseInv: Record<string, number>,
    alloc: Record<SeafoodType, number>,
  ): Record<string, number> => {
    let inv = { ...baseInv };
    for (const type of SEAFOOD_TYPES) {
      inv = addCatches(inv, type, alloc[type], p1, p2, p3, totalDrops);
    }
    return inv;
  };

  // ── 성능: 최적 배분은 "비율" 문제라 규모에 거의 불변이다. getProfit 비용은
  // 인벤토리 크기에 비례하므로, 어패류 총량이 큰 경우 인벤토리와 채집량을 함께
  // 축소해 작은 규모에서 비율만 구한 뒤 실제 채집량에 그대로 적용한다.
  const existingSum = Object.values(inventory).reduce((s, v) => s + (v || 0), 0);
  const fishedSum = totalCatches * totalDrops;
  const TARGET_POOL = 1000; // 최적화 시 다룰 어패류 총량 상한
  const scale = existingSum + fishedSum > TARGET_POOL
    ? TARGET_POOL / (existingSum + fishedSum)
    : 1;

  const scaledInventory: Record<string, number> = {};
  for (const [k, v] of Object.entries(inventory)) scaledInventory[k] = (v || 0) * scale;
  const scaledCatches = totalCatches * scale;
  const profitScaled = (alloc: Record<SeafoodType, number>) =>
    getProfit(allocToInv(scaledInventory, alloc), prices, alchemyBonus);

  // 한 종류를 delta회 더 잡았을 때 늘어나는 이익(= 그 종류 채집의 한계가치).
  const marginalValue = (
    alloc: Record<SeafoodType, number>,
    base: number,
    type: SeafoodType,
    delta: number,
  ): number => profitScaled({ ...alloc, [type]: alloc[type] + delta }) - base;

  // 레시피가 5종을 함께 소비하는 보완재 구조라, "옮겨서 이익 늘면 채택"식 페어 교환은
  // 여러 종류가 동시에 병목일 때 균등점에서 못 벗어난다(한 종류만 옮기면 다른 병목이 막음).
  // 그래서 즉각 이익이 아니라 종류별 한계가치(shadow price) 신호를 따라간다:
  // 과잉(가치 낮음) 종류 → 병목(가치 높음) 종류로 채집을 옮기며 한계가치를 균등화한다.
  const alloc: Record<SeafoodType, number> = { 굴: 0, 소라: 0, 문어: 0, 미역: 0, 성게: 0 };
  const equalShare = scaledCatches / SEAFOOD_TYPES.length;
  for (const type of SEAFOOD_TYPES) alloc[type] = equalShare;

  // 실제 이익 기준 최고 배분을 따로 기록(한계가치만 따라가면 과조정될 수 있어 안전망).
  let best = { ...alloc };
  let bestProfit = profitScaled(alloc);

  let step = Math.max(0.5, scaledCatches / ITERATIONS);
  const EPS = 1e-6;
  const MAX_ITERS = 50;

  for (let iter = 0; iter < MAX_ITERS && step >= 0.5; iter++) {
    const base = profitScaled(alloc);
    if (base > bestProfit + EPS) {
      bestProfit = base;
      best = { ...alloc };
    }

    // 각 종류의 한계가치 측정
    let hi: SeafoodType = SEAFOOD_TYPES[0];
    let lo: SeafoodType = SEAFOOD_TYPES[0];
    let hiVal = -Infinity;
    let loVal = Infinity;
    for (const type of SEAFOOD_TYPES) {
      const m = marginalValue(alloc, base, type, step);
      if (m > hiVal) { hiVal = m; hi = type; }
      // 옮길 수 있는(잔량이 step 이상인) 종류 중 최저 한계가치를 출발지로
      if (alloc[type] >= step && m < loVal) { loVal = m; lo = type; }
    }

    // 가장 비싼 종류와 가장 싼 종류의 한계가치가 거의 같아지면(=최적) 더 잘게 조정
    if (hi === lo || hiVal - loVal <= EPS) {
      step /= 2;
      continue;
    }

    alloc[lo] -= step;
    alloc[hi] += step;
  }

  const lastProfit = profitScaled(alloc);
  if (lastProfit > bestProfit + EPS) best = { ...alloc };

  // 비율(proportion)을 실제 채집 횟수로 환산하고, 총합이 totalCatches가 되도록 보정
  const bestSum = SEAFOOD_TYPES.reduce((s, t) => s + best[t], 0) || 1;
  const catchAlloc: Record<SeafoodType, number> = { 굴: 0, 소라: 0, 문어: 0, 미역: 0, 성게: 0 };
  for (const type of SEAFOOD_TYPES) {
    catchAlloc[type] = Math.round((best[type] / bestSum) * totalCatches);
  }
  const diff = totalCatches - SEAFOOD_TYPES.reduce((s, t) => s + catchAlloc[t], 0);
  // 남거나 모자란 횟수는 배분량이 가장 큰 종류에서 흡수
  const maxType = SEAFOOD_TYPES.reduce((a, b) => (catchAlloc[a] >= catchAlloc[b] ? a : b));
  catchAlloc[maxType] = Math.max(0, catchAlloc[maxType] + diff);

  const allocations: TypeAllocation[] = SEAFOOD_TYPES
    .map(type => ({
      type,
      catches: catchAlloc[type],
      stamina: catchAlloc[type] * STAMINA_PER_CATCH,
    }))
    .sort((a, b) => b.catches - a.catches);

  return {
    allocations,
    expectedInventory: allocToInv(inventory, catchAlloc),
    totalCatches,
  };
}

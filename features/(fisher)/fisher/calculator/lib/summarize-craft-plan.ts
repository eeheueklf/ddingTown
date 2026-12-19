import {
  RECIPES,
  RECIPE_STEPS,
  ITEM_METADATA,
  ITEM_DIRECT_RECIPE,
  SEAFOOD_TYPES,
  TIERS,
  type Component,
} from "@/lib/data/fisher";
import { getItemTimeSec } from "./calculate-craft-time";

type Counts = Record<string, number>;
type Entry = [string, number];

export type TierMaterials = { l1: Counts; l2: Counts; l1Inv: Counts; l2Inv: Counts };

export type MaterialSummary = {
  l1Entries: Entry[];
  l2Entries: Entry[];
  seafoodEntries: Entry[];
  l1SubEntries: Entry[];
  l2SubEntries: Entry[];
};

export type TonicContrib = { l1Add: Counts; l2Add: Counts };

const ITEM_ORDER: Record<string, number> = {
  "t3_1star_powder": 0, "t3_1star_coin": 1, "t3_1star_feather": 2,
  "물결 수호의 핵": 0, "파동 오염의 핵": 1, "질서 파괴의 핵": 2, "활력 붕괴의 핵": 3, "침식 방어의 핵": 4,
  "수호의 정수": 0, "파동의 정수": 1, "혼란의 정수": 2, "생명의 정수": 3, "부식의 정수": 4,
  "t3_2star_core": 0, "t3_2star_fluid": 1, "t3_2star_wing": 2,
  "활기 보존의 결정": 10, "파도 침식의 결정": 11, "방어 오염의 결정": 12, "격류 재생의 결정": 13, "맹독 혼란의 결정": 14,
  "수호 에센스": 0, "파동 에센스": 1, "혼란 에센스": 2, "생명 에센스": 3, "부식 에센스": 4,
  "t3_3star_shard": 0, "t3_3star_hand": 1, "t3_3star_spine": 2,
  "불멸 재생의 영약": 20, "파동 장벽의 영약": 21, "타락 침식의 영약": 22, "생명 광란의 영약": 23, "맹독 파동의 영약": 24,
  "수호의 엘릭서": 0, "파동의 엘릭서": 1, "혼란의 엘릭서": 2, "생명의 엘릭서": 3, "부식의 엘릭서": 4,
};

const SUB_MATERIAL_ORDER: Record<string, number> = {
  "해초": -2, "켈프 더미": -2, "불우렁쉥이": -2, "유리병": -2, "발광열매": -2,
  "점토": 0, "깐새우": 0, "참나무잎": 0, "청금석블록": 0, "네더랙": 0, "죽은관산호블록": 0,
  "모래": 10, "도미회": 10, "가문비나무잎": 10, "레드스톤블록": 10, "마그마블록": 10, "죽은사방산호블록": 10,
  "흙": 20, "청어회": 20, "자작나무잎": 20, "철주괴": 20, "영혼흙": 20, "죽은거품산호블록": 20,
  "자갈": 30, "금붕어회": 30, "벚나무잎": 30, "금주괴": 30, "진홍빛자루": 30, "죽은불산호블록": 30,
  "화강암": 40, "농어회": 40, "짙은참나무잎": 40, "다이아몬드": 40, "뒤틀린자루": 40, "죽은뇌산호블록": 40,
};

export const sortByOrder = <T extends [string, unknown]>(entries: T[]) =>
  [...entries].sort(([a], [b]) => (ITEM_ORDER[a] ?? 99) - (ITEM_ORDER[b] ?? 99));

const sortBySub = <T extends [string, unknown]>(entries: T[]) =>
  [...entries].sort(([a], [b]) => (SUB_MATERIAL_ORDER[a] ?? 99) - (SUB_MATERIAL_ORDER[b] ?? 99));

const seafoodTypeIndex = (key: string) => (SEAFOOD_TYPES as readonly string[]).indexOf(key.slice(0, -1));

const positive = (counts: Counts) => Object.entries(counts).filter(([, qty]) => qty > 0);

const isPairCraft = (item: string) => {
  const tier = ITEM_METADATA[item]?.tier;
  return tier === 1 || tier === 2;
};

const ingredientsOf = (item: string) => (ITEM_DIRECT_RECIPE[item] || []) as Component[];

const add = (counts: Counts, key: string, qty: number) => { counts[key] = (counts[key] || 0) + qty; };

export const craftsOfTier = (craftResults: Counts, tier: number): Entry[] =>
  Object.entries(craftResults).filter(([id]) => RECIPES.find(r => r.id === id)?.tier === tier);

const isT2 = (name: string) => {
  const ings = ITEM_DIRECT_RECIPE[name];
  return !!ings && ings.every(ing => ing.type !== "seafood");
};

const sortedInventoryKeys = (inventory: Counts) =>
  Object.keys(inventory).sort((a, b) => {
    const aIsT2 = isT2(a) ? 0 : 1;
    const bIsT2 = isT2(b) ? 0 : 1;
    if (aIsT2 !== bIsT2) return aIsT2 - bIsT2;
    return (ITEM_METADATA[b]?.tier ?? 0) - (ITEM_METADATA[a]?.tier ?? 0);
  });

function collectSteps(crafts: Entry[]) {
  const l1: Counts = {};
  const l2: Counts = {};
  for (const [id, qty] of crafts) {
    const steps = RECIPE_STEPS[id];
    if (!steps) continue;
    for (const [item, count] of Object.entries(steps.level1)) add(l1, item, count * qty);
    for (const [item, count] of Object.entries(steps.level2)) add(l2, item, count * qty);
  }
  return { l1, l2 };
}

// 보유 T2를 먼저 쓰고, T2로 대체된 만큼 그 재료인 T1 필요량도 줄인다. l1·l2·remaining을 갱신한다.
function deductInventory(l1: Counts, l2: Counts, remaining: Counts, keys: string[]) {
  const l1Inv: Counts = {};
  const l2Inv: Counts = {};
  for (const item of keys) {
    if (remaining[item] <= 0) continue;
    if (l1[item] !== undefined) {
      const d = Math.min(remaining[item], l1[item]);
      l1[item] = Math.max(0, l1[item] - d);
      if (d > 0) { add(l1Inv, item, d); remaining[item] -= d; }
    }
    if (remaining[item] > 0 && l2[item] !== undefined) {
      const d = Math.min(remaining[item], l2[item]);
      l2[item] = Math.max(0, l2[item] - d);
      if (d > 0) {
        add(l2Inv, item, d);
        remaining[item] -= d;
        for (const ing of ingredientsOf(item)) {
          if (ing.type === "item" && l1[ing.name] !== undefined)
            l1[ing.name] = Math.max(0, l1[ing.name] - d * ing.amount);
        }
      }
    }
  }
  return { l1Inv, l2Inv };
}

// 0성→1성→2성→3성 순으로 보유 중간재를 순차 차감
export function buildTierMaterials(craftResults: Counts, intermediateInventory: Counts): Record<number, TierMaterials> {
  const remaining = { ...intermediateInventory };
  const keys = sortedInventoryKeys(remaining);
  const result: Record<number, TierMaterials> = {};
  for (const tier of TIERS) {
    const { l1, l2 } = collectSteps(craftsOfTier(craftResults, tier));
    const { l1Inv, l2Inv } = deductInventory(l1, l2, remaining, keys);
    result[tier] = { l1, l2, l1Inv, l2Inv };
  }
  return result;
}

export function buildRecipeMaterials(recipeId: string, qty: number, intermediateInventory: Counts): MaterialSummary {
  const { l1, l2 } = collectSteps([[recipeId, qty]]);
  const remaining = { ...intermediateInventory };
  deductInventory(l1, l2, remaining, sortedInventoryKeys(remaining));
  return summarizeMaterials(l1, l2);
}

export function summarizeMaterials(l1: Counts, l2: Counts): MaterialSummary {
  const seafood: Counts = {};
  const l1Subs: Counts = {};
  const l2Subs: Counts = {};
  for (const [item, qty] of Object.entries(l1)) {
    const craftRuns = isPairCraft(item) ? Math.ceil(qty / 2) : qty;
    for (const ing of ingredientsOf(item)) {
      if (ing.type === "seafood") add(seafood, `${ing.name}${ing.star}`, craftRuns * ing.amount);
      else if (ing.type === "sub") add(l1Subs, ing.name, craftRuns * ing.amount);
    }
  }
  for (const [item, qty] of Object.entries(l2)) {
    for (const ing of ingredientsOf(item)) {
      if (ing.type === "sub") add(l2Subs, ing.name, qty * ing.amount);
    }
  }

  return {
    l1Entries: sortByOrder(positive(Object.fromEntries(
      Object.entries(l1).map(([item, qty]) => [item, isPairCraft(item) ? Math.ceil(qty / 2) * 2 : qty]),
    ))),
    l2Entries: sortByOrder(positive(l2)),
    seafoodEntries: positive(seafood).sort(([a], [b]) => {
      const starA = Number(a.slice(-1)), starB = Number(b.slice(-1));
      if (starA !== starB) return starA - starB;
      return seafoodTypeIndex(a) - seafoodTypeIndex(b);
    }),
    l1SubEntries: sortBySub(positive(l1Subs)),
    l2SubEntries: sortBySub(positive(l2Subs)),
  };
}

// 희석액 제작에 드는 중간재를 각 중간재의 성급(1~3성) 섹션으로 나눈다.
export function buildTonicContrib(tonicMaterials: TierMaterials): Record<number, TonicContrib> {
  const contrib: Record<number, TonicContrib> = {
    1: { l1Add: {}, l2Add: {} },
    2: { l1Add: {}, l2Add: {} },
    3: { l1Add: {}, l2Add: {} },
  };
  for (const [item, qty] of positive(tonicMaterials.l1)) {
    const t = ITEM_METADATA[item]?.tier;
    if (t !== undefined && t >= 1 && t <= 3) add(contrib[t].l1Add, item, qty);
  }
  for (const [item, qty] of positive(tonicMaterials.l2)) {
    const t = ITEM_METADATA[item]?.tier;
    if (t !== undefined && t >= 1 && t <= 3) add(contrib[t].l2Add, item, qty);
  }
  return contrib;
}

export function calculateTierTimes(
  craftResults: Counts,
  tierMaterials: Record<number, TierMaterials>,
  timeReductionRate: number,
) {
  const tierFinalTimes: Record<number, number> = {};
  const tierIntermediateTimes: Record<number, number> = {};
  let totalTimeSec = 0;
  let timeSaved = 0;

  if (Object.keys(craftResults).length > 0) {
    for (const tier of TIERS) {
      let finalTime = 0;
      for (const [id, qty] of craftsOfTier(craftResults, tier)) {
        const recipe = RECIPES.find(r => r.id === id);
        if (recipe) finalTime += getItemTimeSec(recipe.name, qty, true, tier);
      }
      let intermediateTime = 0;
      const { l1, l2 } = tierMaterials[tier];
      for (const [item, qty] of Object.entries(l1)) intermediateTime += getItemTimeSec(item, qty, false, tier);
      for (const [item, qty] of Object.entries(l2)) intermediateTime += getItemTimeSec(item, qty, false, tier);

      tierFinalTimes[tier] = finalTime;
      tierIntermediateTimes[tier] = intermediateTime;
      totalTimeSec += finalTime + intermediateTime;
    }

    const originalTimeSec = totalTimeSec;
    if (timeReductionRate > 0) {
      for (const tier of TIERS) {
        tierFinalTimes[tier] = Math.floor(tierFinalTimes[tier] * (1 - timeReductionRate));
        tierIntermediateTimes[tier] = Math.floor(tierIntermediateTimes[tier] * (1 - timeReductionRate));
      }
      totalTimeSec = Math.floor(totalTimeSec * (1 - timeReductionRate));
    }
    timeSaved = originalTimeSec - totalTimeSec;
  }

  return {
    totalTimeSec,
    timeSaved,
    tierFinalTimes,
    tierIntermediateTimes,
    totalFinalTimeSec: Object.values(tierFinalTimes).reduce((a, b) => a + b, 0),
    totalIntermediateTimeSec: Object.values(tierIntermediateTimes).reduce((a, b) => a + b, 0),
  };
}

// 제작 공정 타임라인은 희석액 편입 표시와 무관하게 성급별 원래 소요량으로 집계한다.
export function buildTimeline(
  craftResults: Counts,
  tierMaterials: Record<number, TierMaterials>,
  timeReductionRate: number,
) {
  if (Object.keys(craftResults).length === 0) return null;

  const seafoodByStar: Record<number, Counts> = { 1: {}, 2: {}, 3: {} };
  const subsByTier: Record<number, Counts> = { 1: {}, 2: {}, 3: {} };
  const l1ByTier: Record<number, Counts> = { 1: {}, 2: {}, 3: {} };
  const l2ByTier: Record<number, Counts> = { 1: {}, 2: {}, 3: {} };
  const finalsByTier: Record<number, Counts> = { 0: {}, 1: {}, 2: {}, 3: {} };
  let l1Time = 0;
  let l2Time = 0;
  let finalTime = 0;

  for (const tier of TIERS) {
    const tierCrafts = craftsOfTier(craftResults, tier);
    if (tierCrafts.length === 0) continue;
    const { l1, l2 } = tierMaterials[tier];

    for (const [item, qty] of positive(l1)) {
      const itemTier = ITEM_METADATA[item]?.tier ?? tier;
      const pair = itemTier === 1 || itemTier === 2;
      const actualQty = pair ? Math.ceil(qty / 2) * 2 : qty;
      const craftRuns = pair ? actualQty / 2 : actualQty;
      const inTierRange = itemTier >= 1 && itemTier <= 3;

      if (inTierRange) add(l1ByTier[itemTier], item, actualQty);
      l1Time += getItemTimeSec(item, actualQty, false, tier);
      for (const ing of ingredientsOf(item)) {
        if (ing.type === "seafood") add(seafoodByStar[ing.star], `${ing.name}${ing.star}`, craftRuns * ing.amount);
        else if (ing.type === "sub" && inTierRange) add(subsByTier[itemTier], ing.name, craftRuns * ing.amount);
      }
    }

    for (const [item, qty] of positive(l2)) {
      const itemTier = ITEM_METADATA[item]?.tier ?? tier;
      const inTierRange = itemTier >= 1 && itemTier <= 3;
      if (inTierRange) add(l2ByTier[itemTier], item, qty);
      l2Time += getItemTimeSec(item, qty, false, tier);
      for (const ing of ingredientsOf(item)) {
        if (ing.type === "sub" && inTierRange) add(subsByTier[itemTier], ing.name, qty * ing.amount);
      }
    }

    for (const [id, qty] of tierCrafts) {
      if (qty <= 0) continue;
      const recipe = RECIPES.find(r => r.id === id);
      if (recipe) {
        add(finalsByTier[recipe.tier], id, qty);
        finalTime += getItemTimeSec(recipe.name, qty, true, tier);
      }
    }
  }

  if (timeReductionRate > 0) {
    l1Time = Math.floor(l1Time * (1 - timeReductionRate));
    l2Time = Math.floor(l2Time * (1 - timeReductionRate));
    finalTime = Math.floor(finalTime * (1 - timeReductionRate));
  }

  const nonEmpty = <T extends { items: Entry[] }>(groups: T[]) => groups.filter(g => g.items.length > 0);

  return {
    seafoodByTier: nonEmpty([1, 2, 3].map(star => ({
      star,
      items: positive(seafoodByStar[star]).sort(([a], [b]) => seafoodTypeIndex(a) - seafoodTypeIndex(b)),
    }))),
    subsByTier: nonEmpty([1, 2, 3].map(tier => ({ tier, items: sortBySub(positive(subsByTier[tier])) }))),
    l1ByTier: nonEmpty([1, 2, 3].map(tier => ({ tier, items: sortByOrder(Object.entries(l1ByTier[tier])) }))),
    l2ByTier: nonEmpty([1, 2, 3].map(tier => ({ tier, items: sortByOrder(Object.entries(l2ByTier[tier])) }))),
    finalsByTier: nonEmpty([1, 2, 3, 0].map(tier => ({ tier, items: positive(finalsByTier[tier]) }))),
    l1Time,
    l2Time,
    finalTime,
  };
}

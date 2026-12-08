import { MASTER_DATA, type CraftingItemName } from "@/lib/data/fisher";
import type { CalcInput } from "@/features/(fisher)/fisher/calculator/lib/calculate-seafood-profit";

// 중간재 재고까지 반영하는 독립 완전탐색 (MASTER_DATA 레시피만 사용, ILP 코드 미사용)
//
// 게임 규칙:
//  - 완성품 = 2단계 중간재(핵/결정/영약) 3종, 희석액 = 1성 핵 3 + 2성 결정 2 + 3성 영약 1
//  - 2단계 중간재 1회 제작 = 1개, 1단계 중간재(정수/에센스 2개, 엘릭서 1개) 1회 제작 = produces개
//  - 보유 중간재를 먼저 쓰고 모자란 만큼만 제작 (초과 제작은 이익을 늘리지 않으므로 최소 제작이 최적)
//
// 분해: 희석액 수량 t를 고정하면 성급별로 독립된 3변수 문제가 됨 → t 전수 × 성급별 (a, b, c) 전수
// 가지치기 근거: 완성품 수량이 늘면 중간재 수요·제작 횟수·어패류 사용량이 단조 증가 → 실현 불가능해지면 그 위는 모두 불가능

type L1 = { have: number; produces: number; seaKey: string; seaPerBatch: number; pool: number; subCost: number };
type L2 = { have: number; subCost: number; l1: [number, number][] };
type StarModel = { l1: L1[]; l2: L2[]; products: { value: number; l2: number[] }[]; zeroCost: boolean };

export class BruteForceTimeout extends Error {}

const subCost = (name: CraftingItemName, prices: Record<string, number>) =>
  MASTER_DATA[name].ingredients.reduce((s, ing) => (ing.type === "sub" ? s + (prices[ing.name] || 0) * ing.amount : s), 0);

const NAMES = Object.keys(MASTER_DATA) as CraftingItemName[];
const isProduct = (n: CraftingItemName) => MASTER_DATA[n].baseValue !== undefined;
const isL1 = (n: CraftingItemName) => !isProduct(n) && MASTER_DATA[n].ingredients.some(i => i.type === "seafood");
const isL2 = (n: CraftingItemName) => !isProduct(n) && !isL1(n);

function buildStar(star: number, input: CalcInput, withProducts: boolean) {
  const { inventory, prices, intermediateInventory, alchemyBonus } = input;
  const l1Names = NAMES.filter(n => isL1(n) && MASTER_DATA[n].tier === star);
  const l2Names = NAMES.filter(n => isL2(n) && MASTER_DATA[n].tier === star);
  const l1: L1[] = l1Names.map(n => {
    const sea = MASTER_DATA[n].ingredients.find(i => i.type === "seafood")!;
    if (sea.type !== "seafood") throw new Error("unreachable");
    const seaKey = `${sea.name}${sea.star}`;
    return {
      have: intermediateInventory[n] || 0, produces: MASTER_DATA[n].produces ?? 1, seaKey,
      seaPerBatch: sea.amount, pool: inventory[seaKey] || 0, subCost: subCost(n, prices),
    };
  });
  const l2: L2[] = l2Names.map(n => ({
    have: intermediateInventory[n] || 0,
    subCost: subCost(n, prices),
    l1: MASTER_DATA[n].ingredients.flatMap(i => (i.type === "item" ? [[l1Names.indexOf(i.name), i.amount] as [number, number]] : [])),
  }));
  if (l2.some(x => x.l1.some(([k]) => k < 0))) throw new Error(`star ${star}: 2단계 재료가 1단계가 아님`);
  const products = !withProducts ? [] : NAMES.filter(n => isProduct(n) && MASTER_DATA[n].tier === star).map(n => {
    const def = MASTER_DATA[n];
    const l2Req = new Array(l2.length).fill(0);
    def.ingredients.forEach(i => {
      if (i.type !== "item") throw new Error(`${n}: 완성품 재료가 중간재가 아님`);
      l2Req[l2Names.indexOf(i.name)] += i.amount;
    });
    return { value: Math.floor(def.baseValue! * (1 + alchemyBonus)) - subCost(n, prices), l2: l2Req };
  });
  const zeroCost = l1.every(x => x.subCost === 0) && l2.every(x => x.subCost === 0) && products.every(p => p.value > 0);
  return { model: { l1, l2, products, zeroCost } as StarModel, l2Names };
}

// 2단계 수요 d → 부재료 비용, 실현 불가능하면 -1
function evaluate(m: StarModel, d: number[], d1: number[]): number {
  let cost = 0;
  d1.fill(0);
  for (let j = 0; j < m.l2.length; j++) {
    const b = d[j] - m.l2[j].have;
    if (b <= 0) continue;
    cost += b * m.l2[j].subCost;
    for (const [k, amt] of m.l2[j].l1) d1[k] += amt * b;
  }
  for (let k = 0; k < m.l1.length; k++) {
    const x = m.l1[k];
    const need = d1[k] - x.have;
    if (need <= 0) continue;
    const b = Math.ceil(need / x.produces);
    if (b * x.seaPerBatch > x.pool) return -1;
    cost += b * x.subCost;
  }
  return cost;
}

// 성급 하나: 기본 수요(희석액 몫) 위에 완성품 (a, b, c)를 얹어 최대 순이익, 기본 수요만으로 불가능하면 -Infinity
function solveStar(m: StarModel, base: number[], deadline: number): number {
  const d = base.slice(), d1 = new Array(m.l1.length).fill(0);
  const P = m.products;
  const cost = (a: number, b: number, c: number) => {
    for (let j = 0; j < d.length; j++) d[j] = base[j] + (P.length ? P[0].l2[j] * a + P[1].l2[j] * b + P[2].l2[j] * c : 0);
    return evaluate(m, d, d1);
  };
  const value = (a: number, b: number, c: number) => P[0].value * a + P[1].value * b + P[2].value * c;

  const c0 = cost(0, 0, 0);
  if (c0 < 0) return -Infinity;
  if (P.length === 0) return -c0;
  if (P.length !== 3) throw new Error(`성급당 완성품 3종 가정 위반: ${P.length}`);

  let best = -c0;
  if (m.zeroCost) {
    // 부재료 비용 0이고 완성품 가치 > 0 → 목적함수가 각 수량에 대해 순증가 → (a, b)마다 실현 가능한 최대 c만 보면 됨.
    // 최대 c는 a, b에 대해 비증가이므로 포인터를 내리기만 하면 됨.
    let cStart = -1;
    for (let a = 0; ; a++) {
      if (Date.now() > deadline) throw new BruteForceTimeout();
      if (cost(a, 0, 0) < 0) break;
      let c: number;
      if (cStart < 0) { c = 0; while (cost(a, 0, c + 1) >= 0) c++; }
      else { c = cStart; while (c > 0 && cost(a, 0, c) < 0) c--; }
      cStart = c;
      for (let b = 0; ; b++) {
        while (c >= 0 && cost(a, b, c) < 0) c--;
        if (c < 0) break;
        const v = value(a, b, c);
        if (v > best) best = v;
      }
    }
    return best;
  }
  for (let a = 0; ; a++) {
    if (Date.now() > deadline) throw new BruteForceTimeout();
    if (cost(a, 0, 0) < 0) break;
    for (let b = 0; ; b++) {
      if (cost(a, b, 0) < 0) break;
      for (let c = 0; ; c++) {
        const k = cost(a, b, c);
        if (k < 0) break;
        const v = value(a, b, c) - k;
        if (v > best) best = v;
      }
    }
  }
  return best;
}

export function bruteForceFull(input: CalcInput, timeLimitMs = Infinity): number {
  const deadline = Date.now() + timeLimitMs;
  const { extractMode, prices, alchemyBonus } = input;
  const withProducts = extractMode !== "only";
  const stars = [1, 2, 3].map(s => buildStar(s, input, withProducts));

  const tonicName: CraftingItemName = NAMES.find(n => isProduct(n) && MASTER_DATA[n].tier === 0)!;
  const tonic = MASTER_DATA[tonicName];
  const tonicValue = Math.floor(tonic.baseValue! * (1 + alchemyBonus)) - subCost(tonicName, prices);
  const tonicDemand = stars.map(({ l2Names }) => l2Names.map(n =>
    tonic.ingredients.reduce((s, i) => (i.type === "item" && i.name === n ? s + i.amount : s), 0)));
  const tonicSubOnly = tonic.ingredients.every(i => i.type === "item" ? isL2(i.name) : i.type === "sub");
  if (!tonicSubOnly) throw new Error("희석액 재료 구조 가정 위반");

  const maxT = extractMode === "exclude" ? 0 : Infinity;
  let best = -Infinity;
  for (let t = 0; t <= maxT; t++) {
    let total = t * tonicValue;
    for (let s = 0; s < 3 && total > -Infinity; s++) {
      total += solveStar(stars[s].model, tonicDemand[s].map(q => q * t), deadline);
    }
    if (total === -Infinity) break;
    if (total > best) best = total;
  }
  return best;
}

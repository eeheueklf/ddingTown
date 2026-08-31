import { cdn } from '@/lib/utils/cdn';
import {
  NPCS, GRADE_CUBE, GRADE_MILK, CUP_CUBE,
  type NpcGrade, type NpcInfo, type CoffeeItem,
} from '@/lib/data/farmer_barista';

export type Orders = Record<NpcGrade, Record<string, number>>;

export const DEFAULT_ORDERS: Orders = { C: {}, B: {}, A: {}, S: {} };

export const INSTANT_COFFEE = {
  name: '인스턴트 커피',
  price: 20000,
  material: { name: '커피 가루', amount: 10 },
  image: cdn('/img/farmer/barista/coffee/mix_coffee.png'),
};

export const MATERIAL_CATEGORIES: { label: string; keys: string[] }[] = [
  { label: '컵', keys: ['머그컵', '유리컵'] },
  { label: '기본 재료', keys: ['커피 가루', '뜨거운 큐브', '차가운 큐브', '스팀 우유'] },
  { label: '분말', keys: ['검정 분말', '초코 분말', '순백 분말', '눈꽃 분말', '숯 분말', '버섯 분말', '돌 분말', '녹색 분말'] },
  { label: '특수 재료', keys: ['양귀비', '피뢰침', '짙은 참나무 잎', '심층암', '쿠키', '흑요석', '키 작은 잔디', '벚나무 원목', '섬록암', '철 문', '자수정 블록', '황금 당근'] },
];

export const MATERIAL_IMAGE: Record<string, string> = {
  '머그컵': cdn('/img/farmer/barista/mug_cup.png'),
  '유리컵': cdn('/img/farmer/barista/glass_cup.png'),
  '커피 가루': cdn('/img/farmer/barista/coffee_powder.png'),
  '뜨거운 큐브': cdn('/img/farmer/barista/hot_cube.png'),
  '차가운 큐브': cdn('/img/farmer/barista/cold_cube.png'),
  '스팀 우유': cdn('/img/farmer/barista/steamed_milk.png'),
  '검정 분말': cdn('/img/farmer/barista/black_powder.png'),
  '초코 분말': cdn('/img/farmer/barista/choco_powder.png'),
  '순백 분말': cdn('/img/farmer/barista/purewhite_powder.png'),
  '눈꽃 분말': cdn('/img/farmer/barista/snow_powder.png'),
  '숯 분말': cdn('/img/farmer/barista/charcoal_powder.png'),
  '버섯 분말': cdn('/img/farmer/barista/mushroom_powder.png'),
  '돌 분말': cdn('/img/farmer/barista/stone_powder.png'),
  '녹색 분말': cdn('/img/farmer/barista/green_powder.png'),
  '양귀비': cdn('/img/farmer/barista/Invicon_Poppy.png'),
  '피뢰침': cdn('/img/farmer/barista/Lightning_Rod.png'),
  '심층암': cdn('/img/farmer/barista/deepslate.png'),
  '쿠키': cdn('/img/farmer/barista/cookie.png'),
  '흑요석': cdn('/img/farmer/barista/Invicon_Obsidian.png'),
  '키 작은 잔디': cdn('/img/farmer/barista/Invicon_Short_Grass.png'),
  '벚나무 원목': cdn('/img/farmer/barista/Invicon_Cherry_Log.png'),
  '철 문': cdn('/img/farmer/barista/Invicon_Iron_Door.png'),
  '자수정 블록': cdn('/img/farmer/barista/Invicon_Block_of_Amethyst.png'),
  '황금 당근': cdn('/img/farmer/barista/Invicon_Golden_Carrot.png'),
  '짙은 참나무 잎': cdn('/img/farmer/barista/Dark_Oak_Leaves.webp'),
  '섬록암': cdn('/img/farmer/barista/Polished_Diorite.webp'),
};

export type CoffeeResultRow = CoffeeItem & { qty: number; revenue: number };

export type NpcResult = {
  npc: NpcInfo;
  coffeeResults: CoffeeResultRow[];
  npcRevenue: number;
};

export type BaristaRevenueResult = {
  totalRevenue: number;
  coffeeRevenue: number;
  instantRevenue: number;
  npcResults: NpcResult[];
};

export const EMPTY_BARISTA_RESULT: BaristaRevenueResult = {
  totalRevenue: 0,
  coffeeRevenue: 0,
  instantRevenue: 0,
  npcResults: [],
};

export function calculateBaristaRevenue(
  orders: Orders,
  instantQty: number,
  coffeePriceBonus: number,
): BaristaRevenueResult {
  const priceMultiplier = 1 + coffeePriceBonus / 100;
  let coffeeRevenue = 0;

  const npcResults: NpcResult[] = NPCS.map(npc => {
    const npcOrders = orders[npc.grade] ?? {};
    const coffeeResults: CoffeeResultRow[] = npc.coffees
      .filter(c => (npcOrders[c.name] ?? 0) > 0)
      .map(c => {
        const qty = npcOrders[c.name] ?? 0;
        const revenue = Math.round(c.price * priceMultiplier) * qty;
        coffeeRevenue += revenue;
        return { ...c, qty, revenue };
      });
    return { npc, coffeeResults, npcRevenue: coffeeResults.reduce((s, r) => s + r.revenue, 0) };
  });

  const instantRevenue = INSTANT_COFFEE.price * instantQty;
  const totalRevenue = coffeeRevenue + instantRevenue;

  return { totalRevenue, coffeeRevenue, instantRevenue, npcResults };
}

export function calculateBaristaMaterials(
  orders: Orders,
  instantQty: number,
): Record<string, number> {
  const totals: Record<string, number> = {};
  const add = (name: string, amount: number) => { totals[name] = (totals[name] ?? 0) + amount; };

  NPCS.forEach(npc => {
    const npcOrders = orders[npc.grade] ?? {};
    npc.coffees.forEach(coffee => {
      const qty = npcOrders[coffee.name] ?? 0;
      if (qty <= 0) return;
      add(coffee.cup, qty);
      add('커피 가루', coffee.powderCount * qty);
      add(CUP_CUBE[coffee.cup], GRADE_CUBE[coffee.grade] * qty);
      const milk = GRADE_MILK[coffee.grade];
      if (milk > 0) add('스팀 우유', milk * qty);
      add(coffee.powderName, coffee.powderCount * qty);
      if (coffee.specialIngredient) add(coffee.specialIngredient.name, coffee.specialIngredient.amount * qty);
    });
  });

  if (instantQty > 0) {
    add(INSTANT_COFFEE.material.name, INSTANT_COFFEE.material.amount * instantQty);
  }

  return totals;
}

export function pickRandomTip(
  npcResults: NpcResult[],
): string | null {
  const tips: string[] = [];
  npcResults.forEach(({ npc, coffeeResults }) => {
    if (coffeeResults.length === 0) return;
    npc.npcTips?.forEach(t => tips.push(t));
    coffeeResults.forEach(c => { if (c.tip) tips.push(c.tip); });
  });
  if (tips.length === 0) return null;
  return tips[Math.floor(Math.random() * tips.length)];
}

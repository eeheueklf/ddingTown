import { calculateSeafoodProfit } from "@/features/(fisher)/fisher/calculator/lib/calculate-seafood-profit";
import { simulatePlan, type CalcInput } from "@/features/(fisher)/fisher/calculator/lib/seafood-plan";
import { RECIPES } from "@/lib/data/fisher";
import { makeRandomInput, mulberry32, SEAFOOD_KEYS } from "./inputs";

const rng = mulberry32(7);
const MAX_TOTAL = 5_000;
const SHOW = 3;
const examples: { input: CalcInput; plan: Record<string, number>; reasons: string[] }[] = [];

function diagnose(input: CalcInput, plan: Record<string, number>): string[] {
  const reasons: string[] = [];
  const need: Record<string, number> = {};
  for (const [recipeId, count] of Object.entries(plan)) {
    if (!count) continue;
    const recipe = RECIPES.find(r => r.id === recipeId);
    if (!recipe) continue;
    for (const { seafood, star, amount } of recipe.req) {
      const key = `${seafood}${star}`;
      need[key] = (need[key] ?? 0) + amount * count;
    }
  }
  for (const key of SEAFOOD_KEYS) {
    const required = need[key] ?? 0;
    if (!required) continue;
    const star = Number(key.slice(-1));
    const effective = star === 3 ? required : Math.ceil(required / 2) * 2;
    const stock = input.inventory[key] ?? 0;
    if (effective > stock) {
      reasons.push(`${key}: 필요 ${required} → 배치 올림 ${effective} > 재고 ${stock}`);
    }
  }
  return reasons;
}

for (let i = 0; examples.length < SHOW && i < 20000; i++) {
  const input = makeRandomInput(rng, MAX_TOTAL, i % 2 === 1);
  input.prices = {};
  input.extractMode = "all";
  const r = calculateSeafoodProfit(input);
  const ev = simulatePlan(input, r.craftResults);
  if (!ev.feasible) {
    const reasons = diagnose(input, r.craftResults);
    examples.push({ input, plan: r.craftResults, reasons });
  }
}

for (const [i, ex] of examples.entries()) {
  console.log(`\n=== 실현불가 케이스 #${i + 1} ===`);
  console.log("재고:", JSON.stringify(Object.fromEntries(Object.entries(ex.input.inventory).filter(([, v]) => v > 0))));
  console.log("mode:", ex.input.extractMode, "| alchemyBonus:", ex.input.alchemyBonus);
  console.log("계산기 반환 plan:", JSON.stringify(Object.fromEntries(Object.entries(ex.plan).filter(([, v]) => v > 0))));
  console.log("원인:");
  for (const r of ex.reasons) console.log("  -", r);
}

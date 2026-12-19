import { calculateSeafoodProfit } from "@/features/(fisher)/fisher/calculator/lib/calculate-seafood-profit";
import { simulatePlan } from "@/features/(fisher)/fisher/calculator/lib/seafood-plan";
const input = JSON.parse(`{"inventory":{"굴1":4,"소라1":2,"문어1":3,"미역1":2,"성게1":4,"굴2":2,"소라2":3,"문어2":2,"미역2":3,"성게2":3,"굴3":3,"소라3":2,"문어3":2,"미역3":3,"성게3":4},"prices":{"화강암":5504,"벚나무잎":5248},"extractMode":"all","intermediateInventory":{},"alchemyBonus":0.05}`);
const r = calculateSeafoodProfit(input);
console.log(r.craftResults, r.netProfit, r.usedSubs, r.leftovers, r.leftoverIntermediates, simulatePlan(input, r.craftResults).feasible);
for (const plan of [{ t3_0star_tonic: 1, t3_3star_shard: 1 }, { t3_0star_tonic: 1, t3_3star_shard: 1, t3_1star_powder: 0 }] as Record<string, number>[]) console.log(plan, simulatePlan(input, plan).result.netProfit);

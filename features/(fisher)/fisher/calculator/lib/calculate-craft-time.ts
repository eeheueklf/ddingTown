import { RECIPES, RECIPE_STEPS } from "@/lib/data/fisher";

export function getItemTimeSec(name: string, qty: number, isFinal: boolean, tier: number): number {
  if (isFinal) {
    if (tier === 1 || tier === 2) return qty * 30;
    if (tier === 0 || tier === 3) return qty * 60;
  } else {
    if (name.endsWith("정수")) return Math.ceil(qty / 2) * 5;
    if (name.endsWith("핵")) return qty * 10;
    if (name.endsWith("에센스")) return Math.ceil(qty / 2) * 5;
    if (name.endsWith("결정")) return qty * 10;
    if (name.endsWith("엘릭서")) return qty * 10;
    if (name.endsWith("영약")) return qty * 20;
  }
  return 0;
}

export function calculateCraftTime(
  craftResults: Record<string, number>,
  timeReductionRate: number = 0,
): number {
  let totalSec = 0;
  for (const [id, qty] of Object.entries(craftResults)) {
    if (!qty) continue;
    const recipe = RECIPES.find(r => r.id === id);
    if (!recipe) continue;
    const steps = RECIPE_STEPS[id];
    if (!steps) continue;
    for (const [item, count] of Object.entries(steps.level1)) {
      totalSec += getItemTimeSec(item, count * qty, false, recipe.tier);
    }
    for (const [item, count] of Object.entries(steps.level2)) {
      totalSec += getItemTimeSec(item, count * qty, false, recipe.tier);
    }
  }
  return Math.floor(totalSec * (1 - timeReductionRate));
}

export function formatCraftTime(seconds: number): string {
  if (seconds <= 0) return "0초";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const parts: string[] = [];
  if (h > 0) parts.push(`${h}시간`);
  if (m > 0) parts.push(`${m}분`);
  if (s > 0) parts.push(`${s}초`);
  return parts.join(" ");
}

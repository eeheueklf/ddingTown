import { T1_ITEMS } from "@/lib/data/fisher";

export type ParseT1Result =
  | { ok: true; data: Record<string, number> }
  | { ok: false; count: number };

export function parseT1Text(text: string): ParseT1Result {
  const tokens = text.split(/[\s,]+/).filter(t => t.length > 0);
  const nums = tokens.map(t => (/^\d+$/.test(t) ? parseInt(t, 10) : NaN));

  if (nums.length !== T1_ITEMS.length || nums.some(n => isNaN(n))) {
    return { ok: false, count: nums.filter(n => !isNaN(n)).length };
  }

  const data: Record<string, number> = {};
  T1_ITEMS.forEach((key, i) => { data[key] = Math.max(0, nums[i]); });
  return { ok: true, data };
}

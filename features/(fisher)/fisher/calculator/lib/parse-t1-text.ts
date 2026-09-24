const T1_KEYS = [
  "수호의 정수", "파동의 정수", "혼란의 정수", "생명의 정수", "부식의 정수",
  "수호 에센스", "파동 에센스", "혼란 에센스", "생명 에센스", "부식 에센스",
  "수호의 엘릭서", "파동의 엘릭서", "혼란의 엘릭서", "생명의 엘릭서", "부식의 엘릭서",
];

export type ParseT1Result =
  | { ok: true; data: Record<string, number> }
  | { ok: false; count: number };

export function parseT1Text(text: string): ParseT1Result {
  const tokens = text.split(/[\s,]+/).filter(t => t.length > 0);
  const nums = tokens.map(t => (/^\d+$/.test(t) ? parseInt(t, 10) : NaN));

  if (nums.length !== 15 || nums.some(n => isNaN(n))) {
    return { ok: false, count: nums.filter(n => !isNaN(n)).length };
  }

  const data: Record<string, number> = {};
  T1_KEYS.forEach((key, i) => { data[key] = Math.max(0, nums[i]); });
  return { ok: true, data };
}

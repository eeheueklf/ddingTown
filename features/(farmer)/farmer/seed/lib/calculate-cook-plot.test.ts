import {
  CROP_BASE_DROP,
  calcEffectiveDrop,
  calcPlotAllocation,
  calcWeights,
} from "./calculate-cook-plot";

const NO_SKILL_WEIGHTS = calcWeights({
  tomato: calcEffectiveDrop(CROP_BASE_DROP.tomato, 0, 0),
  onion: calcEffectiveDrop(CROP_BASE_DROP.onion, 0, 0),
  garlic: calcEffectiveDrop(CROP_BASE_DROP.garlic, 0, 0),
});
const LASAGNA_BASES = { tomato: 1, onion: 1, garlic: 1 };

describe("calcPlotAllocation", () => {
  it("경작지 70칸, 토마토 라자냐는 22 / 30 / 18로 나눈다", () => {
    expect(calcPlotAllocation(70, LASAGNA_BASES, NO_SKILL_WEIGHTS)).toEqual({
      tomato: 22,
      onion: 30,
      garlic: 18,
    });
  });

  it("70~2000칸 모두 남는 칸 없이 배분한다", () => {
    for (let plots = 70; plots <= 2000; plots++) {
      const a = calcPlotAllocation(plots, LASAGNA_BASES, NO_SKILL_WEIGHTS);
      expect(a.tomato + a.onion + a.garlic).toBe(plots);
    }
  });
});

describe("calcEffectiveDrop", () => {
  it("스킬이 없으면 기본 대왕 확률 0.02%를 쓴다", () => {
    expect(calcEffectiveDrop(2, 0, 0)).toBeCloseTo(2 * (1 + 6 * 0.0002), 10);
  });

  it("대왕 작물 스킬은 기본 확률을 더하지 않고 대체한다 (Lv.4 = 5%)", () => {
    expect(calcEffectiveDrop(2, 4, 7)).toBeCloseTo(2.9, 10);
  });
});

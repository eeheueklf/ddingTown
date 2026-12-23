import { calcEngravingCostBetween, DEFAULT_GAME_PRICES, enhanceCostBetween, skillCostBetween } from "./expert-cost";

describe("calcEngravingCostBetween", () => {
  it("시세가 있는 등급 중 기대 비용이 가장 낮은 등급을 쓴다", () => {
    const stonePrices = { rough: 1, neat: 100, precise: 100 };
    const result = calcEngravingCostBetween("Normal", stonePrices, 0, 1, 2);
    expect(result.contracts).toBe(5);
    expect(result.total).toBeCloseTo((10_000 + 32_000 + 100_000) / 0.1);
  });

  it("시세가 없는 등급은 비교에서 뺀다", () => {
    const result = calcEngravingCostBetween("Normal", { rough: 0, neat: 0, precise: 50 }, 0, 1, 0);
    expect(result.total).toBeCloseTo((500_000 + 100_000) / 0.3);
  });

  it("시세가 하나도 없으면 골드와 계약서 비용만으로 계산한다", () => {
    const result = calcEngravingCostBetween("Normal", undefined, 0, 1, 0);
    expect(result.total).toBeCloseTo(32_000 / 0.1);
  });

  it("여러 레벨의 비용과 계약서를 더한다", () => {
    const stonePrices = { rough: 10, neat: 20, precise: 30 };
    const levels = [0, 1, 2].map((lv) => calcEngravingCostBetween("Epic", stonePrices, lv, lv + 1, 2.6));
    const result = calcEngravingCostBetween("Epic", stonePrices, 0, 3, 2.6);
    expect(result.contracts).toBe(30);
    expect(result.total).toBeCloseTo(levels.reduce((sum, level) => sum + level.total, 0));
  });
});

describe("skillCostBetween", () => {
  const table = [{ gold: 100, stone: 1, point: 2 }, { gold: 200, stone: 3 }];
  const prices = { ...DEFAULT_GAME_PRICES, skillPointPrice: 1000 };

  it("골드, 어빌리티 스톤, 스킬 포인트 값을 더한다", () => {
    expect(skillCostBetween(table, 0, 2, prices, false, false)).toEqual({ gold: 300, stone: 4, point: 2, cost: 300 + 72_000 + 2000 });
  });

  it("제외한 값은 비용에 넣지 않는다", () => {
    expect(skillCostBetween(table, 0, 2, prices, true, true).cost).toBe(300);
  });
});

describe("enhanceCostBetween", () => {
  it("같은 단계면 0이고 구간 비용은 단계별 합과 같다", () => {
    expect(enhanceCostBetween(3, 3, DEFAULT_GAME_PRICES)).toBe(0);
    const steps = [0, 1, 2].reduce((sum, lv) => sum + enhanceCostBetween(lv, lv + 1, DEFAULT_GAME_PRICES), 0);
    expect(enhanceCostBetween(0, 3, DEFAULT_GAME_PRICES)).toBeCloseTo(steps);
  });
});

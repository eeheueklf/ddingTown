import { calculateStoneRevenue } from "./calculate-stone-revenue";

const PRICES = {
  "farmer:FRUIT_SPEED:precise": { price: 291_591 },
  "farmer:SEED_LUCK:precise": { price: 325_927 },
  "farmer:BEAN_LUCK:precise": { price: 629_140 },
  "farmer:DEW_SEARCH:precise": { price: 397_349 },
  "farmer:HARVEST_SPEED:precise": { price: 276_080 },
  "farmer:HARVEST_BOOST:precise": { price: 418_144 },
  "farmer:FRUIT_SPEED:neat": { price: 199_680 },
  "hunter:LOOT_LUCK:neat": { price: 100_000 },
};

describe("calculateStoneRevenue", () => {
  it("정교한 각인석 6종 12개는 4,233,155골드다", () => {
    const result = calculateStoneRevenue({
      "farmer:FRUIT_SPEED:precise": 4,
      "farmer:SEED_LUCK:precise": 2,
      "farmer:BEAN_LUCK:precise": 1,
      "farmer:DEW_SEARCH:precise": 1,
      "farmer:HARVEST_SPEED:precise": 2,
      "farmer:HARVEST_BOOST:precise": 2,
    }, PRICES);
    expect(result.groups).toHaveLength(1);
    expect(result.groups[0]).toMatchObject({ grade: "precise", revenue: 4_233_155 });
    expect(result.totalRevenue).toBe(4_233_155);
    expect(result.unpricedCount).toBe(0);
  });

  it("여러 직업을 등급별로 묶어 합산하고 0개는 뺀다", () => {
    const result = calculateStoneRevenue({
      "farmer:FRUIT_SPEED:neat": 3,
      "hunter:LOOT_LUCK:neat": 2,
      "farmer:FRUIT_SPEED:precise": 1,
      "farmer:SEED_LUCK:precise": 0,
    }, PRICES);
    expect(result.groups.map((g) => [g.grade, g.revenue])).toEqual([
      ["neat", 799_040],
      ["precise", 291_591],
    ]);
    expect(result.totalRevenue).toBe(1_090_631);
  });

  it("직업을 지정하면 그 직업의 각인석만 합산한다", () => {
    const counts = { "farmer:FRUIT_SPEED:neat": 3, "hunter:LOOT_LUCK:neat": 2, "miner:MINE_CART:neat": 1 };
    const result = calculateStoneRevenue(counts, PRICES, "hunter");
    expect(result.groups.flatMap((g) => g.rows.map((r) => r.key))).toEqual(["hunter:LOOT_LUCK:neat"]);
    expect(result.totalRevenue).toBe(200_000);
    expect(result.unpricedCount).toBe(0);
  });

  it("시세 없는 각인석은 합계에서 빼고 개수로 센다", () => {
    const result = calculateStoneRevenue({
      "farmer:FRUIT_SPEED:neat": 1,
      "miner:MINE_CART:neat": 3,
    }, PRICES);
    expect(result.totalRevenue).toBe(199_680);
    expect(result.unpricedCount).toBe(3);
    expect(result.groups[0].rows.find((r) => r.key === "miner:MINE_CART:neat")).toMatchObject({
      revenue: null,
    });
  });
});

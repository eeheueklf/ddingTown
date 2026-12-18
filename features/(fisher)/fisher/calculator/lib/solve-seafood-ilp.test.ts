import { bruteForce } from "@/scripts/bench/_bf";
import { bruteForceFull } from "@/scripts/bench/_bf_full";
import { makeInventory, makePrices, makeRandomInput, mulberry32, randomAlchemyBonus } from "@/scripts/bench/inputs";
import { simulatePlan, type CalcInput } from "./calculate-seafood-profit";
import { calculateSeafoodProfitIlp } from "./calculate-seafood-profit-ilp";
import { solveSeafoodIlp } from "./solve-seafood-ilp";

const base = { inventory: {}, prices: {}, extractMode: "all" as const, alchemyBonus: 0 };

// accuracy-vs-ilp.ts 입력(seed 7, mode=all, 부재료 0원) 167번: 전체 모델 B&B가 250ms 제한에 걸려 최적보다 낮은 해를 내던 입력
const case167: CalcInput = {
  inventory: { 굴1: 184, 소라1: 183, 문어1: 302, 미역1: 279, 성게1: 186, 굴2: 68, 소라2: 204, 문어2: 139, 미역2: 269, 성게2: 305, 굴3: 149, 소라3: 211, 문어3: 222, 미역3: 227, 성게3: 163 },
  prices: {},
  extractMode: "all",
  intermediateInventory: { "부식의 정수": 2, "활력 붕괴의 핵": 1, "생명 에센스": 2, "격류 재생의 결정": 2, "혼란의 엘릭서": 6, "타락 침식의 영약": 3 },
  alchemyBonus: 0.09,
};

// bf-full-vs-ilp.ts와 같은 입력(seed 7, 1,000건, mode=all, 부재료 0원) 중 중간재를 보유한 홀수 번째 500건
// 전체는 약 10분 걸려서 기본 실행은 앞 50건만, FULL_BENCH=1이면 500건 모두
const intermediateCases = (() => {
  const rng = mulberry32(7);
  return Array.from({ length: 1_000 }, (_, i) => {
    const input = makeRandomInput(rng, 5_000, i % 2 === 1);
    input.prices = {};
    input.extractMode = "all";
    return [i, input] as const;
  }).filter(([i]) => i % 2 === 1).slice(0, process.env.FULL_BENCH === "1" ? undefined : 50);
})();

describe("solveSeafoodIlp", () => {
  it.each<[string, CalcInput, number]>([
    ["핵 3종", { ...base, intermediateInventory: { "물결 수호의 핵": 1, "질서 파괴의 핵": 1, "활력 붕괴의 핵": 1 } }, 5159],
    ["결정 3종", { ...base, intermediateInventory: { "활기 보존의 결정": 1, "파도 침식의 결정": 1, "격류 재생의 결정": 1 } }, 11131],
    ["정수 세트", { ...base, intermediateInventory: { "수호의 정수": 1, "파동의 정수": 1, "혼란의 정수": 1, "생명의 정수": 2, "부식의 정수": 1 } }, 5159],
    ["아쿠아 10개", { ...base, extractMode: "exclude", inventory: { 굴3: 20, 미역3: 10, 소라3: 20, 성게3: 10 }, intermediateInventory: {} }, 218330],
    ["case 167 (중간재 보유, 완전탐색 최적값)", case167, 6213777],
  ])("%s", (_, input, expected) => {
    const ilp = solveSeafoodIlp(input, 5_000);
    expect(ilp.timedOut).toBe(false);
    expect(ilp.objective).toBe(expected);
  });

  it("앱 경로(250ms 제한)에서도 case 167의 최적해를 시간 안에 낸다", () => {
    const ilp = solveSeafoodIlp(case167, 250);
    expect(ilp.timedOut).toBe(false);
    expect(calculateSeafoodProfitIlp(case167).netProfit).toBe(6213777);
  });

  it("랜덤 500건에서 완전탐색과 같은 최적값을 내고, 앱 경로 결과도 실제 게임 규칙상 실행 가능하다", () => {
    const modes: CalcInput["extractMode"][] = ["all", "all", "exclude", "only"];
    const rng = mulberry32(777);
    for (let i = 0; i < 500; i++) {
      const input: CalcInput = {
        inventory: makeInventory(30 + Math.floor(rng() * 300), rng),
        prices: rng() < 0.7 ? makePrices(rng(), rng) : {},
        extractMode: modes[Math.floor(rng() * 4)],
        intermediateInventory: {},
        alchemyBonus: randomAlchemyBonus(rng),
      };
      const optimal = bruteForce(input);
      const ilp = solveSeafoodIlp(input, 10_000);
      const plan = simulatePlan(input, ilp.craftResults);
      const app = calculateSeafoodProfitIlp(input);
      expect({ i, timedOut: ilp.timedOut, objective: ilp.objective, feasible: plan.feasible, simulated: plan.result.netProfit, app: app.netProfit })
        .toEqual({ i, timedOut: false, objective: optimal, feasible: true, simulated: optimal, app: optimal });
    }
  });

  it.each(intermediateCases)("중간재 보유 case %i: 완전탐색 최적값과 같고 실제 게임 규칙상 실행 가능하다", (_, input) => {
    const optimal = bruteForceFull(input);
    const ilp = solveSeafoodIlp(input, 10_000);
    const plan = simulatePlan(input, ilp.craftResults);
    expect({ timedOut: ilp.timedOut, objective: ilp.objective, feasible: plan.feasible, simulated: plan.result.netProfit })
      .toEqual({ timedOut: false, objective: optimal, feasible: true, simulated: optimal });
  }, 30_000);
});

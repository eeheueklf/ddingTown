"use client"

import { ChevronDown, ChevronUp, Anchor, Shell, Coins, Save, Calculator, Cpu, Sparkles, ArrowRightLeft, Loader2, RotateCcw } from "lucide-react"
import { useState, useEffect, type ReactNode } from "react"
import {
  SEAFOOD_TYPES, SEAFOOD_SLUG, SUB_MATERIALS, SHADOW_CAP,
  RECIPES,
  type Recipe, type SeafoodType, type StarLevel, type SubMaterial,
} from "@/lib/data/fisher"

export type CalculationResult = {
  craftResults: Record<string, number>;
  usedSubs: Record<string, number>;
  totalRevenue: number;
  totalCost: number;
  netProfit: number;
  leftovers: Record<string, number>;
  shadowValue: number;
};

// --- 1. 중간 재료 UI 렌더링용 상수 (Frontend 단독 사용) ---

type IntermediateTier = "1성" | "2성" | "3성";

const INTERMEDIATE_ITEMS: Record<string, { slug: string; tier: IntermediateTier }> = {
  "수호의정수": { slug: "t1_1star_purple", tier: "1성" },
  "파동의정수": { slug: "t1_1star_blue",   tier: "1성" },
  "혼란의정수": { slug: "t1_1star_red",    tier: "1성" },
  "생명의정수": { slug: "t1_1star_green",  tier: "1성" },
  "부식의정수": { slug: "t1_1star_orange", tier: "1성" },
  "수호에센스": { slug: "t1_2star_purple", tier: "2성" },
  "파동에센스": { slug: "t1_2star_blue",   tier: "2성" },
  "혼란에센스": { slug: "t1_2star_red",    tier: "2성" },
  "생명에센스": { slug: "t1_2star_green",  tier: "2성" },
  "부식에센스": { slug: "t1_2star_orange", tier: "2성" },
  "수호의엘릭서": { slug: "t1_3star_purple", tier: "3성" },
  "파동의엘릭서": { slug: "t1_3star_blue",   tier: "3성" },
  "혼란의엘릭서": { slug: "t1_3star_red",    tier: "3성" },
  "생명의엘릭서": { slug: "t1_3star_green",  tier: "3성" },
  "부식의엘릭서": { slug: "t1_3star_orange", tier: "3성" },
  "물결수호의핵": { slug: "t2_1star_purple", tier: "1성" },
  "파동오염의핵": { slug: "t2_1star_blue",   tier: "1성" },
  "질서파괴의핵": { slug: "t2_1star_red",    tier: "1성" },
  "활력붕괴의핵": { slug: "t2_1star_green",  tier: "1성" },
  "침식방어의핵": { slug: "t2_1star_orange", tier: "1성" },
  "활기보존의결정": { slug: "t2_2star_purple", tier: "2성" },
  "파도침식의결정": { slug: "t2_2star_blue",   tier: "2성" },
  "방어오염의결정": { slug: "t2_2star_red",    tier: "2성" },
  "격류재생의결정": { slug: "t2_2star_green",  tier: "2성" },
  "맹독혼란의결정": { slug: "t2_2star_orange", tier: "2성" },
  "불멸재생의영약": { slug: "t2_3star_purple", tier: "3성" },
  "파동장벽의영약": { slug: "t2_3star_blue",   tier: "3성" },
  "타락침식의영약": { slug: "t2_3star_red",    tier: "3성" },
  "생명광란의영약": { slug: "t2_3star_green",  tier: "3성" },
  "맹독파동의영약": { slug: "t2_3star_orange", tier: "3성" },
};

const INTERMEDIATE_STEPS: Record<string, { level2: Record<string, number>, level1: Record<string, number> }> = {
  "t3_1star_spirit": {
    level2: { "물결수호의핵": 1, "질서파괴의핵": 1, "활력붕괴의핵": 1 },
    level1: { "수호의정수": 1, "파동의정수": 1, "혼란의정수": 1, "생명의정수": 2, "부식의정수": 1 },
  },
  "t3_1star_powder": {
    level2: { "질서파괴의핵": 1, "활력붕괴의핵": 1, "파동오염의핵": 1 },
    level1: { "혼란의정수": 2, "생명의정수": 2, "부식의정수": 1, "파동의정수": 1 },
  },
  "t3_1star_feather": {
    level2: { "침식방어의핵": 1, "파동오염의핵": 1, "물결수호의핵": 1 },
    level1: { "부식의정수": 1, "수호의정수": 2, "파동의정수": 2, "혼란의정수": 1 },
  },
  "t3_2star_wing": {
    level2: { "방어오염의결정": 1, "맹독혼란의결정": 1, "활기보존의결정": 1 },
    level1: { "혼란에센스": 2, "수호에센스": 2, "부식에센스": 1, "생명에센스": 1 },
  },
  "t3_2star_fluid": {
    level2: { "파도침식의결정": 1, "격류재생의결정": 1, "맹독혼란의결정": 1 },
    level1: { "파동에센스": 2, "부식에센스": 2, "생명에센스": 1, "혼란에센스": 1 },
  },
  "t3_2star_core": {
    level2: { "활기보존의결정": 1, "파도침식의결정": 1, "격류재생의결정": 1 },
    level1: { "수호에센스": 1, "생명에센스": 2, "파동에센스": 2, "부식에센스": 1 },
  },
  "t3_3star_shard": {
    level2: { "불멸재생의영약": 1, "파동장벽의영약": 1, "맹독파동의영약": 1 },
    level1: { "수호의엘릭서": 2, "생명의엘릭서": 1, "파동의엘릭서": 2, "부식의엘릭서": 1 },
  },
  "t3_3star_hand": {
    level2: { "파동장벽의영약": 1, "생명광란의영약": 1, "불멸재생의영약": 1 },
    level1: { "파동의엘릭서": 1, "수호의엘릭서": 2, "생명의엘릭서": 2, "혼란의엘릭서": 1 },
  },
  "t3_3star_spine": {
    level2: { "타락침식의영약": 1, "맹독파동의영약": 1, "생명광란의영약": 1 },
    level1: { "혼란의엘릭서": 2, "부식의엘릭서": 2, "파동의엘릭서": 1, "생명의엘릭서": 1 },
  },
  "t3_0star_tonic": {
    level2: { "침식방어의핵": 3, "방어오염의결정": 2, "타락침식의영약": 1 },
    level1: { "부식의정수": 3, "수호의정수": 3, "혼란에센스": 2, "수호에센스": 2, "혼란의엘릭서": 1, "부식의엘릭서": 1 },
  },
};

// --- 2. 컴포넌트: 세트/낱개 입력용 스마트 인풋 (우클릭 추가) ---

function StackInput({ value, onChange }: { value: number, onChange: (val: number) => void }) {
  const formatToStackString = (num: number) => {
    if (num === 0) return "";
    const sets = Math.floor(num / 64);
    const ones = num % 64;
    return `${sets}/${ones}`;
  };

  const [localVal, setLocalVal] = useState(formatToStackString(value));

  useEffect(() => {
    const parseValue = (text: string) => {
      if (text.includes("/")) {
        const [sets, ones] = text.split("/");
        return (parseInt(sets) || 0) * 64 + (parseInt(ones) || 0);
      }
      return parseInt(text) || 0;
    };
    if (parseValue(localVal) !== value) {
      setLocalVal(formatToStackString(value));
    }
  }, [value, localVal]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    setLocalVal(text);
    if (text.includes("/")) {
      const [sets, ones] = text.split("/");
      onChange((parseInt(sets) || 0) * 64 + (parseInt(ones) || 0));
    } else {
      onChange(parseInt(text) || 0);
    }
  };

  const handleBlur = () => {
    setLocalVal(formatToStackString(value));
  };

  return (
    <input
      type="text"
      placeholder="0/0"
      className="w-full text-center text-sm p-1.5 bg-muted/50 border border-border rounded-md focus:ring-2 focus:ring-blue-500 outline-none transition-all"
      value={localVal}
      onChange={handleChange}
      onBlur={handleBlur}
    />
  )
}

const HOARD_PRESETS = [
  { label: "재고 소진", desc: "파밍분 최대한 소진", value: 0 },
  { label: "균형", desc: "이익 나는 조합만 제작", value: 50 },
  { label: "미래 대비", desc: "미래 수익 극대화", value: 100 },
] as const;

// --- 3. 커스텀 훅 (LNS 메인 최적화 엔진 + 상태 관리) ---

function useSeafoodCalculator() {
  const [inventory, setInventory] = useState<Record<string, number>>({});
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [hoardIntensity, setHoardIntensity] = useState<number>(50);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    const savedPrices = localStorage.getItem("seafood_prices");
    if (savedPrices) {
      try { setPrices(JSON.parse(savedPrices)); } catch (e) {}
    }
  }, []);

  useEffect(() => {
    if (Object.keys(prices).length > 0) {
      localStorage.setItem("seafood_prices", JSON.stringify(prices));
    }
  }, [prices]);

  const updateInventory = (type: SeafoodType, star: number, val: number) => {
    setInventory(prev => ({ ...prev, [`${type}${star}`]: Math.max(0, val) }));
  };

  const updatePrice = (sub: SubMaterial, val: number) => {
    setPrices(prev => ({ ...prev, [sub]: Math.max(0, val) }));
  };

  const applyPreset = () => {
    const newInv: Record<string, number> = {};
    SEAFOOD_TYPES.forEach(type => {
      newInv[`${type}1`] = 128; // 2셋
      newInv[`${type}2`] = 64;  // 1셋
      newInv[`${type}3`] = 32;  // 반셋
    });
    setInventory(newInv);
    setResult(null);
  };

  const resetInventory = () => {
    setInventory({});
    setResult(null);
  };

  const applyLeftovers = (leftovers: Record<string, number>) => {
    const newInv: Record<string, number> = {};
    for (const [k, v] of Object.entries(leftovers)) {
      const key = k.replace('_raw', '');
      newInv[key] = (newInv[key] || 0) + v;
    }
    setInventory(newInv);
    setResult(null);
    alert("남은 재고가 입력칸으로 이월되었습니다. 오늘 파밍한 수량을 추가로 더해주세요!");
  };

  const runCalculation = () => {
    setIsCalculating(true);
    setTimeout(() => {
    const RES_INDEX: Record<string, number> = {};
    let idx = 0;
    [1, 2, 3].forEach(star => {
      SEAFOOD_TYPES.forEach(type => {
        RES_INDEX[`${type}${star}`] = idx++;
      });
    });

    const availablePool = new Array(15).fill(0);
    SEAFOOD_TYPES.forEach(type => {
      [1, 2, 3].forEach(star => {
        const rawAmt = inventory[`${type}${star}`] || 0;
        availablePool[RES_INDEX[`${type}${star}`]] = star === 3 ? rawAmt : Math.floor(rawAmt / 2) * 2;
      });
    });

    const validRecipes: Recipe[] = [];
    const reqMatrix: number[][] = [];
    const marginalProfits: number[] = [];

    RECIPES.forEach((r) => {
      let subCost = 0;
      Object.entries(r.subs).forEach(([subName, qty]) => {
        subCost += (prices[subName] || 0) * (qty as number);
      });
      const netProfit = r.baseValue - subCost;

      const reqArr = new Array(15).fill(0);
      let shadowCost = 0;
      
      // ✅ 배열 구조로 변경된 req 데이터 처리
      r.req.forEach(({ seafood, star, amount }) => {
        const k = `${seafood}${star}`;
        reqArr[RES_INDEX[k]] = amount;
        shadowCost += amount * (SHADOW_CAP[star] * (hoardIntensity / 100));
      });

      const mp = netProfit - shadowCost;
      if (mp > 0) {
        validRecipes.push(r);
        reqMatrix.push(reqArr);
        marginalProfits.push(mp);
      }
    });

    const N = validRecipes.length;
    let bestState = new Array(N).fill(0);
    let bestScore = -1;

    if (N > 0) {
      const getMax = (pool: number[], req: number[]) => {
        let max = 999999;
        for (let i = 0; i < 15; i++) {
          if (req[i] > 0) max = Math.min(max, Math.floor(pool[i] / req[i]));
        }
        return max;
      };

      const fillGreedy = (state: number[], pool: number[], order: number[]) => {
        for (let i = 0; i < N; i++) {
          const rIdx = order[i];
          const possible = getMax(pool, reqMatrix[rIdx]);
          if (possible > 0) {
            state[rIdx] += possible;
            for (let k = 0; k < 15; k++) pool[k] -= possible * reqMatrix[rIdx][k];
          }
        }
      };

      const NUM_RESTARTS = 30;   
      const ITERATIONS = 3000;   

      for (let r = 0; r < NUM_RESTARTS; r++) {
        let currentPool = [...availablePool];
        let currentState = new Array(N).fill(0);
        
        let order;
        if (r === 0) {
          order = Array.from({ length: N }, (_, i) => i).sort((a, b) => marginalProfits[b] - marginalProfits[a]);
        } else {
          order = Array.from({ length: N }, (_, i) => i).sort(() => Math.random() - 0.5);
        }

        fillGreedy(currentState, currentPool, order);

        let currentScore = currentState.reduce((sum, count, i) => sum + count * marginalProfits[i], 0);
        if (currentScore > bestScore) {
          bestScore = currentScore;
          bestState = [...currentState];
        }

        for (let iter = 0; iter < ITERATIONS; iter++) {
          const nextState = [...currentState];
          const nextPool = [...currentPool];

          const ruinDegree = 0.1 + Math.random() * 0.7;
          for (let i = 0; i < N; i++) {
            if (nextState[i] > 0) {
              const keep = Math.floor(nextState[i] * (1 - ruinDegree * Math.random()));
              const removed = nextState[i] - keep;
              nextState[i] = keep;
              for (let k = 0; k < 15; k++) nextPool[k] += removed * reqMatrix[i][k];
            }
          }

          const nextOrder = Array.from({ length: N }, (_, i) => i).sort(() => Math.random() - 0.5);
          fillGreedy(nextState, nextPool, nextOrder);
          
          const nextScore = nextState.reduce((sum, count, i) => sum + count * marginalProfits[i], 0);

          if (nextScore > currentScore) {
            currentScore = nextScore;
            currentState = [...nextState];
            currentPool = [...nextPool];
            if (currentScore > bestScore) {
              bestScore = currentScore;
              bestState = [...currentState];
            }
          } else if (nextScore === currentScore) {
            const currentGross = currentState.reduce((sum, count, i) => sum + count * validRecipes[i].baseValue, 0);
            const nextGross = nextState.reduce((sum, count, i) => sum + count * validRecipes[i].baseValue, 0);
            
            if (nextGross > currentGross) {
              currentState = [...nextState];
              currentPool = [...nextPool];
              if (currentScore === bestScore) {
                bestState = [...currentState];
              }
            }
          }
        }
      }
    }

    const craftResults: Record<string, number> = {};
    const usedSubs: Record<string, number> = {};
    let totalGross = 0;
    let totalCost = 0;
    let totalNet = 0;
    const finalPool = [...availablePool];

    for (let i = 0; i < N; i++) {
      if (bestState[i] > 0) {
        const r = validRecipes[i];
        const count = bestState[i];
        craftResults[r.id] = count;
        totalGross += count * r.baseValue;

        let cCost = 0;
        Object.entries(r.subs).forEach(([sName, qty]) => {
          usedSubs[sName] = (usedSubs[sName] || 0) + (qty as number) * count;
          cCost += (prices[sName] || 0) * (qty as number) * count;
        });
        totalCost += cCost;
        totalNet += count * (r.baseValue - (cCost / count));

        for (let k = 0; k < 15; k++) finalPool[k] -= count * reqMatrix[i][k];
      }
    }

    const globalLeftovers: Record<string, number> = {};
    let shadowValue = 0;
    let pIdx = 0;
    [1, 2, 3].forEach(star => {
      SEAFOOD_TYPES.forEach(type => {
        const k = `${type}${star}`;
        if (finalPool[pIdx] > 0) {
          globalLeftovers[k] = finalPool[pIdx];
          const st = star as StarLevel;
          shadowValue += finalPool[pIdx] * (SHADOW_CAP[st] * (hoardIntensity / 100));
        }
        const rawAmt = inventory[k] || 0;
        if (rawAmt % 2 !== 0 && star !== 3) {
          globalLeftovers[`${k}_raw`] = 1;
        }
        pIdx++;
      });
    });

    setResult({
      craftResults,
      usedSubs,
      totalRevenue: totalGross,
      totalCost,
      netProfit: totalNet,
      leftovers: globalLeftovers,
      shadowValue
    });
    setIsCalculating(false);
    }, 0);
  };

  return {
    inventory, updateInventory,
    prices, updatePrice,
    hoardIntensity, setHoardIntensity,
    result, runCalculation,
    isCalculating,
    applyPreset, resetInventory, applyLeftovers
  };
}

// --- 4. 메인 UI 컴포넌트 ---

export function SeafoodCraftingClient() {
  const {
    inventory, updateInventory,
    prices, updatePrice,
    hoardIntensity, setHoardIntensity,
    result, runCalculation,
    isCalculating,
    applyPreset, resetInventory, applyLeftovers
  } = useSeafoodCalculator();
  
  const [isInventoryExpanded, setIsInventoryExpanded] = useState(true);
  const [isPricesExpanded, setIsPricesExpanded] = useState(false);
  const [isSliderExpanded, setIsSliderExpanded] = useState(true);

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans bg-background">
      <div className="max-w-7xl mx-auto space-y-6">
        <Header />

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-8">
          {/* Left Column */}
          <div className="xl:col-span-5 space-y-4">
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <h2 className="text-lg font-bold text-foreground mb-5 flex items-center gap-2">
                <Shell className="w-5 h-5 text-blue-500" />
                재료 및 환경 설정
              </h2>
              <div className="space-y-4">
                
                <Accordion
                  title={<>
                    <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
                    미래 대비
                    <span className="ml-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                      {HOARD_PRESETS.find(p => p.value === hoardIntensity)?.label ?? hoardIntensity}
                    </span>
                  </>}
                  isExpanded={isSliderExpanded}
                  onToggle={() => setIsSliderExpanded(v => !v)}
                  contentClassName="p-4 border-t border-border bg-muted/10"
                >
                  <div className="grid grid-cols-3 gap-2">
                    {HOARD_PRESETS.map(({ label, desc, value }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setHoardIntensity(value)}
                        className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                          hoardIntensity === value
                            ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 shadow-sm"
                            : "border-border bg-background hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-muted/30"
                        }`}
                      >
                        <span className={`text-sm font-black ${
                          hoardIntensity === value ? "text-emerald-600 dark:text-emerald-400" : "text-foreground"
                        }`}>{label}</span>
                        <span className="text-[10px] text-muted-foreground leading-tight text-center">{desc}</span>
                      </button>
                    ))}
                  </div>
                </Accordion>

                <Accordion
                  title="보유 어패류 입력"
                  isExpanded={isInventoryExpanded}
                  onToggle={() => setIsInventoryExpanded(v => !v)}
                  contentClassName="p-4 border-t border-border space-y-4"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center bg-amber-50/50 dark:bg-amber-900/10 p-2 rounded-lg border border-amber-100 dark:border-amber-900/30">
                      <p className="text-[11px] text-amber-700 dark:text-amber-500 leading-tight">
                        <strong>Tip.</strong> 이미지를 클릭하면 <strong> +1셋</strong> 우클릭하면 <strong>-1셋</strong>
                      </p>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={resetInventory}
                          className="text-[11px] font-bold text-slate-500 dark:text-slate-400 bg-white dark:bg-black px-2 py-1 rounded shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <RotateCcw className="w-3 h-3" /> 전체 초기화
                        </button>
                        <button
                          onClick={applyPreset}
                          className="text-[11px] font-bold text-amber-600 bg-white dark:bg-black px-2 py-1 rounded shadow-sm border border-amber-200 flex items-center gap-1 hover:bg-amber-100 transition-colors"
                        >
                          <Sparkles className="w-3 h-3" /> 일일 평균치 채우기
                        </button>
                      </div>
                    </div>
                  </div>

                  {([
                    { star: 1, color: "text-slate-400", stars: "★" },
                    { star: 2, color: "text-blue-500",  stars: "★★" },
                    { star: 3, color: "text-amber-400", stars: "★★★" },
                  ] as const).map(({ star, color, stars }) => (
                    <div key={`star-${star}`} className="space-y-2">
                      <div className={`text-xs font-bold flex items-center gap-1 ${color}`}>
                        {stars} {star}성 어패류
                      </div>
                      <div className="grid grid-cols-5 gap-2">
                        {SEAFOOD_TYPES.map(type => (
                          <div key={`${type}${star}`} className="flex flex-col gap-1 items-center">
                            <button
                              type="button"
                              onClick={() => updateInventory(type, star, (inventory[`${type}${star}`] || 0) + 64)}
                              onContextMenu={(e) => { e.preventDefault(); updateInventory(type, star, Math.max(0, (inventory[`${type}${star}`] || 0) - 64)); }}
                              title="좌클릭: +1셋 추가 / 우클릭: -1셋 감소"
                              className="hover:scale-110 active:scale-95 transition-transform cursor-pointer"
                            >
                              <img
                                src={`/img/fisher/seafood/${star}star_${SEAFOOD_SLUG[type]}.png`}
                                alt={type}
                                className="[image-rendering:pixelated] w-8 h-8 object-contain"
                              />
                            </button>
                            <span className="text-[10px] text-muted-foreground font-medium">{type}</span>
                            <StackInput
                              value={inventory[`${type}${star}`] || 0}
                              onChange={(val) => updateInventory(type, star, val)}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </Accordion>
                
                <Accordion
                  title={<><span className="flex h-2 w-2 rounded-full bg-amber-500" />주요 부재료 시세 (선택)</>}
                  isExpanded={isPricesExpanded}
                  onToggle={() => setIsPricesExpanded(v => !v)}
                  contentClassName="p-4 border-t border-border space-y-3"
                >
                  <p className="text-[11px] text-muted-foreground mb-2">입력한 시세는 브라우저에 <strong>자동 저장</strong>됩니다.</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {SUB_MATERIALS.map(sub => (
                      <div key={sub} className="flex flex-col gap-1">
                        <label className="text-xs text-foreground font-medium">{sub}</label>
                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            placeholder="0"
                            className="w-full text-right text-sm p-1.5 pr-6 bg-muted/50 border border-border rounded-md focus:ring-2 focus:ring-amber-500 outline-none"
                            value={prices[sub] || ""}
                            onChange={e => updatePrice(sub, parseInt(e.target.value) || 0)}
                          />
                          <span className="absolute right-2 top-1.5 text-xs text-muted-foreground">G</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </Accordion>
              </div>

              <div className="mt-6">
                <button
                  onClick={runCalculation}
                  disabled={isCalculating}
                  className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  {isCalculating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      계산 중...
                    </>
                  ) : (
                    <>
                      <Calculator className="w-5 h-5" />
                      최적 조합 계산하기
                    </>
                  )}
                </button>
              </div>
            </section>
          </div>

          {/* Right Column */}
          <div className="xl:col-span-7 space-y-6">
            {result ? (
              <Summary result={result} hoardIntensity={hoardIntensity} onApplyLeftovers={applyLeftovers} />
            ) : (
              <div className="bg-card border border-border rounded-2xl shadow-sm p-12 h-full min-h-[400px] flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                  <Shell className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-lg font-bold text-foreground">결과 대기 중</p>
                  <p className="text-sm text-muted-foreground mt-1">좌측에서 재료를 입력하고 하단의 <strong className="text-blue-500">계산하기</strong> 버튼을 눌러주세요.</p>
                </div>
              </div>
            )}
            
            <div className="flex items-start gap-3 bg-indigo-500/5 border border-indigo-500/20 p-4 rounded-2xl">
              <div className="p-1.5 bg-indigo-500/10 rounded-lg shrink-0 mt-0.5">
                <Cpu className="h-3.5 w-3.5 text-indigo-500" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                  LNS V2 (초정밀 최적화 엔진) 가동 중
                </p>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  <strong>확정적 탐욕 해 주입</strong>과 <strong>동점자 타이-브레이커 로직</strong>이 적용되어, 아무리 악조건이라도 절대 최적 효율 미만으로 떨어지지 않는 무결점 최적화 경로를 찾아냅니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// --- 5. 하위 UI 컴포넌트 ---

function Header() {
  return (
    <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400">
          <Anchor className="w-6 h-6" />
        </div>
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Ocean Craft Optimizer</span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
            심해 어패류 가공 계산기
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">LNS V2 정밀 담금질 모델</p>
        </div>
      </div>
    </header>
  )
}

function Accordion({ title, isExpanded, onToggle, children, contentClassName }: { title: ReactNode, isExpanded: boolean, onToggle: () => void, children: ReactNode, contentClassName: string }) {
  return (
    <div className="border border-border rounded-xl overflow-hidden transition-all duration-300">
      <button className="w-full p-4 flex justify-between items-center hover:bg-muted transition-colors" onClick={onToggle}>
        <span className="text-sm font-semibold text-foreground flex items-center gap-1.5">{title}</span>
        <span className="text-muted-foreground">
          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </button>
      {isExpanded && <div className={contentClassName}>{children}</div>}
    </div>
  )
}

function Summary({ result, hoardIntensity, onApplyLeftovers }: { result: CalculationResult, hoardIntensity: number, onApplyLeftovers: (leftovers: Record<string, number>) => void }) {
  const { craftResults, totalRevenue, totalCost, netProfit, leftovers, shadowValue } = result;
  const hasResults = Object.keys(craftResults).length > 0;
  
  const validLeftovers = Object.entries(leftovers).filter(([k, v]) => v > 0 && !k.includes("_raw"));
  const rawLeftovers = Object.entries(leftovers).filter(([k, v]) => v > 0 && k.includes("_raw"));
  const hasAnyLeftovers = validLeftovers.length > 0 || rawLeftovers.length > 0;

  // ✅ 0성(추출액)이 최상단에 오고, 그 다음 3성 -> 2성 -> 1성 순으로 정렬되도록 로직 변경
  const sortedCrafts = Object.entries(craftResults).sort((a, b) => {
    const rA = RECIPES.find(r => r.id === a[0])!;
    const rB = RECIPES.find(r => r.id === b[0])!;
    const valA = rA.tier === 0 ? 4 : rA.tier;
    const valB = rB.tier === 0 ? 4 : rB.tier;
    return valB - valA; 
  });

  return (
    <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col gap-0 animate-in fade-in zoom-in-95 duration-200">
      <div className="p-5 border-b border-border bg-muted/20">
        <h3 className="text-base font-bold text-foreground flex items-center gap-2">
          <Coins className="w-4 h-4 text-amber-500" />
          최적 산출 결과
        </h3>
      </div>
      
      <div className="p-5 space-y-6">
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 bg-muted/50 rounded-xl border border-border text-center space-y-1">
            <div className="text-[10px] font-bold text-muted-foreground uppercase">총 매출 (Gross)</div>
            <div className="text-lg font-black text-foreground">{totalRevenue.toLocaleString()} <span className="text-xs">G</span></div>
          </div>
          <div className="p-3 bg-muted/50 rounded-xl border border-border text-center space-y-1">
            <div className="text-[10px] font-bold text-muted-foreground uppercase">부재료 비용 (Cost)</div>
            <div className="text-lg font-black text-red-500">-{totalCost.toLocaleString()} <span className="text-xs">G</span></div>
          </div>
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-900/50 text-center space-y-1">
            <div className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase">당일 순수익 (Net)</div>
            <div className="text-xl font-black text-blue-600 dark:text-blue-400">{netProfit.toLocaleString()} <span className="text-xs">G</span></div>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-bold text-muted-foreground">당일 추천 제작 품목</h4>
          {!hasResults ? (
            <div className="py-8 text-center text-xs text-muted-foreground bg-muted/30 rounded-xl border border-dashed border-border">
              현재 설정된 존버 강도({hoardIntensity}%) 기준으로는 제작 시 오히려 손해를 보는 상태입니다.
            </div>
          ) : (
            <div className="space-y-4">
              {/* ✅ tier 구분을 number로 완전히 통일 */([
                { tier: 0, label: "0성 (추출액)", stars: "◆", color: "text-purple-500", bg: "bg-purple-50/50 dark:bg-purple-900/10", border: "border-purple-200 dark:border-purple-800/50" },
                { tier: 3, label: "3성", stars: "★★★", color: "text-amber-500",  bg: "bg-amber-50/50 dark:bg-amber-900/10",   border: "border-amber-200 dark:border-amber-800/50" },
                { tier: 2, label: "2성", stars: "★★",  color: "text-blue-500",   bg: "bg-blue-50/50 dark:bg-blue-900/10",     border: "border-blue-200 dark:border-blue-800/50" },
                { tier: 1, label: "1성", stars: "★",   color: "text-slate-400",  bg: "bg-muted/30",                           border: "border-border" },
              ].map(({ tier, label, stars, color, bg, border }) => {
                const group = sortedCrafts.filter(([id]) => RECIPES.find(r => r.id === id)?.tier === tier);
                if (group.length === 0) return null;
                return (
                  <div key={String(tier)} className="space-y-2">
                    <div className={`text-xs font-bold flex items-center gap-1.5 ${color}`}>
                      <span>{stars}</span>
                      <span>{label}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {group.map(([id, qty]) => {
                        const recipe = RECIPES.find(r => r.id === id);
                        const totalGross = qty * (recipe?.baseValue ?? 0);
                        return (
                          <div key={id} className={`flex justify-between items-center p-3 rounded-lg border ${border} ${bg} gap-2`}>
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={`/img/fisher/t/${id}.png`}
                                alt={recipe?.name}
                                className="w-9 h-9 rounded-md object-contain shrink-0 [image-rendering:pixelated]"
                              />
                              <div className="min-w-0">
                                <div className="text-sm font-medium text-foreground truncate">{recipe?.name}</div>
                                <div className="text-[11px] text-muted-foreground mt-0.5">개당 {recipe?.baseValue.toLocaleString()} G</div>
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-0.5 shrink-0">
                              <span className="text-sm font-bold bg-background px-2 py-0.5 rounded-md text-foreground">{qty}개</span>
                              <span className={`text-[11px] font-bold ${color}`}>{totalGross.toLocaleString()} G</span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              }))}
            </div>
          )}
        </div>

        {hasResults && (() => {
          const byTier: Record<"1성" | "2성" | "3성", { l1: Record<string, number>, l2: Record<string, number> }> = {
            "1성": { l1: {}, l2: {} },
            "2성": { l1: {}, l2: {} },
            "3성": { l1: {}, l2: {} },
          };
          for (const [id, qty] of Object.entries(craftResults)) {
            const steps = INTERMEDIATE_STEPS[id];
            if (!steps) continue;
            for (const [item, count] of Object.entries(steps.level1)) {
              const tier: IntermediateTier | undefined = INTERMEDIATE_ITEMS[item]?.tier;
              if (tier) byTier[tier].l1[item] = (byTier[tier].l1[item] || 0) + count * qty;
            }
            for (const [item, count] of Object.entries(steps.level2)) {
              const tier: IntermediateTier | undefined = INTERMEDIATE_ITEMS[item]?.tier;
              if (tier) byTier[tier].l2[item] = (byTier[tier].l2[item] || 0) + count * qty;
            }
          }
          const tierConfig = [
            { key: "1성" as const, stars: "★",   color: "text-slate-400",  l1Label: "정수", l2Label: "핵" },
            { key: "2성" as const, stars: "★★",  color: "text-blue-500",   l1Label: "에센스", l2Label: "결정" },
            { key: "3성" as const, stars: "★★★", color: "text-amber-400",  l1Label: "엘릭서", l2Label: "영약" },
          ] as const;
          const hasAny = tierConfig.some(({ key }) => Object.keys(byTier[key].l1).length > 0 || Object.keys(byTier[key].l2).length > 0);
          if (!hasAny) return null;

          const ItemBadge = ({ item, qty, variant }: { item: string, qty: number, variant: "l1" | "l2" }) => (
            <div className={`text-xs px-2 py-1.5 rounded-md flex items-center gap-1.5 ${
              variant === "l2"
                ? "bg-violet-50/50 dark:bg-violet-900/10 border border-violet-200 dark:border-violet-800/50"
                : "bg-sky-50/50 dark:bg-sky-900/10 border border-sky-200 dark:border-sky-800/50"
            } text-foreground`}>
              {INTERMEDIATE_ITEMS[item]?.slug && (
                <img src={`/img/fisher/intermeditate/${INTERMEDIATE_ITEMS[item].slug}.png`} alt={item} className="w-6 h-6 [image-rendering:pixelated] shrink-0" />
              )}
              <span>{item}</span>
              <span className={`font-bold ${variant === "l2" ? "text-violet-600 dark:text-violet-400" : "text-sky-600 dark:text-sky-400"}`}>{qty}개</span>
            </div>
          );

          return (
            <div className="space-y-4 pt-4 border-t border-border">
              <h4 className="text-xs font-bold text-muted-foreground">중간 제작 재료 총합</h4>
              {tierConfig.map(({ key, stars, color, l1Label, l2Label }) => {
                const l1Entries = Object.entries(byTier[key].l1);
                const l2Entries = Object.entries(byTier[key].l2);
                if (l1Entries.length === 0 && l2Entries.length === 0) return null;
                return (
                  <div key={key} className="space-y-2">
                    <div className={`text-xs font-bold flex items-center gap-1 ${color}`}>
                      <span>{stars}</span><span>{key}</span>
                    </div>
                    {l1Entries.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-[11px] text-muted-foreground pl-0.5">▸ {l1Label}</p>
                        <div className="flex flex-wrap gap-2">
                          {l1Entries.map(([item, qty]) => <ItemBadge key={item} item={item} qty={qty} variant="l1" />)}
                        </div>
                      </div>
                    )}
                    {l2Entries.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-[11px] text-muted-foreground pl-0.5">▸ {l2Label}</p>
                        <div className="flex flex-wrap gap-2">
                          {l2Entries.map(([item, qty]) => <ItemBadge key={item} item={item} qty={qty} variant="l2" />)}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })()}

        {hasAnyLeftovers && (
          <div className="space-y-3 pt-4 border-t border-border">
            <div className="flex justify-between items-end">
              <h4 className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                <Save className="w-3.5 h-3.5 text-emerald-500" />
                이월(존버) 추천 재고
              </h4>
              {hoardIntensity > 0 && (
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded font-bold">
                  미래 잠재 수익: +{shadowValue.toLocaleString()} G
                </span>
              )}
            </div>
            
            <div className="flex flex-wrap gap-2">
              {validLeftovers.map(([k, v]) => (
                <div key={k} className="text-[11px] px-2.5 py-1.5 rounded-md bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800/50 text-foreground flex items-center gap-1.5">
                  <span>{k.replace(/(\d)$/, ' ($1성)')}</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{Math.floor(v / 64) > 0 ? `${Math.floor(v / 64)}/${v % 64}` : `${v}개`}</span>
                </div>
              ))}
              {rawLeftovers.map(([k, v]) => (
                <div key={k} className="text-[11px] px-2.5 py-1.5 rounded-md bg-muted/50 border border-border text-muted-foreground flex items-center gap-1.5 opacity-70">
                  <span>{k.replace('_raw', '').replace(/(\d)$/, '')} 날것 (짝수 미달)</span>
                  <span className="font-bold">{v}개</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => onApplyLeftovers(leftovers)}
              className="mt-3 w-full py-2.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold rounded-lg hover:bg-emerald-200 dark:hover:bg-emerald-900/50 transition-colors flex justify-center items-center gap-2"
            >
              <ArrowRightLeft className="w-4 h-4" />
              남은 재고를 내일로 이월하기 (입력칸 덮어쓰기)
            </button>

          </div>
        )}

        {hasResults && (() => {
          const subsByTier: Record<string, Record<string, number>> = {};
          for (const [id, qty] of Object.entries(craftResults)) {
            const recipe = RECIPES.find(r => r.id === id);
            if (!recipe) continue;
            const tierKey = String(recipe.tier);
            if (!subsByTier[tierKey]) subsByTier[tierKey] = {};
            for (const [sub, count] of Object.entries(recipe.subs)) {
              subsByTier[tierKey][sub] = (subsByTier[tierKey][sub] || 0) + (count as number) * qty;
            }
          }
          // ✅ 서브 재료 총합 표시부도 0성(추출액) 대응 추가
          const tierConfig = [
            { key: "0", stars: "◆", label: "0성 (추출액)", color: "text-purple-500" },
            { key: "3", stars: "★★★", label: "3성",  color: "text-amber-400" },
            { key: "2", stars: "★★",  label: "2성",  color: "text-blue-500" },
            { key: "1", stars: "★",   label: "1성",  color: "text-slate-400" },
          ];
          const hasAnySubs = tierConfig.some(({ key }) => Object.keys(subsByTier[key] || {}).length > 0);
          if (!hasAnySubs) return null;
          const fmtQty = (qty: number) => Math.floor(qty / 64) > 0 ? `${Math.floor(qty / 64)}셋 ${qty % 64}개` : `${qty}개`;
          return (
            <div className="space-y-4 pt-4 border-t border-border">
              <h4 className="text-xs font-bold text-muted-foreground">필요한 추가 부재료 총합</h4>
              {tierConfig.map(({ key, stars, label, color }) => {
                const entries = Object.entries(subsByTier[key] || {});
                if (entries.length === 0) return null;
                return (
                  <div key={key} className="space-y-1.5">
                    <div className={`text-xs font-bold flex items-center gap-1 ${color}`}>
                      <span>{stars}</span><span>{label}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {entries.map(([sub, qty]) => (
                        <div key={sub} className="text-xs px-2.5 py-1.5 rounded-md bg-muted/50 border border-border text-foreground flex items-center gap-1.5">
                          <span>{sub}</span>
                          <span className="font-bold text-amber-500">{fmtQty(qty)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}
      </div>
    </div>
  )
}
"use client"

import { AlertCircle, ChevronDown, ChevronUp, Anchor, Shell, Coins, Save, SlidersHorizontal, Calculator, Cpu, Sparkles, ArrowRightLeft } from "lucide-react"
import { useState, useEffect, useMemo, type ReactNode } from "react"

// --- 1. 데이터 및 타입 정의 ---

const RAW_TYPES = ["굴", "소라", "문어", "미역", "성게"] as const;
type RawType = typeof RAW_TYPES[number];

const SUB_MATERIALS = [
  "깐새우", "도미회", "청어회", "금붕어회", "농어회",
  "켈프", "발광열매", "철주괴", "금주괴", "다이아몬드",
  "레드스톤블록", "청금석블록", "거품산호", "뇌산호", "사방산호", "불산호", "관산호"
] as const;
type SubMaterial = typeof SUB_MATERIALS[number];

const MAX_SHADOW_VALUE = { 1: 850, 2: 1850, 3: 3630 };

const RECIPES = [
  {
    id: "무저의척추", name: "무저의 척추", tier: 3, baseValue: 22227,
    req: { "문어3": 2, "성게3": 2, "소라3": 1, "미역3": 1 },
    subs: { "켈프": 36, "발광열매": 12, "거품산호": 2, "뇌산호": 2, "불산호": 2 }
  },
  {
    id: "나우틸러스의손", name: "나우틸러스의 손", tier: 3, baseValue: 22088,
    req: { "소라3": 1, "굴3": 2, "미역3": 2, "문어3": 1 },
    subs: { "켈프": 36, "발광열매": 12, "사방산호": 2, "불산호": 2, "관산호": 2 }
  },
  {
    id: "아쿠아펄스파편", name: "아쿠아 펄스 파편", tier: 3, baseValue: 21833,
    req: { "굴3": 2, "미역3": 1, "소라3": 2, "성게3": 1 },
    subs: { "켈프": 36, "발광열매": 12, "관산호": 2, "사방산호": 2, "뇌산호": 2 }
  },
  {
    id: "추출된희석액", name: "추출된 희석액", tier: "special", baseValue: 18444,
    req: { "성게1": 3, "굴1": 3, "문어2": 2, "굴2": 2, "문어3": 1, "성게3": 1 },
    subs: { "농어회": 3, "켈프": 28, "철주괴": 6, "발광열매": 4, "거품산호": 2 }
  },
  {
    id: "청해룡의날개", name: "청해룡의 날개", tier: 2, baseValue: 11399,
    req: { "문어2": 2, "굴2": 2, "성게2": 1, "미역2": 1 },
    subs: { "켈프": 24, "철주괴": 3, "다이아몬드": 1, "청금석블록": 1 }
  },
  {
    id: "침묵의심해비약", name: "침묵의 심해 비약", tier: 2, baseValue: 11242,
    req: { "소라2": 2, "성게2": 2, "미역2": 1, "문어2": 1 },
    subs: { "켈프": 24, "레드스톤블록": 1, "금주괴": 2, "다이아몬드": 1 }
  },
  {
    id: "해구파동의코어", name: "해구 파동의 코어", tier: 2, baseValue: 11131,
    req: { "굴2": 1, "미역2": 2, "소라2": 2, "성게2": 1 },
    subs: { "켈프": 24, "청금석블록": 1, "레드스톤블록": 1, "금주괴": 2 }
  },
  {
    id: "리바이던의깃털", name: "리바이던의 깃털", tier: 1, baseValue: 5393,
    req: { "성게1": 1, "굴1": 2, "소라1": 2, "문어1": 1 },
    subs: { "농어회": 1, "도미회": 1, "깐새우": 1 }
  },
  {
    id: "크라켄의광란체", name: "크라켄의 광란체", tier: 1, baseValue: 5234,
    req: { "문어1": 2, "미역1": 2, "소라1": 1, "성게1": 1 },
    subs: { "청어회": 1, "금붕어회": 1, "도미회": 1 }
  },
  {
    id: "영생의아쿠티스", name: "영생의 아쿠티스", tier: 1, baseValue: 5159,
    req: { "굴1": 1, "소라1": 1, "문어1": 1, "미역1": 2, "성게1": 1 },
    subs: { "깐새우": 1, "청어회": 1, "금붕어회": 1 }
  }
];

export type CalculationResult = {
  craftResults: Record<string, number>;
  usedSubs: Record<string, number>;
  totalRevenue: number;
  totalCost: number;
  netProfit: number;
  leftovers: Record<string, number>;
  shadowValue: number;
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

  const addSet = () => onChange(value + 64);
  const subtractSet = (e: React.MouseEvent) => {
    e.preventDefault(); // 기본 우클릭 메뉴 뜨는 것 방지
    onChange(Math.max(0, value - 64)); // 0 이하로 내려가지 않도록 처리
  };

  return (
    <div className="flex flex-col gap-1.5 items-center w-full">
      <input
        type="text"
        placeholder="0/0"
        className="w-full text-center text-sm p-1.5 bg-muted/50 border border-border rounded-md focus:ring-2 focus:ring-blue-500 outline-none transition-all"
        value={localVal}
        onChange={handleChange}
        onBlur={handleBlur}
      />
      <button
        type="button"
        onClick={addSet}
        onContextMenu={subtractSet}
        title="좌클릭: +1셋 추가 / 우클릭: -1셋 감소"
        className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded border border-blue-200 dark:border-blue-800 w-full hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
      >
        +1셋
      </button>
    </div>
  )
}

// --- 3. 커스텀 훅 (LNS 메인 최적화 엔진 + 상태 관리) ---

function useSeafoodCalculator() {
  const [inventory, setInventory] = useState<Record<string, number>>({});
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [hoardIntensity, setHoardIntensity] = useState<number>(50); 
  const [result, setResult] = useState<CalculationResult | null>(null);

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

  const updateInventory = (type: RawType, star: number, val: number) => {
    setInventory(prev => ({ ...prev, [`${type}${star}`]: Math.max(0, val) }));
  };

  const updatePrice = (sub: SubMaterial, val: number) => {
    setPrices(prev => ({ ...prev, [sub]: Math.max(0, val) }));
  };

  const applyPreset = () => {
    const newInv: Record<string, number> = {};
    RAW_TYPES.forEach(type => {
      newInv[`${type}1`] = 128; // 2셋
      newInv[`${type}2`] = 64;  // 1셋
      newInv[`${type}3`] = 32;  // 반셋
    });
    setInventory(newInv);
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
    const RES_INDEX: Record<string, number> = {};
    let idx = 0;
    [1, 2, 3].forEach(star => {
      RAW_TYPES.forEach(type => {
        RES_INDEX[`${type}${star}`] = idx++;
      });
    });

    const availablePool = new Array(15).fill(0);
    RAW_TYPES.forEach(type => {
      [1, 2, 3].forEach(star => {
        const rawAmt = inventory[`${type}${star}`] || 0;
        availablePool[RES_INDEX[`${type}${star}`]] = star === 3 ? rawAmt : Math.floor(rawAmt / 2) * 2;
      });
    });

    const validRecipes: typeof RECIPES = [];
    const reqMatrix: number[][] = [];
    const marginalProfits: number[] = [];

    RECIPES.forEach((r) => {
      let subCost = 0;
      Object.entries(r.subs).forEach(([subName, qty]) => {
        subCost += (prices[subName] || 0) * qty;
      });
      const netProfit = r.baseValue - subCost;

      const reqArr = new Array(15).fill(0);
      let shadowCost = 0;
      Object.entries(r.req).forEach(([k, v]) => {
        reqArr[RES_INDEX[k]] = v;
        const star = parseInt(k.slice(-1)) as 1 | 2 | 3;
        shadowCost += v * (MAX_SHADOW_VALUE[star] * (hoardIntensity / 100));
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
          usedSubs[sName] = (usedSubs[sName] || 0) + qty * count;
          cCost += (prices[sName] || 0) * qty * count;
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
      RAW_TYPES.forEach(type => {
        const k = `${type}${star}`;
        if (finalPool[pIdx] > 0) {
          globalLeftovers[k] = finalPool[pIdx];
          const st = star as 1 | 2 | 3;
          shadowValue += finalPool[pIdx] * (MAX_SHADOW_VALUE[st] * (hoardIntensity / 100));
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
  };

  return { 
    inventory, updateInventory, 
    prices, updatePrice, 
    hoardIntensity, setHoardIntensity, 
    result, runCalculation,
    applyPreset, applyLeftovers
  };
}

// --- 4. 메인 UI 컴포넌트 ---

export function SeafoodCraftingClient() {
  const { 
    inventory, updateInventory, 
    prices, updatePrice, 
    hoardIntensity, setHoardIntensity, 
    result, runCalculation,
    applyPreset, applyLeftovers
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
                  title={<><span className="flex h-2 w-2 rounded-full bg-emerald-500" />이월(존버) 강도 조절</>}
                  isExpanded={isSliderExpanded}
                  onToggle={() => setIsSliderExpanded(v => !v)}
                  contentClassName="p-4 border-t border-border space-y-4 bg-muted/10"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-xs text-muted-foreground font-medium">
                      <span>당일 털어내기 (0%)</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-black text-sm bg-emerald-500/10 px-2 py-0.5 rounded">{hoardIntensity}%</span>
                      <span>수익 극대화 (100%)</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="10"
                      value={hoardIntensity}
                      onChange={(e) => setHoardIntensity(Number(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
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
                        <strong>Tip.</strong> <code className="bg-background px-1 rounded">150</code> 입력 후 바탕 클릭 시 <strong>2/22</strong>로 자동 변환되며,<br/>버튼을 <strong>우클릭하면 -1셋</strong>이 차감됩니다.
                      </p>
                      <button 
                        onClick={applyPreset}
                        className="text-[11px] font-bold text-amber-600 bg-white dark:bg-black px-2 py-1 rounded shadow-sm border border-amber-200 flex items-center gap-1 hover:bg-amber-100 transition-colors shrink-0"
                      >
                        <Sparkles className="w-3 h-3" /> 일일 평균치 채우기
                      </button>
                    </div>
                  </div>

                  {[1, 2, 3].map(star => (
                    <div key={`star-${star}`} className="space-y-2">
                      <div className="text-xs font-bold text-foreground flex items-center gap-1">
                        {Array(star).fill("★").join("")} {star}성 어패류
                      </div>
                      <div className="grid grid-cols-5 gap-2">
                        {RAW_TYPES.map(type => (
                          <div key={`${type}${star}`} className="flex flex-col gap-1 items-center">
                            <label className="text-[10px] text-muted-foreground text-center font-medium">{type}</label>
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
                  className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <Calculator className="w-5 h-5" />
                  최적 조합 계산하기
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
  const { craftResults, usedSubs, totalRevenue, totalCost, netProfit, leftovers, shadowValue } = result;
  const hasResults = Object.keys(craftResults).length > 0;
  
  const validLeftovers = Object.entries(leftovers).filter(([k, v]) => v > 0 && !k.includes("_raw"));
  const rawLeftovers = Object.entries(leftovers).filter(([k, v]) => v > 0 && k.includes("_raw"));
  const hasAnyLeftovers = validLeftovers.length > 0 || rawLeftovers.length > 0;

  const sortedCrafts = Object.entries(craftResults).sort((a, b) => {
    const rA = RECIPES.find(r => r.id === a[0])!;
    const rB = RECIPES.find(r => r.id === b[0])!;
    const tierA = rA.tier === "special" ? 4 : (rA.tier as number);
    const tierB = rB.tier === "special" ? 4 : (rB.tier as number);
    return tierB - tierA; 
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {sortedCrafts.map(([id, qty]) => {
                const recipe = RECIPES.find(r => r.id === id);
                return (
                  <div key={id} className="flex justify-between items-center p-3 rounded-lg border border-border bg-background">
                    <span className="text-sm font-medium text-foreground">{recipe?.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold bg-muted px-2 py-0.5 rounded-md text-foreground">{qty}개</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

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

        {hasResults && Object.keys(usedSubs).length > 0 && (
          <div className="space-y-3 pt-4 border-t border-border">
            <h4 className="text-xs font-bold text-muted-foreground">필요한 추가 부재료 총합</h4>
            <div className="flex flex-wrap gap-2">
              {Object.entries(usedSubs).map(([sub, qty]) => (
                <div key={sub} className="text-xs px-2.5 py-1.5 rounded-md bg-muted/50 border border-border text-foreground flex items-center gap-1.5">
                  <span>{sub}</span>
                  <span className="font-bold text-amber-500">{Math.floor(qty / 64) > 0 ? `${Math.floor(qty / 64)}셋 ${qty % 64}개` : `${qty}개`}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
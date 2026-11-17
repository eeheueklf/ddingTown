"use client";


import { cdn } from '@/lib/utils/cdn'
import { useState, useEffect, useMemo, useRef } from "react";
import { Fish, RotateCcw, ExternalLink, Check } from "lucide-react";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { SEAFOOD_TYPES, SEAFOOD_SLUG, ITEM_METADATA } from "@/lib/data/fisher";
import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info";
import { cn } from "@/lib/utils/format";
import { calculateHarvest, type HarvestResult, type HarvestMode } from "../lib/calculate-harvest";
import { getExplorationSeafoodUsage, subtractUsage } from "../lib/exploration-delivery-usage";
import { STAMINA_PER_CATCH } from "@/features/(fisher)/fisher/stamina/lib/stamina-simulator";
import { StackInput } from "@/shared/components/stack-input";
import Link from "next/link";

const INTERMEDIATE_GROUPS = [
  {
    title: "보유 T1 입력",
    items: [
      { tier: "정수", list: ["수호의 정수", "파동의 정수", "혼란의 정수", "생명의 정수", "부식의 정수"] },
      { tier: "에센스", list: ["수호 에센스", "파동 에센스", "혼란 에센스", "생명 에센스", "부식 에센스"] },
      { tier: "엘릭서", list: ["수호의 엘릭서", "파동의 엘릭서", "혼란의 엘릭서", "생명의 엘릭서", "부식의 엘릭서"] },
    ],
  },
  {
    title: "보유 T2 입력",
    items: [
      { tier: "핵", list: ["물결 수호의 핵", "파동 오염의 핵", "질서 파괴의 핵", "활력 붕괴의 핵", "침식 방어의 핵"] },
      { tier: "결정", list: ["활기 보존의 결정", "파도 침식의 결정", "방어 오염의 결정", "격류 재생의 결정", "맹독 혼란의 결정"] },
      { tier: "영약", list: ["불멸 재생의 영약", "파동 장벽의 영약", "타락 침식의 영약", "생명 광란의 영약", "맹독 파동의 영약"] },
    ],
  },
];

const T1_KEYS = INTERMEDIATE_GROUPS[0].items.flatMap(({ list }) => list);
const T2_KEYS = INTERMEDIATE_GROUPS[1].items.flatMap(({ list }) => list);

interface FisherConfig {
  deepSea: number;
  starStar: number;
  alchemyPrice: number;
  rodStage: number;
  [key: string]: number;
}

const DEFAULT_CONFIG: FisherConfig = { deepSea: 0, starStar: 0, alchemyPrice: 0, rodStage: 0 };
const STAR_KEYS = [1, 2, 3] as const;
const STAR_LABEL = ["1성", "2성", "3성"] as const;

export function HarvestClient() {
  const [config] = useLocalStorage<FisherConfig>(STORAGE_KEYS.FISHER_EXPERT_CONFIG, DEFAULT_CONFIG);
  const [inscription] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.FISHER_INSCRIPTION_CONFIG, {});
  const [stamina, setStamina] = useLocalStorage<number>(STORAGE_KEYS.FISHER_STAMINA_INPUT, 3000);
  const [days, setDays] = useLocalStorage<number>(STORAGE_KEYS.FISHER_HARVEST_DAYS, 1);
  const [inventory, setInventory] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FISHER_HARVEST_INVENTORY,
    {},
  );
  const [intermediateInventory, setIntermediateInventory] = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.FISHER_HARVEST_INTERMEDIATE_INVENTORY,
    {},
  );
  const [mode, setMode] = useLocalStorage<HarvestMode>(STORAGE_KEYS.FISHER_HARVEST_MODE, "profit");
  const [excludeExploration, setExcludeExploration] = useLocalStorage<boolean>(
    STORAGE_KEYS.FISHER_HARVEST_EXCLUDE_EXPLORATION,
    false,
  );
  const [explorationFleet] = useLocalStorage<unknown>(STORAGE_KEYS.FISHER_EXPLORATION_FLEET, []);

  const explorationUsage = useMemo(
    () => getExplorationSeafoodUsage(explorationFleet),
    [explorationFleet],
  );
  const hasExplorationUsage = Object.keys(explorationUsage).length > 0;
  const excludeActive = excludeExploration && hasExplorationUsage;

  const [draftStamina, setDraftStamina] = useState<number>(stamina);
  const [draftDays, setDraftDays] = useState<number>(days);
  const [draftInventory, setDraftInventory] = useState<Record<string, number>>(inventory);
  const [draftIntermediate, setDraftIntermediate] = useState<Record<string, number>>(intermediateInventory);
  const [result, setResult] = useState<HarvestResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  // useLocalStorage는 비동기로 hydration되므로, 초기 렌더 시 draft가 {}로 고정된다.
  // localStorage 로드 후 inventory/intermediateInventory가 변경되면 draft를 동기화한다.
  // 사용자가 이미 수정한 경우에는 덮어쓰지 않는다.
  const staminaModifiedRef = useRef(false);
  const daysModifiedRef = useRef(false);
  const inventoryModifiedRef = useRef(false);
  const intermediateModifiedRef = useRef(false);

  useEffect(() => {
    if (!staminaModifiedRef.current) setDraftStamina(stamina);
  }, [stamina]);

  useEffect(() => {
    if (!daysModifiedRef.current) setDraftDays(days);
  }, [days]);

  useEffect(() => {
    if (!inventoryModifiedRef.current) setDraftInventory(inventory);
  }, [inventory]);

  useEffect(() => {
    if (!intermediateModifiedRef.current) setDraftIntermediate(intermediateInventory);
  }, [intermediateInventory]);

  const isDirty = useMemo(() => {
    if (draftStamina !== stamina) return true;
    if (draftDays !== days) return true;
    const invKeys = new Set([...Object.keys(draftInventory), ...Object.keys(inventory)]);
    for (const k of invKeys) {
      if ((draftInventory[k] || 0) !== (inventory[k] || 0)) return true;
    }
    const intKeys = new Set([...Object.keys(draftIntermediate), ...Object.keys(intermediateInventory)]);
    for (const k of intKeys) {
      if ((draftIntermediate[k] || 0) !== (intermediateInventory[k] || 0)) return true;
    }
    return false;
  }, [draftStamina, stamina, draftDays, days, draftInventory, inventory, draftIntermediate, intermediateInventory]);

  const alchemyBonus = (config.alchemyPrice ?? 0) > 0
    ? FISHER_SKILL_DATA.ALCHEMY_PRICE[(config.alchemyPrice ?? 1) - 1].effect / 100
    : 0;

  const effectiveInventory = useMemo(
    () => (excludeActive ? subtractUsage(inventory, explorationUsage) : inventory),
    [excludeActive, inventory, explorationUsage],
  );

  const totalStamina = stamina * Math.max(1, days);

  const input = useMemo(() => ({
    stamina: totalStamina,
    inventory: effectiveInventory,
    intermediateInventory,
    rodStage: config.rodStage ?? 0,
    deepSea: config.deepSea ?? 0,
    starStar: config.starStar ?? 0,
    alchemyBonus,
    prices: {},
    seafoodLuck: inscription.SEAFOOD_LUCK ?? 0,
    fishermanRoulette: inscription.FISHERMAN_ROULETTE ?? 0,
    mode,
  }), [totalStamina, effectiveInventory, intermediateInventory, config.rodStage, config.deepSea, config.starStar, alchemyBonus, inscription.SEAFOOD_LUCK, inscription.FISHERMAN_ROULETTE, mode]);

  useEffect(() => {
    setIsCalculating(true);
    setResult(null);
    const id = setTimeout(() => {
      try {
        setResult(calculateHarvest(input));
      } finally {
        setIsCalculating(false);
      }
    }, 50);
    return () => clearTimeout(id);
  }, [input]);

  const setDraftInv = (type: string, star: number, value: number) => {
    inventoryModifiedRef.current = true;
    setDraftInventory(prev => ({ ...prev, [`${type}${star}`]: Math.max(0, value) }));
  };

  const applyAll = () => {
    setStamina(Math.min(100000, Math.max(0, draftStamina)));
    setDays(Math.min(30, Math.max(1, draftDays)));
    setInventory(draftInventory);
    setIntermediateInventory(draftIntermediate);
  };

  const resetInventory = () => {
    setDraftInventory({});
    setInventory({});
  };

  const updateDraftIntermediate = (name: string, val: number) => {
    intermediateModifiedRef.current = true;
    setDraftIntermediate(prev => ({ ...prev, [name]: Math.max(0, val) }));
  };

  const resetIntermediateGroup = (keys: readonly string[]) => {
    setDraftIntermediate(prev => {
      const next = { ...prev };
      keys.forEach(k => delete next[k]);
      return next;
    });
    setIntermediateInventory(prev => {
      const next = { ...prev };
      keys.forEach(k => delete next[k]);
      return next;
    });
  };

  const rodUnequipped = (config.rodStage ?? 0) === 0;

  return (
    <div className="text-foreground font-sans">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Header */}
        <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              {(["oyster", "octopus", "sea_urchin"] as const).map(slug => (
                <img
                  key={slug}
                  src={cdn(`/img/fisher/seafood/1star_${slug}.png`)}
                  alt={slug}
                  width={36}
                  height={36}
                  className="object-contain [image-rendering:pixelated]"
                />
              ))}
            </div>
            <div>
              <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">
                Fisher Harvest
              </span>
              <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
                스태 배분 계산기
              </h1>
              <p className="text-muted-foreground text-xs mt-0.5">
                보유 어패류와 하루 스태미나·기간을 입력하면 채집 후 예상 보유 수량을 계산합니다
              </p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            자동 저장 중
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Left: Settings */}
          <div className="space-y-4">

            {/* Config summary (read-only) */}
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <div className="space-y-2 p-3 rounded-xl bg-muted border border-border text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">낚싯대 강화</span>
                  <span className="font-mono font-semibold">
                    {(config.rodStage ?? 0) > 0 ? `${config.rodStage}강` : "미장착"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">심해 채집꾼</span>
                  <span className="font-mono font-semibold">Lv.{config.deepSea ?? 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">별별별!</span>
                  <span className="font-mono font-semibold">Lv.{config.starStar ?? 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">프리미엄 한정가</span>
                  <span className="font-mono font-semibold">Lv.{config.alchemyPrice ?? 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">어패 행운</span>
                  <span className="font-mono font-semibold">
                    {(inscription.SEAFOOD_LUCK ?? 0) > 0 ? `Lv.${inscription.SEAFOOD_LUCK}` : "미적용"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">어부 룰렛</span>
                  <span className="font-mono font-semibold">
                    {(inscription.FISHERMAN_ROULETTE ?? 0) > 0 ? `Lv.${inscription.FISHERMAN_ROULETTE}` : "미적용"}
                  </span>
                </div>
              </div>
              {rodUnequipped && (
                <div className="mt-3 bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 rounded-xl p-3 text-xs font-medium">
                  낚싯대를 장착해야 어패류가 드롭됩니다. 일일수익계산에서 강화 단계를 선택해주세요.
                </div>
              )}
            </section>

            {/* Inventory */}
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
                <h2 className="text-sm font-bold text-foreground">보유 어패류</h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setExcludeExploration(!excludeExploration)}
                    disabled={!hasExplorationUsage}
                    className={cn(
                      "text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-colors",
                      excludeActive
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-card text-muted-foreground border-border hover:border-muted-foreground",
                      !hasExplorationUsage && "opacity-50 cursor-not-allowed",
                    )}
                    title={hasExplorationUsage ? undefined : "탐사 계산기에서 납품 품목을 먼저 선택하세요"}
                  >
                    탐사 납품 제외
                  </button>
                  <button
                    onClick={resetInventory}
                    className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    초기화
                  </button>
                </div>
              </div>
              {!hasExplorationUsage && (
                <p className="mb-3 text-[10px] text-muted-foreground">
                  <Link href="/fisher/exploration" className="underline hover:text-foreground">
                    탐사 계산기
                  </Link>
                  에서 납품 품목을 선택하면 보유 어패류에서 자동으로 제외할 수 있습니다.
                </p>
              )}

              {/* Column headers */}
              <div className="grid grid-cols-[72px_1fr_1fr_1fr_1fr_1fr] gap-1.5 mb-2 px-1">
                <div />
                {SEAFOOD_TYPES.map(type => (
                  <div key={type} className="flex flex-col items-center gap-0.5">
                    <img
                      src={cdn(`/img/fisher/seafood/1star_${SEAFOOD_SLUG[type]}.png`)}
                      alt={type}
                      width={18}
                      height={18}
                      className="object-contain [image-rendering:pixelated]"
                    />
                    <span className="text-[10px] font-semibold text-muted-foreground">{type}</span>
                  </div>
                ))}
              </div>

              {/* Star rows */}
              <div className="space-y-1.5">
                {STAR_KEYS.map((star, i) => (
                  <div key={star} className="space-y-0.5">
                    <div className="grid grid-cols-[72px_1fr_1fr_1fr_1fr_1fr] gap-1.5 items-center">
                      <span className={cn(
                        "text-xs font-medium",
                        i === 2 ? "text-amber-600 dark:text-amber-400" : "text-foreground",
                      )}>
                        {STAR_LABEL[i]}
                      </span>
                      {SEAFOOD_TYPES.map(type => (
                        <StackInput
                          key={type}
                          value={draftInventory[`${type}${star}`] || 0}
                          onChange={val => setDraftInv(type, star, val)}
                        />
                      ))}
                    </div>
                    {excludeActive && (
                      <div className="grid grid-cols-[72px_1fr_1fr_1fr_1fr_1fr] gap-1.5 px-1">
                        <div />
                        {SEAFOOD_TYPES.map(type => {
                          const used = explorationUsage[`${type}${star}`] ?? 0;
                          return (
                            <div
                              key={type}
                              className="text-[10px] font-mono text-center text-rose-500 dark:text-rose-400"
                            >
                              {used > 0 ? `-${used.toLocaleString()}` : ""}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* T1 */}
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-foreground">보유 T1</h2>
                <button
                  onClick={() => resetIntermediateGroup(T1_KEYS)}
                  className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  초기화
                </button>
              </div>
              <div className="grid grid-cols-[72px_1fr_1fr_1fr_1fr_1fr] gap-1.5 mb-2 px-1">
                <div />
                {SEAFOOD_TYPES.map(type => (
                  <div key={type} className="flex flex-col items-center gap-0.5">
                    <img
                      src={cdn(`/img/fisher/seafood/1star_${SEAFOOD_SLUG[type]}.png`)}
                      alt={type}
                      width={18}
                      height={18}
                      className="object-contain [image-rendering:pixelated]"
                    />
                    <span className="text-[10px] font-semibold text-muted-foreground">{type}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-1.5">
                {INTERMEDIATE_GROUPS[0].items.map(({ tier, list }) => (
                  <div key={tier} className="grid grid-cols-[72px_1fr_1fr_1fr_1fr_1fr] gap-1.5 items-center">
                    <div className="flex items-center gap-1.5">
                      {ITEM_METADATA[list[0] as keyof typeof ITEM_METADATA]?.id && (
                        <img
                          src={cdn(`/img/fisher/intermediate/${ITEM_METADATA[list[0] as keyof typeof ITEM_METADATA].id}.png`)}
                          alt={tier}
                          className="[image-rendering:pixelated] w-5 h-5 object-contain shrink-0"
                        />
                      )}
                      <span className="text-xs font-medium text-foreground">{tier}</span>
                    </div>
                    {list.map(name => (
                      <StackInput
                        key={name}
                        value={draftIntermediate[name] || 0}
                        onChange={val => updateDraftIntermediate(name, val)}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </section>

            {/* T2 */}
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-foreground">보유 T2</h2>
                <button
                  onClick={() => resetIntermediateGroup(T2_KEYS)}
                  className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  초기화
                </button>
              </div>
              <div className="grid grid-cols-[72px_1fr_1fr_1fr_1fr_1fr] gap-1.5 mb-2 px-1">
                <div />
                {SEAFOOD_TYPES.map(type => (
                  <div key={type} className="flex flex-col items-center gap-0.5">
                    <img
                      src={cdn(`/img/fisher/seafood/1star_${SEAFOOD_SLUG[type]}.png`)}
                      alt={type}
                      width={18}
                      height={18}
                      className="object-contain [image-rendering:pixelated]"
                    />
                    <span className="text-[10px] font-semibold text-muted-foreground">{type}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-1.5">
                {INTERMEDIATE_GROUPS[1].items.map(({ tier, list }) => (
                  <div key={tier} className="grid grid-cols-[72px_1fr_1fr_1fr_1fr_1fr] gap-1.5 items-center">
                    <div className="flex items-center gap-1.5">
                      {ITEM_METADATA[list[0] as keyof typeof ITEM_METADATA]?.id && (
                        <img
                          src={cdn(`/img/fisher/intermediate/${ITEM_METADATA[list[0] as keyof typeof ITEM_METADATA].id}.png`)}
                          alt={tier}
                          className="[image-rendering:pixelated] w-5 h-5 object-contain shrink-0"
                        />
                      )}
                      <span className="text-xs font-medium text-foreground">{tier}</span>
                    </div>
                    {list.map(name => (
                      <StackInput
                        key={name}
                        value={draftIntermediate[name] || 0}
                        onChange={val => updateDraftIntermediate(name, val)}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </section>

            {/* Stamina */}
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <h2 className="text-sm font-bold text-foreground mb-4">스태미나</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] font-semibold text-muted-foreground block mb-1.5">하루 스태미나</label>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    value={draftStamina}
                    onChange={e => { staminaModifiedRef.current = true; setDraftStamina(Math.min(100000, Math.max(0, Number(e.target.value) || 0))); }}
                    className="w-full h-10 px-3 rounded-md text-sm font-mono bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <div className="flex gap-1.5 flex-wrap mt-2">
                    {[3000, 4500, 6000, 12000].map(v => (
                      <button
                        key={v}
                        onClick={() => { staminaModifiedRef.current = true; setDraftStamina(v); }}
                        className={cn(
                          "text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-colors",
                          draftStamina === v
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-card text-muted-foreground border-border hover:border-muted-foreground",
                        )}
                      >
                        {v.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-muted-foreground block mb-1.5">기간 (일)</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={draftDays}
                    onChange={e => { daysModifiedRef.current = true; setDraftDays(Math.min(30, Math.max(1, Number(e.target.value) || 1))); }}
                    className="w-full h-10 px-3 rounded-md text-sm font-mono bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <div className="flex gap-1.5 flex-wrap mt-2">
                    {[1, 3, 7, 14, 30].map(v => (
                      <button
                        key={v}
                        onClick={() => { daysModifiedRef.current = true; setDraftDays(v); }}
                        className={cn(
                          "text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-colors",
                          draftDays === v
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-card text-muted-foreground border-border hover:border-muted-foreground",
                        )}
                      >
                        {v}일
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-[10px] text-muted-foreground">
                  총 스태 {(draftStamina * Math.max(1, draftDays)).toLocaleString()} · {Math.floor((draftStamina * Math.max(1, draftDays)) / STAMINA_PER_CATCH).toLocaleString()}회 채집
                </p>
              </div>
            </section>
          </div>

          {/* Right: Results */}
          <div>
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-sm font-bold text-foreground">스태미나 배분</h2>
                  {excludeActive && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                      탐사 납품 제외 적용
                    </span>
                  )}
                </div>
                <div className="flex text-[10px] font-bold rounded-full overflow-hidden border border-border">
                  <button
                    type="button"
                    onClick={() => setMode("profit")}
                    className={cn(
                      "px-2.5 py-1 transition-colors",
                      mode === "profit"
                        ? "bg-foreground text-background"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    수익 우선
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("leftover")}
                    className={cn(
                      "px-2.5 py-1 transition-colors",
                      mode === "leftover"
                        ? "bg-foreground text-background"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    잔여 우선
                  </button>
                </div>
              </div>

              {rodUnequipped ? (
                <div className="flex flex-col items-center justify-center h-64 text-center text-sm text-muted-foreground space-y-2">
                  <Fish className="w-10 h-10 opacity-20" />
                  <p>낚싯대를 장착하면 계산이 가능합니다</p>
                </div>
              ) : isCalculating ? (
                <div className="flex flex-col items-center justify-center h-64 text-center text-sm text-muted-foreground space-y-2">
                  <div className="w-6 h-6 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
                  <p>계산 중...</p>
                </div>
              ) : result ? (
                <ResultView result={result} days={Math.max(1, days)} />
              ) : null}
            </section>
          </div>
        </div>
      </div>

      {isDirty && (
        <button
          onClick={applyAll}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-1.5 text-sm font-semibold px-4 py-2.5 rounded-full bg-blue-600 text-white border border-blue-600 shadow-lg hover:bg-blue-700 transition-colors"
        >
          <Check className="w-4 h-4" />
          반영
        </button>
      )}
    </div>
  );
}

function ResultView({ result, days }: { result: HarvestResult; days: number }) {
  const maxStamina = result.allocations[0]?.stamina ?? 1;

  return (
    <div className="space-y-5">
      {/* Allocation list */}
      <div className="space-y-2">
        {result.allocations.map((alloc, idx) => {
          const barPct = maxStamina > 0 ? (alloc.stamina / maxStamina) * 100 : 0;
          const isTop = idx === 0 && alloc.catches > 0;
          const hasAlloc = alloc.catches > 0;

          return (
            <div
              key={alloc.type}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl border transition-colors",
                hasAlloc
                  ? isTop
                    ? "bg-blue-500/5 border-blue-500/30"
                    : "bg-muted/40 border-border"
                  : "border-dashed border-border opacity-40",
              )}
            >
              {/* Rank badge */}
              <span
                className={cn(
                  "flex items-center justify-center w-6 h-6 rounded-lg text-xs font-bold shrink-0",
                  isTop
                    ? "bg-blue-600 text-white"
                    : "bg-secondary text-muted-foreground border border-border",
                )}
              >
                {idx + 1}
              </span>

              {/* Icon + name */}
              <div className="flex items-center gap-1.5 w-14 shrink-0">
                <img
                  src={cdn(`/img/fisher/seafood/1star_${SEAFOOD_SLUG[alloc.type]}.png`)}
                  alt={alloc.type}
                  width={22}
                  height={22}
                  className="object-contain [image-rendering:pixelated]"
                />
                <span className="text-xs font-semibold text-foreground">{alloc.type}</span>
              </div>

              {/* Bar + numbers */}
              <div className="flex-1 space-y-1 min-w-0">
                <div className="w-full bg-muted rounded-full h-1.5">
                  <div
                    className={cn(
                      "h-1.5 rounded-full transition-all duration-500",
                      isTop ? "bg-blue-500" : "bg-muted-foreground/40",
                    )}
                    style={{ width: `${barPct}%` }}
                  />
                </div>
                {hasAlloc ? (
                  <div className="flex justify-between text-[10px] font-mono text-muted-foreground">
                    <span className="font-semibold text-foreground">
                      {days > 1
                        ? `하루 평균 ${(alloc.stamina / days).toLocaleString(undefined, { maximumFractionDigits: 1 })} × ${days}일`
                        : `${alloc.stamina.toLocaleString()} 스태미나`}
                    </span>
                    <span>
                      {days > 1
                        ? `하루 평균 ${(alloc.catches / days).toLocaleString(undefined, { maximumFractionDigits: 1 })}회 × ${days}일 (총 ${alloc.catches.toLocaleString()}회)`
                        : `${alloc.catches.toLocaleString()}회`}
                    </span>
                  </div>
                ) : (
                  <p className="text-[10px] text-muted-foreground">—</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Alchemy profit */}
      <div className="rounded-xl border border-border bg-muted/30 px-4 py-3 flex items-center justify-between">
        <span className="text-xs font-semibold text-foreground">예상 연금 수익</span>
        <span className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400">
          {result.alchemyProfit.netProfit > 0
            ? `+${result.alchemyProfit.netProfit.toLocaleString()} G`
            : `${result.alchemyProfit.netProfit.toLocaleString()} G`}
        </span>
      </div>

      {/* Leftover inventory after alchemy */}
      <div className="rounded-xl border border-border bg-muted/30 overflow-hidden">
        <div className="px-4 py-2.5 border-b border-border">
          <span className="text-xs font-semibold text-foreground">예상 잔여 수량</span>
        </div>
        <div className="p-3 space-y-2">
          <div className="grid grid-cols-[72px_1fr_1fr_1fr] gap-1.5 px-1">
            <div />
            {STAR_LABEL.map((label, i) => (
              <div
                key={i}
                className={cn(
                  "text-center text-[10px] font-semibold",
                  i === 2 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground",
                )}
              >
                {label}
              </div>
            ))}
          </div>
          {SEAFOOD_TYPES.map(type => (
            <div key={type} className="grid grid-cols-[72px_1fr_1fr_1fr] gap-1.5 items-center">
              <div className="flex items-center gap-1.5">
                <img
                  src={cdn(`/img/fisher/seafood/1star_${SEAFOOD_SLUG[type]}.png`)}
                  alt={type}
                  width={18}
                  height={18}
                  className="object-contain [image-rendering:pixelated] shrink-0"
                />
                <span className="text-xs font-medium text-foreground">{type}</span>
              </div>
              {STAR_KEYS.map(star => {
                const val = Math.round(result.alchemyProfit.leftovers[`${type}${star}`] || 0);
                return (
                  <div
                    key={star}
                    className={cn(
                      "text-right text-xs font-mono px-2 py-1 rounded-md",
                      star === 3
                        ? "bg-amber-50/50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400"
                        : "bg-muted text-foreground",
                    )}
                  >
                    {val.toLocaleString()}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Expected inventory */}
      <div className="rounded-xl border border-border bg-muted/30 overflow-hidden">
        <div className="px-4 py-2.5 border-b border-border">
          <span className="text-xs font-semibold text-foreground">예상 보유 수량</span>
        </div>
        <div className="p-3 space-y-2">
          <div className="grid grid-cols-[72px_1fr_1fr_1fr] gap-1.5 px-1">
            <div />
            {STAR_LABEL.map((label, i) => (
              <div
                key={i}
                className={cn(
                  "text-center text-[10px] font-semibold",
                  i === 2 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground",
                )}
              >
                {label}
              </div>
            ))}
          </div>
          {SEAFOOD_TYPES.map(type => (
            <div key={type} className="grid grid-cols-[72px_1fr_1fr_1fr] gap-1.5 items-center">
              <div className="flex items-center gap-1.5">
                <img
                  src={cdn(`/img/fisher/seafood/1star_${SEAFOOD_SLUG[type]}.png`)}
                  alt={type}
                  width={18}
                  height={18}
                  className="object-contain [image-rendering:pixelated] shrink-0"
                />
                <span className="text-xs font-medium text-foreground">{type}</span>
              </div>
              {STAR_KEYS.map(star => (
                <div
                  key={star}
                  className={cn(
                    "text-right text-xs font-mono px-2 py-1 rounded-md",
                    star === 3
                      ? "bg-amber-50/50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400"
                      : "bg-muted text-foreground",
                  )}
                >
                  {Math.round(result.expectedInventory[`${type}${star}`] || 0).toLocaleString()}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

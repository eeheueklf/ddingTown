"use client"

import { Shell, Calculator, Loader2, RotateCcw, ChevronDown, ChevronUp, Save, FolderDown, Layers, BookOpen, Settings, Zap } from "lucide-react"
import { useState, useEffect, useRef } from "react"
import { useLocalStorage } from "@/shared/hooks/use-local-storage"
import { STORAGE_KEYS } from "@/lib/config/storage-keys"
import { SEAFOOD_TYPES, SEAFOOD_SLUG, SUB_MATERIALS, SUB_MATERIAL_SLUG, ITEM_METADATA, RECIPES } from "@/lib/data/fisher"
import type { SubMaterial } from "@/lib/data/fisher"
import { useSeafoodCalculatorExtended } from "../hooks/use-seafood-calculator-extended"
import { StackInput } from "@/shared/components/stack-input"
import { Accordion } from "@/shared/components/accordion"
import { Summary } from "./summary"
import { CoinIcon } from "@/shared/components/coin-icon"
import Image from "next/image"
import Link from "next/link"
import { Outline } from "./outline"
import { toast } from "sonner"

const INTERMEDIATE_GROUPS = [
  {
    title: "1단계 중간 재료 (T1)",
    items: [
      { label: "1성 (정수)", list: ["수호의 정수", "파동의 정수", "혼란의 정수", "생명의 정수", "부식의 정수"] },
      { label: "2성 (에센스)", list: ["수호 에센스", "파동 에센스", "혼란 에센스", "생명 에센스", "부식 에센스"] },
      { label: "3성 (엘릭서)", list: ["수호의 엘릭서", "파동의 엘릭서", "혼란의 엘릭서", "생명의 엘릭서", "부식의 엘릭서"] },
    ],
  },
  {
    title: "2단계 중간 재료 (T2)",
    items: [
      { label: "1성 (핵)", list: ["물결 수호의 핵", "파동 오염의 핵", "질서 파괴의 핵", "활력 붕괴의 핵", "침식 방어의 핵"] },
      { label: "2성 (결정)", list: ["활기 보존의 결정", "파도 침식의 결정", "방어 오염의 결정", "격류 재생의 결정", "맹독 혼란의 결정"] },
      { label: "3성 (영약)", list: ["불멸 재생의 영약", "파동 장벽의 영약", "타락 침식의 영약", "생명 광란의 영약", "맹독 파동의 영약"] },
    ],
  },
];

const SOURCE_BADGE = {
  T2: { label: "T2 풀", bg: "bg-purple-100 dark:bg-purple-950/40", text: "text-purple-700 dark:text-purple-300", border: "border-purple-300 dark:border-purple-700" },
  T1: { label: "T1 풀", bg: "bg-cyan-100 dark:bg-cyan-950/40", text: "text-cyan-700 dark:text-cyan-300", border: "border-cyan-300 dark:border-cyan-700" },
  scratch: { label: "어패류", bg: "bg-slate-100 dark:bg-slate-800/40", text: "text-slate-600 dark:text-slate-400", border: "border-slate-300 dark:border-slate-600" },
};

export function SeafoodCraftingExtendedClient() {
  const {
    inventory, updateInventory,
    prices, updatePrice,
    extractMode, setExtractMode,
    intermediateInventory, updateIntermediateInventory, resetIntermediateInventory,
    result, runCalculation,
    isCalculating,
    saveBackup, loadBackup, hasBackup, resetInventory,
  } = useSeafoodCalculatorExtended();

  const handleSave = () => { saveBackup(); toast.success("현재 입력값을 브라우저에 저장했습니다."); };
  const handleLoad = () => {
    if (!hasBackup) { toast.error("저장된 이전 입력값이 없습니다."); return; }
    loadBackup();
    toast.success("이전 저장 값을 성공적으로 불러왔습니다!");
  };

  const [isInventoryExpanded, setIsInventoryExpanded] = useState(true);
  const [isIntermediateExpanded, setIsIntermediateExpanded] = useState(true);
  const [expandedIntermediateGroups, setExpandedIntermediateGroups] = useState<Set<string>>(
    new Set(["1단계 중간 재료 (T1)", "2단계 중간 재료 (T2)"])
  );
  const [isPricesExpanded, setIsPricesExpanded] = useState(false);
  const [isBuyPriceExpanded, setIsBuyPriceExpanded] = useState(false);
  const [isSliderExpanded, setIsSliderExpanded] = useState(true);
  const [useStack, setUseStack] = useLocalStorage(STORAGE_KEYS.FISHER_USE_STACK, true);
  const [useSlot, setUseSlot] = useLocalStorage(STORAGE_KEYS.FISHER_USE_SLOT, false);
  const [selectedSubs, setSelectedSubs] = useState<Set<SubMaterial>>(new Set());
  const [seafoodBuyPrices, setSeafoodBuyPrices] = useLocalStorage<{ star1: number; star2: number; star3: number }>(
    STORAGE_KEYS.FISHER_SEAFOOD_BUY_PRICES,
    { star1: 0, star2: 0, star3: 0 },
  );

  const updateSeafoodBuyPrice = (star: 1 | 2 | 3, val: number) => {
    setSeafoodBuyPrices(prev => ({ ...prev, [`star${star}`]: Math.max(0, val) }));
  };

  const seafoodBuyCost = SEAFOOD_TYPES.reduce((sum, type) =>
    sum
    + (inventory[`${type}1`] || 0) * seafoodBuyPrices.star1
    + (inventory[`${type}2`] || 0) * seafoodBuyPrices.star2
    + (inventory[`${type}3`] || 0) * seafoodBuyPrices.star3
    , 0);

  const subsInitialized = useRef(false);
  useEffect(() => {
    if (!subsInitialized.current && Object.keys(prices).length > 0) {
      setSelectedSubs(new Set(SUB_MATERIALS.filter(s => (prices[s] ?? 0) > 0)));
      subsInitialized.current = true;
    }
  }, [prices]);

  const toggleSub = (sub: SubMaterial) => {
    setSelectedSubs(prev => {
      const next = new Set(prev);
      if (next.has(sub)) { next.delete(sub); updatePrice(sub, 0); }
      else next.add(sub);
      return next;
    });
  };

  const hasIntermediateStock = Object.values(intermediateInventory).some(v => v > 0);

  // T2/T1 breakdown for result display
  const breakdown = result
    ? RECIPES
      .filter(r => {
        const t2 = result.fromT2[r.id] || 0;
        const t1 = result.fromT1[r.id] || 0;
        const scratch = (result.craftResults[r.id] || 0) - t2 - t1;
        return t2 > 0 || t1 > 0 || scratch > 0;
      })
      .map(r => {
        const t2 = result.fromT2[r.id] || 0;
        const t1 = result.fromT1[r.id] || 0;
        const total = result.craftResults[r.id] || 0;
        const scratch = total - t2 - t1;
        return { id: r.id, name: r.name, t2, t1, scratch, total };
      })
    : [];

  const intermediateGainT2 = Object.values(result?.fromT2 ?? {}).reduce((s, v) => s + v, 0);
  const intermediateGainT1 = Object.values(result?.fromT1 ?? {}).reduce((s, v) => s + v, 0);

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans bg-background">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              <Image src="/img/fisher/seafood/oyster.png" alt="oyster" width={36} height={36} unoptimized className="object-contain [image-rendering:pixelated]" />
              <Image src="/img/fisher/seafood/seaweed.png" alt="seaweed" width={36} height={36} unoptimized className="object-contain [image-rendering:pixelated]" />
              <Image src="/img/fisher/seafood/octopus.png" alt="octopus" width={36} height={36} unoptimized className="object-contain [image-rendering:pixelated]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black font-mono bg-purple-500/10 text-purple-600 dark:text-purple-400 px-1.5 py-0.5 rounded shadow-sm">
                  EXTENDED
                </span>
              </div>
              <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
                연금 계산기
              </h1>
              <p className="text-muted-foreground text-xs mt-0.5">임시버전입니다임시버전입니다임시버전입니다임시버전입니다임시버전입니다임시버전입니다임시버전입니다</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/fisher/calculator" className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground border border-border px-2.5 py-1.5 rounded-full hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              <Calculator className="w-3 h-3" />
              기본 계산기
            </Link>
            <Link href="/fisher/calculator/lite" className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground border border-border px-2.5 py-1.5 rounded-full hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              <Zap className="w-3 h-3" />
              T1 계산기
            </Link>
            <Link href="/fisher/calculator/info" className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground border border-border px-2.5 py-1.5 rounded-full hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              <BookOpen className="w-3 h-3" />
              정보
            </Link>
            <Link href="/fisher/setting" className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground border border-border px-2.5 py-1.5 rounded-full hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              <Settings className="w-3 h-3" />
              전문가 입력
            </Link>
            <div className="hidden md:flex items-center gap-1.5 text-[11px] font-bold text-purple-700 dark:text-purple-300 border border-purple-300 dark:border-purple-600 px-2.5 py-1.5 rounded-full">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
              </span>
              자동 저장 중
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Left Column — 입력 */}
          <div className="lg:col-span-5 space-y-4">
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <h2 className="text-lg font-bold text-foreground mb-5">기본 설정</h2>
              <div className="space-y-4">

                <Accordion
                  title={<>
                    <span className="flex h-2 w-2 rounded-full bg-indigo-600" />
                    탐색 조건
                    {extractMode !== "all" && (
                      <span className={`ml-1 text-[11px] font-bold px-1.5 py-0.5 rounded ${extractMode === "exclude"
                        ? "text-red-600 dark:text-red-400 bg-red-600/10"
                        : "text-violet-600 dark:text-violet-400 bg-violet-600/10"
                        }`}>
                        희석액 {extractMode === "exclude" ? "제외" : "만"}
                      </span>
                    )}
                  </>}
                  isExpanded={isSliderExpanded}
                  onToggle={() => setIsSliderExpanded(v => !v)}
                  contentClassName="py-4 px-6 border-t border-border bg-muted/10"
                >
                  <div className="grid grid-cols-3 gap-2">
                    {([
                      { label: "희석액 포함", value: "all", badge: "✓", badgeColor: "bg-emerald-500" },
                      { label: "희석액 제외", value: "exclude", badge: "✕", badgeColor: "bg-red-500" },
                      { label: "희석액만", value: "only", badge: null, badgeColor: "" },
                    ] as const).map(({ label, value, badge, badgeColor }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setExtractMode(value)}
                        className={`py-2 px-1 rounded-lg text-sm font-bold transition-all border flex flex-col items-center ${extractMode === value
                          ? "bg-blue-800/75 text-white border-blue-400 shadow-md"
                          : "bg-card text-muted-foreground border-border hover:border-indigo-500"
                          }`}
                      >
                        <div className="relative mb-1">
                          <Image src="/img/fisher/t/t3_0star_tonic.png" alt="희석액" width={24} height={24} unoptimized className="object-contain [image-rendering:pixelated]" />
                          {badge && (
                            <span className={`absolute -bottom-1 -right-1 text-[9px] font-black text-white leading-none w-3.5 h-3.5 flex items-center justify-center rounded-full ${badgeColor}`}>
                              {badge}
                            </span>
                          )}
                        </div>
                        {label}
                      </button>
                    ))}
                  </div>
                </Accordion>

                <Accordion
                  title="보유 어패류 입력"
                  isExpanded={isInventoryExpanded}
                  onToggle={() => setIsInventoryExpanded(v => !v)}
                  headerClassName="bg-muted/50"
                  contentClassName="py-4 px-6 border-t border-border space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] text-muted-foreground">이미지 클릭 <span className="font-semibold">+1셋</span> · 우클릭 <span className="font-semibold">-1셋</span></p>
                    <div className="flex items-center gap-3">
                      <button onClick={resetInventory} className="cursor-pointer text-[11px] text-muted-foreground flex items-center gap-1 hover:text-foreground transition-colors">
                        <RotateCcw className="w-3 h-3" /> 초기화
                      </button>
                      <button onClick={handleSave} className="cursor-pointer text-[11px] text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:text-blue-500 transition-colors">
                        <Save className="w-3 h-3" /> 저장
                      </button>
                      <button onClick={handleLoad} disabled={!hasBackup} className="cursor-pointer text-[11px] text-amber-600 dark:text-amber-400 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 hover:text-amber-500 transition-colors">
                        <FolderDown className="w-3 h-3" /> 불러오기
                      </button>
                    </div>
                  </div>

                  {([
                    { star: 1, color: "text-slate-400", stars: "★" },
                    { star: 2, color: "text-blue-500", stars: "★★" },
                    { star: 3, color: "text-amber-400", stars: "★★★" },
                  ] as const).map(({ star, color, stars }) => (
                    <div key={`star-${star}`} className="space-y-2">
                      <div className={`text-xs font-bold flex items-center gap-1 ${color}`}>{stars} {star}성 어패류</div>
                      <div className="grid grid-cols-5 gap-2">
                        {SEAFOOD_TYPES.map(type => (
                          <div key={`${type}${star}`} className="flex flex-col gap-1 items-center">
                            <button
                              type="button"
                              tabIndex={-1}
                              onClick={() => updateInventory(type, star, (inventory[`${type}${star}`] || 0) + 64)}
                              onContextMenu={(e) => { e.preventDefault(); updateInventory(type, star, Math.max(0, (inventory[`${type}${star}`] || 0) - 64)); }}
                              className="hover:scale-110 active:scale-95 transition-transform cursor-pointer"
                            >
                              <img src={`/img/fisher/seafood/${star}star_${SEAFOOD_SLUG[type]}.png`} alt={type} className="[image-rendering:pixelated] w-8 h-8 object-contain" />
                            </button>
                            <span className="text-[10px] text-muted-foreground font-medium">{type}</span>
                            <StackInput value={inventory[`${type}${star}`] || 0} onChange={(val) => updateInventory(type, star, val)} />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </Accordion>

                {/* 중간 재료 — EXTENDED에서는 기본 펼침 */}
                <Accordion
                  title={<>
                    보유 중간 재료 입력
                    {hasIntermediateStock && (
                      <span className="ml-1.5 text-[11px] font-bold text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-950/40 px-1.5 py-0.5 rounded border border-purple-300 dark:border-purple-700">
                        T1/T2 활성
                      </span>
                    )}
                  </>}
                  isExpanded={isIntermediateExpanded}
                  onToggle={() => setIsIntermediateExpanded(v => !v)}
                  headerClassName="bg-purple-50 dark:bg-purple-950/20"
                  contentClassName="py-4 px-6 border-t border-border space-y-5"
                >
                  <div className="flex flex-col gap-2 rounded-md bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 px-3 py-2.5">
                    <p className="text-sm text-purple-800 dark:text-purple-300 leading-relaxed flex items-start gap-1.5">
                      <Layers className="w-4 h-4 mt-0.5 shrink-0" />
                      <span>
                        <strong>T2 풀</strong>(핵/결정/영약)을 먼저 소진 후, 잔여 T2와 <strong>T1 풀</strong>을 함께 혼합 최적화합니다.
                        남은 T1은 단독으로 추가 소진하며, 나머지는 어패류로 조합합니다.
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="text-[11px] text-muted-foreground">이미지 클릭 <span className="font-semibold">+1개</span> · 우클릭 <span className="font-semibold">-1개</span></p>
                    <button onClick={resetIntermediateInventory} className="cursor-pointer text-[11px] text-muted-foreground flex items-center gap-1 hover:text-foreground transition-colors">
                      <RotateCcw className="w-3 h-3" /> 초기화
                    </button>
                  </div>

                  {INTERMEDIATE_GROUPS.map((group) => {
                    const isGroupExpanded = expandedIntermediateGroups.has(group.title);
                    const isT2 = group.title.includes("T2");
                    const toggleGroup = () =>
                      setExpandedIntermediateGroups(prev => {
                        const next = new Set(prev);
                        if (next.has(group.title)) next.delete(group.title);
                        else next.add(group.title);
                        return next;
                      });

                    return (
                      <div key={group.title} className="space-y-4">
                        <button
                          type="button"
                          onClick={toggleGroup}
                          className="cursor-pointer w-full flex items-center justify-between border-b border-border pb-1"
                        >
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-sm font-bold text-foreground/80">{group.title}</h4>
                            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${isT2
                              ? "text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-950/40 border-purple-300 dark:border-purple-700"
                              : "text-cyan-600 dark:text-cyan-400 bg-cyan-100 dark:bg-cyan-950/40 border-cyan-300 dark:border-cyan-700"
                              }`}>
                              {isT2 ? "우선 소진" : "혼합+단독"}
                            </span>
                          </div>
                          {isGroupExpanded
                            ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
                            : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                          }
                        </button>

                        {isGroupExpanded && group.items.map(({ label, list }) => (
                          <div key={label} className="grid grid-cols-5 gap-2">
                            {list.map(name => {
                              const meta = ITEM_METADATA[name as keyof typeof ITEM_METADATA];
                              const count = intermediateInventory[name] || 0;
                              return (
                                <div key={name} className="flex flex-col gap-1 items-center">
                                  <button
                                    type="button"
                                    tabIndex={-1}
                                    onClick={() => updateIntermediateInventory(name, count + 1)}
                                    onContextMenu={(e) => { e.preventDefault(); updateIntermediateInventory(name, Math.max(0, count - 1)); }}
                                    className={`hover:scale-110 active:scale-95 transition-transform cursor-pointer p-1.5 rounded-lg border ${count > 0
                                      ? isT2
                                        ? "border-purple-400 bg-purple-50 dark:bg-purple-950/30"
                                        : "border-cyan-400 bg-cyan-50 dark:bg-cyan-950/30"
                                      : "border-transparent hover:border-border"
                                      }`}
                                  >
                                    {meta?.id && (
                                      <img src={`/img/fisher/intermeditate/${meta.id}.png`} alt={name} className="[image-rendering:pixelated] w-8 h-8 object-contain" />
                                    )}
                                  </button>
                                  <span className="text-[10px] text-muted-foreground font-medium text-center leading-tight h-6 flex items-center break-keep">
                                    {name.replace(" ", "\n")}
                                  </span>
                                  <StackInput value={count} onChange={(val) => updateIntermediateInventory(name, val)} />
                                </div>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </Accordion>

                <Accordion
                  title={<><span className="flex h-2 w-2 rounded-full bg-amber-500" />주요 부재료 시세 (개당)</>}
                  isExpanded={isPricesExpanded}
                  onToggle={() => setIsPricesExpanded(v => !v)}
                  headerClassName="bg-muted/50"
                  contentClassName="py-4 px-6 border-t border-border space-y-3"
                >
                  <div className="grid grid-cols-5 gap-1.5">
                    {SUB_MATERIALS.map(sub => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => toggleSub(sub as SubMaterial)}
                        className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border transition-all ${selectedSubs.has(sub as SubMaterial)
                          ? "border-amber-400 bg-amber-50 dark:bg-amber-950/30"
                          : "border-border bg-muted/30 hover:border-slate-400"
                          }`}
                      >
                        <img src={`/img/fisher/sub/${SUB_MATERIAL_SLUG[sub]}.png`} alt={sub} className="w-6 h-6 [image-rendering:pixelated]" />
                        <span className="text-[9px] text-center leading-tight text-muted-foreground">{sub}</span>
                      </button>
                    ))}
                  </div>
                  {selectedSubs.size > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-border">
                      {SUB_MATERIALS.filter(sub => selectedSubs.has(sub as SubMaterial)).map(sub => (
                        <div key={sub} className="flex flex-col gap-1">
                          <div className="flex items-center gap-1">
                            <img src={`/img/fisher/sub/${SUB_MATERIAL_SLUG[sub]}.png`} alt={sub} className="w-4 h-4 [image-rendering:pixelated]" />
                            <span className="text-xs text-foreground font-medium">{sub}</span>
                          </div>
                          <div className="relative">
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              className="w-full text-right text-sm p-1.5 pr-6 bg-muted/50 border border-border rounded-md focus:ring-2 focus:ring-amber-500 outline-none"
                              value={prices[sub] || ""}
                              onChange={e => updatePrice(sub as SubMaterial, parseInt(e.target.value) || 0)}
                            />
                            <span className="absolute right-2 top-1.5 text-xs text-muted-foreground">G</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Accordion>

                <Accordion
                  title={<><span className="flex h-2 w-2 rounded-full bg-rose-500" />어패류 매입가 (개당)</>}
                  isExpanded={isBuyPriceExpanded}
                  onToggle={() => setIsBuyPriceExpanded(v => !v)}
                  headerClassName="bg-muted/50"
                  contentClassName="py-4 px-6 border-t border-border space-y-3"
                >
                  <p className="text-[11px] text-muted-foreground">
                    어패류를 매입한 경우 개당 가격을 입력하면 순수익에서 차감됩니다.
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    {([1, 2, 3] as const).map(star => {
                      const tone = star === 1 ? "text-slate-400" : star === 2 ? "text-indigo-400" : "text-amber-400";
                      const value = seafoodBuyPrices[`star${star}` as "star1" | "star2" | "star3"];
                      return (
                        <div key={star} className="flex flex-col gap-1">
                          <span className={`text-xs font-semibold ${tone}`}>{star}성 어패류</span>
                          <div className="relative">
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              className="w-full text-right text-sm p-1.5 pr-6 bg-muted/50 border border-border rounded-md focus:ring-2 focus:ring-rose-500 outline-none"
                              value={value || ""}
                              onChange={e => updateSeafoodBuyPrice(star, parseInt(e.target.value) || 0)}
                            />
                            <span className="absolute right-2 top-1.5 text-xs text-muted-foreground">G</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {seafoodBuyCost > 0 && (
                    <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">총 어패류 매입비용</span>
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-rose-500">
                        -{Math.floor(seafoodBuyCost).toLocaleString("ko-KR")}
                        <CoinIcon size={12} />
                      </span>
                    </div>
                  )}
                </Accordion>
              </div>

              <div className="mt-4">
                <button
                  onClick={runCalculation}
                  disabled={isCalculating}
                  className="w-full py-3 px-4 bg-purple-700 hover:bg-purple-800 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-purple-800/20"
                >
                  {isCalculating ? (
                    <><Loader2 className="w-5 h-5 animate-spin" />계산 중...</>
                  ) : (
                    <><Layers className="w-5 h-5" />중간 재료 포함 최적 계산하기</>
                  )}
                </button>
              </div>
            </section>
          </div>

          {/* Right Column — 결과 */}
          <div className="lg:col-span-7 space-y-6">
            {result ? (
              <>
                {/* 순수익 카드 */}
                <section className="relative overflow-hidden p-6 rounded-3xl shadow-sm border border-purple-500/30 bg-gradient-to-br from-purple-500 to-indigo-700 text-white">
                  <div className="absolute inset-0 bg-black/40" />
                  <div className="relative space-y-4">
                    <div>
                      <p className="text-[11px] text-white/50 uppercase tracking-widest font-semibold mb-2">하루 예상 순수익</p>
                      <div className="flex items-baseline gap-2 mb-3">
                        <span className="font-black font-mono text-4xl md:text-5xl tracking-tight">
                          {Math.floor(result.netProfit - seafoodBuyCost).toLocaleString('ko-KR')}
                        </span>
                        <CoinIcon size={15} />
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 backdrop-blur-sm">
                          <span className="text-white/60">총 매출</span>
                          <span className="font-mono font-bold">{(result.totalRevenue - result.alchemyBonusRevenue).toLocaleString()}</span>
                          <span className="text-white/50">G</span>
                        </span>
                        {result.alchemyBonusRevenue > 0 && (
                          <>
                            <span className="text-white/30 text-base">+</span>
                            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 backdrop-blur-sm">
                              <span className="text-white/60">연금 스킬</span>
                              <span className="font-mono font-bold text-emerald-300">+{result.alchemyBonusRevenue.toLocaleString()}</span>
                              <span className="text-white/50">G</span>
                            </span>
                          </>
                        )}
                        <span className="text-white/30 text-base">−</span>
                        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-500/20 backdrop-blur-sm">
                          <span className="text-white/60">부재료</span>
                          <span className="font-mono font-bold text-red-300">{result.totalCost.toLocaleString()}</span>
                          <span className="text-white/50">G</span>
                        </span>
                        {seafoodBuyCost > 0 && (
                          <>
                            <span className="text-white/30 text-base">−</span>
                            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/20 backdrop-blur-sm">
                              <span className="text-white/60">어패류 매입</span>
                              <span className="font-mono font-bold text-rose-300">{Math.floor(seafoodBuyCost).toLocaleString()}</span>
                              <span className="text-white/50">G</span>
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="pt-4 border-t border-white/20 grid grid-cols-4 gap-2 text-center">
                      {([1, 2, 3, 0] as const).map((tier) => {
                        const TIER_COLORS: Record<number, string> = { 1: 'text-slate-300', 2: 'text-blue-200', 3: 'text-amber-300', 0: 'text-purple-300' };
                        const tierRevenue = result.tierRevenues[tier] ?? 0;
                        return (
                          <div key={tier} className="space-y-1">
                            <div className="text-[10px] text-white/50">{tier}성</div>
                            <div className={`font-mono text-sm font-bold ${TIER_COLORS[tier]}`}>
                              {tierRevenue > 0 ? tierRevenue.toLocaleString() : <span className="text-white/25">—</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>

                {/* 중간 재료 활용 현황 */}
                {(intermediateGainT2 > 0 || intermediateGainT1 > 0) && (
                  <section className="bg-card border border-purple-200 dark:border-purple-800 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-purple-500" />
                      <h3 className="text-sm font-bold text-foreground">중간 재료 활용 현황</h3>
                      <span className="text-[11px] text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-950/40 px-2 py-0.5 rounded-full border border-purple-300 dark:border-purple-700 font-bold ml-auto">
                        총 {intermediateGainT2 + intermediateGainT1}개 추가 제작
                      </span>
                    </div>

                    <div className="divide-y divide-border rounded-xl border border-border overflow-hidden text-sm">
                      <div className="grid grid-cols-4 bg-muted/30 px-4 py-2 text-[11px] font-bold text-muted-foreground">
                        <span className="col-span-2">완제품</span>
                        <span className="text-center text-purple-600 dark:text-purple-400">T2 풀</span>
                        <span className="text-center text-cyan-600 dark:text-cyan-400">T1 풀</span>
                      </div>
                      {breakdown.filter(b => b.t2 > 0 || b.t1 > 0).map(({ id, name, t2, t1 }) => (
                        <div key={id} className="grid grid-cols-4 px-4 py-2.5 items-center hover:bg-muted/20 transition-colors">
                          <span className="col-span-2 text-foreground font-medium text-xs truncate">{name}</span>
                          <span className="text-center font-mono font-bold text-purple-600 dark:text-purple-400">
                            {t2 > 0 ? `+${t2}` : <span className="text-muted-foreground/40">—</span>}
                          </span>
                          <span className="text-center font-mono font-bold text-cyan-600 dark:text-cyan-400">
                            {t1 > 0 ? `+${t1}` : <span className="text-muted-foreground/40">—</span>}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* 소스 레이블 범례 */}
                    <div className="flex items-center gap-3 pt-1">
                      {(Object.entries(SOURCE_BADGE) as [keyof typeof SOURCE_BADGE, typeof SOURCE_BADGE[keyof typeof SOURCE_BADGE]][]).map(([key, b]) => (
                        <span key={key} className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${b.bg} ${b.text} ${b.border}`}>
                          {b.label}
                        </span>
                      ))}
                      <span className="text-[10px] text-muted-foreground ml-1">순서대로 우선 소진</span>
                    </div>
                  </section>
                )}

                {/* 제작 목록 개요 */}
                {breakdown.length > 0 && (
                  <section className="bg-card border border-border rounded-2xl p-5 space-y-2">
                    <h3 className="text-sm font-bold text-foreground mb-3">전체 제작 목록</h3>
                    <div className="divide-y divide-border rounded-xl border border-border overflow-hidden text-sm">
                      <div className="grid grid-cols-5 bg-muted/30 px-4 py-2 text-[11px] font-bold text-muted-foreground">
                        <span className="col-span-2">완제품</span>
                        <span className="text-center text-purple-600 dark:text-purple-400">T2</span>
                        <span className="text-center text-cyan-600 dark:text-cyan-400">T1</span>
                        <span className="text-center">어패류</span>
                      </div>
                      {breakdown.map(({ id, name, t2, t1, scratch, total }) => (
                        <div key={id} className="grid grid-cols-5 px-4 py-2.5 items-center hover:bg-muted/20 transition-colors">
                          <span className="col-span-2 text-foreground font-medium text-xs truncate">{name}</span>
                          <span className="text-center font-mono text-xs text-purple-600 dark:text-purple-400">{t2 > 0 ? t2 : "—"}</span>
                          <span className="text-center font-mono text-xs text-cyan-600 dark:text-cyan-400">{t1 > 0 ? t1 : "—"}</span>
                          <span className="text-center font-mono text-xs text-slate-500">{scratch > 0 ? scratch : "—"}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                <Outline
                  result={result}
                  useStack={useStack}
                  onToggleStack={() => setUseStack(v => !v)}
                  useSlot={useSlot}
                  onToggleSlot={() => setUseSlot(v => !v)}
                />
                <Summary
                  result={result}
                  useStack={useStack}
                  onToggleStack={() => setUseStack(v => !v)}
                  useSlot={useSlot}
                  onToggleSlot={() => setUseSlot(v => !v)}
                  intermediateInventory={intermediateInventory}
                />
              </>
            ) : (
              <div className="bg-card border border-border rounded-2xl shadow-sm p-12 h-full min-h-[400px] flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 bg-purple-100 dark:bg-purple-950/40 rounded-full flex items-center justify-center">
                  <Layers className="w-8 h-8 text-purple-500" />
                </div>
                <div>
                  <p className="text-lg font-bold text-foreground">결과 대기 중</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    입력하고 <strong className="text-purple-600 dark:text-purple-400">계산하기</strong> 버튼을 눌러주세요.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="text-center text-[11px] text-muted-foreground/50 mt-8 leading-relaxed">
        이 계산기는 해양 전문가{" "}
        <span className="font-semibold text-muted-foreground/70">@Louui3E</span>
        의 피눈물로 검증되었습니다.{" "}
        오류 발생 시 모든 책임은{" "}
        <span className="font-semibold text-muted-foreground/70">@Louui3E</span>
        에게 있습니다.
      </p>
    </div>
  );
}

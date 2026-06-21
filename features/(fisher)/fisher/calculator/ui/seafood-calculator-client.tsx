"use client"

import { Shell, Calculator, Loader2, RotateCcw, ChevronDown, ChevronUp, Save, FolderDown, Wand2, Send, Share2 } from "lucide-react"
import { useState, useEffect, useRef } from "react"
import { useLocalStorage } from "@/shared/hooks/use-local-storage"
import { STORAGE_KEYS } from "@/lib/config/storage-keys"
import { SEAFOOD_TYPES, SEAFOOD_SLUG, SUB_MATERIALS, SUB_MATERIAL_SLUG, ITEM_METADATA, DEFAULT_SUB_PRICES, RECIPES } from "@/lib/data/fisher"
import type { SubMaterial } from "@/lib/data/fisher"
import { useSeafoodCalculator } from "../hooks/use-seafood-calculator"
import { StackInput } from "@/shared/components/stack-input"
import { Header } from "./header"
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
      { label: "3성 (엘릭서)", list: ["수호의 엘릭서", "파동의 엘릭서", "혼란의 엘릭서", "생명의 엘릭서", "부식의 엘릭서"] }
    ]
  },
  {
    title: "2단계 중간 재료 (T2)",
    items: [
      { label: "1성 (핵)", list: ["물결 수호의 핵", "파동 오염의 핵", "질서 파괴의 핵", "활력 붕괴의 핵", "침식 방어의 핵"] },
      { label: "2성 (결정)", list: ["활기 보존의 결정", "파도 침식의 결정", "방어 오염의 결정", "격류 재생의 결정", "맹독 혼란의 결정"] },
      { label: "3성 (영약)", list: ["불멸 재생의 영약", "파동 장벽의 영약", "타락 침식의 영약", "생명 광란의 영약", "맹독 파동의 영약"] }
    ]
  }
];

interface ShareData {
  pri?: Record<string, number>;
  sub?: string[];
}

// Wire format: index-based to keep URLs short
interface CompactShare {
  p?: Record<string, number>; // SUB_MATERIALS index -> price (non-zero only)
  s?: number[];               // selected sub indices
}

const encodeShareData = (data: ShareData): string => {
  const compact: CompactShare = {};

  if (data.pri) {
    const p: Record<string, number> = {};
    for (const [name, price] of Object.entries(data.pri)) {
      if (price > 0) {
        const idx = (SUB_MATERIALS as readonly string[]).indexOf(name);
        if (idx >= 0) p[String(idx)] = price;
      }
    }
    if (Object.keys(p).length > 0) compact.p = p;
  }

  if (data.sub?.length) {
    compact.s = data.sub
      .map(name => (SUB_MATERIALS as readonly string[]).indexOf(name))
      .filter(i => i >= 0);
  }

  const json = JSON.stringify(compact);
  const utf8Bytes = new TextEncoder().encode(json);
  let binary = "";
  utf8Bytes.forEach(b => binary += String.fromCharCode(b));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
};

const decodeShareData = (base64: string): ShareData | null => {
  try {
    const padded = base64.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(padded + "=".repeat((4 - padded.length % 4) % 4));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const raw = JSON.parse(json);

    // Compact format
    if ("p" in raw || "s" in raw) {
      const compact = raw as CompactShare;
      const pri: Record<string, number> = {};
      if (compact.p) {
        for (const [idx, price] of Object.entries(compact.p)) {
          const name = SUB_MATERIALS[Number(idx)];
          if (name !== undefined) pri[name] = price as number;
        }
      }
      const sub = compact.s?.map(i => SUB_MATERIALS[i]).filter(Boolean) as string[] | undefined;
      return { pri: Object.keys(pri).length ? pri : undefined, sub };
    }

    // Legacy format (old shared links)
    return raw as ShareData;
  } catch (e) {
    console.error("Failed to decode share data", e);
    return null;
  }
};

export function SeafoodCraftingClient() {
  const {
    inventory, setInventory, updateInventory,
    prices, setPrices, updatePrice,
    selectedSubs: selectedSubsRaw, setSelectedSubs: setSelectedSubsRaw,
    extractMode, setExtractMode,
    intermediateInventory, setIntermediateInventory, updateIntermediateInventory, resetIntermediateInventory,
    result, runCalculation,
    isCalculating,
    saveBackup, loadBackup, hasBackup, resetInventory,
  } = useSeafoodCalculator();

  const handleSave = () => {
    if (Object.keys(inventory).length === 0) {
      toast.error("저장할 입력값이 없습니다.");
      return;
    }
    saveBackup();
    toast.success("현재 입력값을 브라우저에 저장했습니다.");
  };

  const handleLoad = () => {
    if (!hasBackup) {
      toast.error("저장된 이전 입력값이 없습니다.");
      return;
    }
    loadBackup();
    toast.success("이전 저장 값을 성공적으로 불러왔습니다!");
  };

  const [isInventoryExpanded, setIsInventoryExpanded] = useState(true);
  const [isIntermediateExpanded, setIsIntermediateExpanded] = useState(false);
  const [expandedIntermediateGroups, setExpandedIntermediateGroups] = useState<Set<string>>(new Set());
  const [isPricesExpanded, setIsPricesExpanded] = useState(false);
  const [isBuyPriceExpanded, setIsBuyPriceExpanded] = useState(false);
  const [isSliderExpanded, setIsSliderExpanded] = useState(true);
  const [isReceiptExpanded, setIsReceiptExpanded] = useState(true);
  const receiptRef = useRef<HTMLElement>(null);

  const [isCapturing, setIsCapturing] = useState(false);

  const handleDownloadReceipt = async () => {
    if (!receiptRef.current) return;
    setIsCapturing(true);
    await new Promise(r => setTimeout(r, 50));
    try {
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(receiptRef.current, { pixelRatio: 2 });
      const link = document.createElement("a");
      link.download = `연금영수증_${result?.calculatedAt.toLocaleDateString('ko-KR').replace(/\. /g, '-').replace('.', '')}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setIsCapturing(false);
    }
  };
  const [useStack, setUseStack] = useLocalStorage(STORAGE_KEYS.FISHER_USE_STACK, true);
  const [useSlot, setUseSlot] = useLocalStorage(STORAGE_KEYS.FISHER_USE_SLOT, false);
  const selectedSubs = new Set<SubMaterial>(selectedSubsRaw);
  const setSelectedSubs = (updater: Set<SubMaterial> | ((prev: Set<SubMaterial>) => Set<SubMaterial>)) => {
    setSelectedSubsRaw(prevRaw => {
      const prev = new Set<SubMaterial>(prevRaw);
      const next = typeof updater === "function" ? updater(prev) : updater;
      return Array.from(next);
    });
  };
  const [savedSubPrices, setSavedSubPrices] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.SEAFOOD_SUB_PRICES_SAVED, {});
  const [seafoodBuyPrices, setSeafoodBuyPrices] = useLocalStorage<{ star1: number; star2: number; star3: number }>(
    STORAGE_KEYS.FISHER_SEAFOOD_BUY_PRICES,
    { star1: 0, star2: 0, star3: 0 },
  );

  const updateSeafoodBuyPrice = (star: 1 | 2 | 3, val: number) => {
    setSeafoodBuyPrices(prev => ({ ...prev, [`star${star}`]: Math.max(0, val) }));
  };

  const seafoodBuyCost = SEAFOOD_TYPES.reduce((sum, type) => {
    return sum
      + (inventory[`${type}1`] || 0) * seafoodBuyPrices.star1
      + (inventory[`${type}2`] || 0) * seafoodBuyPrices.star2
      + (inventory[`${type}3`] || 0) * seafoodBuyPrices.star3;
  }, 0);

  const toggleSub = (sub: SubMaterial) => {
    setSelectedSubs(prev => {
      const next = new Set(prev);
      if (next.has(sub)) {
        next.delete(sub);
        if ((prices[sub] ?? 0) > 0) {
          setSavedSubPrices(p => ({ ...p, [sub]: prices[sub] }));
        }
        updatePrice(sub, 0);
      } else {
        next.add(sub);
        if ((savedSubPrices[sub] ?? 0) > 0) {
          updatePrice(sub, savedSubPrices[sub]);
        }
      }
      return next;
    });
  };

  const handleAutoFill = () => {
    const filled = (Object.entries(DEFAULT_SUB_PRICES) as [SubMaterial, number][])
      .filter(([, v]) => v > 0);
    if (filled.length === 0) {
      toast.info("등록된 기본 시세가 없습니다.");
      return;
    }
    filled.forEach(([name, setPrice]) => updatePrice(name, setPrice / 64));
    toast.success(`${filled.length}개 부재료 시세를 채웠습니다.`);
    setIsPricesExpanded(true);
  };

  const handleShare = () => {
    const shareData: ShareData = {
      pri: prices,
      sub: Array.from(selectedSubs),
    };

    try {
      const encoded = encodeShareData(shareData);
      const url = new URL(window.location.href);
      url.searchParams.set("share", encoded);

      navigator.clipboard.writeText(url.toString());
      toast.success("부재료 시세 공유 링크가 클립보드에 복사되었습니다!");
    } catch (e) {
      toast.error("공유 링크 생성 중 오류가 발생했습니다.");
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    const shareParam = url.searchParams.get("share");
    if (!shareParam) return;

    const data = decodeShareData(shareParam);
    if (data) {
      if (data.pri) setPrices(data.pri);
      if (data.sub) {
        setSelectedSubs(new Set(data.sub as SubMaterial[]));
      }
      toast.success("공유받은 부재료 시세를 성공적으로 불러왔습니다!");

      url.searchParams.delete("share");
      window.history.replaceState({}, "", url.toString());
    } else {
      toast.error("올바르지 않은 공유 링크이거나 데이터를 불러오는 데 실패했습니다.");
    }
  }, []);

  // 닫혀 있을 때 표시할 요약 정보 생성 함수들
  const getSeafoodInventorySummary = () => {
    if (isInventoryExpanded) return null;
    const summary = { star1: 0, star2: 0, star3: 0 };
    SEAFOOD_TYPES.forEach(type => {
      summary.star1 += inventory[`${type}1`] || 0;
      summary.star2 += inventory[`${type}2`] || 0;
      summary.star3 += inventory[`${type}3`] || 0;
    });

    const formatSummaryQty = (qty: number) => {
      if (qty === 0) return null;
      const sets = qty / 64;
      if (Number.isInteger(sets)) return `${sets}셋`;
      return `${sets.toFixed(1)}셋`;
    };

    const parts = [];
    const s1 = formatSummaryQty(summary.star1);
    const s2 = formatSummaryQty(summary.star2);
    const s3 = formatSummaryQty(summary.star3);

    if (s1) parts.push(<span key="s1" className="text-slate-400 font-semibold">1성:{s1}</span>);
    if (s2) parts.push(<span key="s2" className="text-blue-500 font-semibold">2성:{s2}</span>);
    if (s3) parts.push(<span key="s3" className="text-amber-500 font-semibold">3성:{s3}</span>);

    if (parts.length === 0) return null;
    return <div className="flex items-center gap-1.5 text-[11px] bg-muted px-2 py-0.5 rounded border border-border/50">{parts}</div>;
  };

  const getIntermediateSummary = () => {
    if (isIntermediateExpanded) return null;
    let t1Count = 0;
    let t2Count = 0;

    INTERMEDIATE_GROUPS[0].items.forEach(group => {
      group.list.forEach(name => {
        t1Count += intermediateInventory[name] || 0;
      });
    });
    INTERMEDIATE_GROUPS[1].items.forEach(group => {
      group.list.forEach(name => {
        t2Count += intermediateInventory[name] || 0;
      });
    });

    const parts = [];
    if (t1Count > 0) parts.push(<span key="t1" className="text-violet-600 dark:text-violet-400">1단:{t1Count}개</span>);
    if (t2Count > 0) parts.push(<span key="t2" className="text-fuchsia-600 dark:text-fuchsia-400">2단:{t2Count}개</span>);

    if (parts.length === 0) return null;
    return <div className="flex items-center gap-1.5 text-[11px] font-semibold bg-muted px-2 py-0.5 rounded border border-border/50">{parts}</div>;
  };

  const getPricesSummary = () => {
    if (isPricesExpanded) return null;
    const selectedCount = selectedSubs.size;
    const pricedCount = SUB_MATERIALS.filter(sub => selectedSubs.has(sub as SubMaterial) && (prices[sub] || 0) > 0).length;

    if (selectedCount === 0) return null;
    return (
      <span className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
        {pricedCount}개 선택
      </span>
    );
  };


  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans bg-background">
      <div className="max-w-7xl mx-auto space-y-6">
        <Header />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-4">
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <h2 className="text-lg font-bold text-foreground mb-5">
                기본 설정
              </h2>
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
                          <Image
                            src="/img/fisher/t/t3_0star_tonic.png"
                            alt="희석액"
                            width={24}
                            height={24}
                            unoptimized
                            className="object-contain [image-rendering:pixelated]"
                          />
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
                  titleRight={getSeafoodInventorySummary()}
                  isExpanded={isInventoryExpanded}
                  onToggle={() => setIsInventoryExpanded(v => !v)}
                  headerClassName="bg-muted/50"
                  contentClassName="py-4 px-6 border-t border-border space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] text-muted-foreground/80">Tab으로 칸 이동 / 계산하기를 눌러주세요</p>
                    <div className="flex items-center gap-3">
                      <button onClick={resetInventory} className="cursor-pointer text-[11px] text-muted-foreground flex items-center gap-1 hover:text-foreground transition-colors" title="입력 수량 전체 초기화">
                        <RotateCcw className="w-3 h-3" /> 초기화
                      </button>
                      <button onClick={handleSave} className="cursor-pointer text-[11px] text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:text-blue-500 transition-colors" title="현재 입력값을 브라우저에 임시 저장">
                        <Save className="w-3 h-3" /> 저장
                      </button>
                      <button
                        suppressHydrationWarning
                        onClick={handleLoad}
                        disabled={!hasBackup}
                        className="cursor-pointer text-[11px] text-amber-600 dark:text-amber-400 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 hover:text-amber-500 transition-colors"
                        title="이전에 임시 저장한 입력값 불러오기"
                      >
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
                      <div className={`text-xs font-bold flex items-center gap-1 ${color}`}>
                        {stars} {star}성 어패류
                      </div>
                      <div className="grid grid-cols-5 gap-2">
                        {SEAFOOD_TYPES.map(type => (
                          <div key={`${type}${star}`} className="flex flex-col gap-1 items-center">
                            <img
                              src={`/img/fisher/seafood/${star}star_${SEAFOOD_SLUG[type]}.png`}
                              alt={type}
                              className="[image-rendering:pixelated] w-8 h-8 object-contain"
                            />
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
                  title="보유 중간 재료 입력"
                  titleRight={getIntermediateSummary()}
                  isExpanded={isIntermediateExpanded}
                  onToggle={() => setIsIntermediateExpanded(v => !v)}
                  headerClassName="bg-muted/50"
                  contentClassName="py-4 px-6 border-t border-border space-y-5"
                >
                  <div className="flex flex-col gap-2 rounded-md bg-muted/60 border border-border px-3 py-2.5">
                    <p className="text-sm text-muted-foreground leading-relaxed flex items-start gap-1.5">
                      <span>💡</span>
                      <span>최종 목표 수량 계산 시 보유 중간 재료만큼 자동으로 제외됩니다.</span>
                    </p>
                    <Link
                      href="/fisher/calculator/lite"
                      className="inline-flex items-center gap-1 self-end text-xs font-medium text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded px-2.5 py-1 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                    >
                      중간 재료가 많다면? T1 계산기 바로가기 →
                    </Link>
                  </div>

                  {Object.values(intermediateInventory).some(count => count > 64) && (
                    <div className="flex items-center gap-2 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700 px-3 py-2">
                      <span className="text-amber-500 text-sm">⚠️</span>
                      <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">
                        중간 재료가 너무 많습니다! 보유중인 중간재료가 많다면 T1 계산기를 이용해주세요
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <p className="text-[11px] text-muted-foreground">Tab으로 칸 이동 / 계산하기를 눌러주세요</p>
                    <button
                      onClick={resetIntermediateInventory}
                      className="cursor-pointer text-[11px] text-muted-foreground flex items-center gap-1 hover:text-foreground transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" /> 초기화
                    </button>
                  </div>

                  {INTERMEDIATE_GROUPS.map((group) => {
                    const isGroupExpanded = expandedIntermediateGroups.has(group.title);
                    const groupHasOverSet = group.items.some(({ list }) =>
                      list.some(name => (intermediateInventory[name] || 0) > 64)
                    );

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
                            {groupHasOverSet && (
                              <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 rounded px-1.5 py-0.5">
                                1세트 초과
                              </span>
                            )}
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
                              const isOverSet = count > 64;
                              return (
                                <div key={name} className="flex flex-col gap-1 items-center">
                                  <div className="relative">
                                    {meta?.id && (
                                      <img
                                        src={`/img/fisher/intermeditate/${meta.id}.png`}
                                        alt={name}
                                        className="[image-rendering:pixelated] w-8 h-8 object-contain p-1.5"
                                      />
                                    )}
                                    {isOverSet && (
                                      <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-500 text-[8px] text-white font-bold">!</span>
                                    )}
                                  </div>
                                  <span className="text-[10px] text-muted-foreground font-medium text-center leading-tight h-6 flex items-center break-keep">
                                    {name.replace(" ", "\n")}
                                  </span>
                                  <StackInput
                                    value={count}
                                    onChange={(val) => updateIntermediateInventory(name, val)}
                                  />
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
                  title={<><span className="flex h-2 w-2 rounded-full bg-amber-500" />주요 부재료 시세 (세트당)</>}
                  titleRight={getPricesSummary()}
                  isExpanded={isPricesExpanded}
                  onToggle={() => setIsPricesExpanded(v => !v)}
                  headerClassName="bg-muted/50"
                  contentClassName="py-4 px-6 border-t border-border space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-muted-foreground">사용할 부재료를 선택하세요</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleAutoFill}
                        className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 transition-colors"
                      >
                        <Wand2 className="w-3 h-3" />
                        자동 채우기
                      </button>
                      <button
                        type="button"
                        onClick={handleShare}
                        className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                      >
                        <Share2 className="w-3 h-3" />
                        시세 공유
                      </button>
                    </div>
                  </div>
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
                              autoFocus={prices[sub] === undefined}
                              className="w-full text-right text-sm p-1.5 pr-6 bg-muted/50 border border-border rounded-md focus:ring-2 focus:ring-amber-500 outline-none"
                              value={prices[sub] ? Math.round(prices[sub] * 64) : ""}
                              onChange={e => updatePrice(sub as SubMaterial, (parseInt(e.target.value) || 0) / 64)}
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
                    어패류를 직접 채집하지 않고 매입한 경우, 1성·2성·3성 개당 매입가를 입력하면 순수익에서 차감됩니다.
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
                  className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 disabled:from-blue-800/75 disabled:to-blue-800/75 disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-200 active:duration-75 shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/35 cursor-pointer"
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
          <div className="lg:col-span-7 space-y-6">
            {result ? (
              <>
                <section ref={receiptRef} className="rounded-3xl overflow-hidden shadow-lg border border-[#e2dcd0] dark:border-zinc-800 bg-[#fefcf8] dark:bg-[#131622] text-zinc-800 dark:text-zinc-100 flex flex-col relative transition-all duration-300">
                  {/* Rainbow Top Border */}
                  <div className="h-1.5 w-full bg-gradient-to-r from-violet-500 via-indigo-500 via-sky-500 via-emerald-500 via-amber-500 to-rose-500 shrink-0" />

                  <div className="px-6 pt-6 pb-4 border-b border-dashed border-zinc-200 dark:border-zinc-800 relative text-center">
                    {/* Retro Stamp */}
                    <p className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-[0.25em] font-mono font-bold">DDINGTOWN</p>
                    <h3 className="text-base font-extrabold mt-1.5 text-zinc-800 dark:text-zinc-100 flex items-center justify-center gap-1.5">
                      <span>🧾</span> 연금품 영수증
                    </h3>
                    <div className="mt-2 flex justify-center gap-4 text-[11px] text-zinc-400 dark:text-zinc-500 font-mono">
                      <span>{result.calculatedAt.toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' })}</span>
                      <span>{result.calculatedAt.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                    </div>
                    <div className={`absolute top-5 right-4 flex gap-1 ${isCapturing ? 'invisible' : ''}`}>
                      <button
                        onClick={handleDownloadReceipt}
                        className="text-[10px] font-semibold px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors border border-zinc-200 dark:border-zinc-700 cursor-pointer"
                        title="이미지로 저장"
                      >
                        저장
                      </button>
                      <button
                        onClick={() => setIsReceiptExpanded(v => !v)}
                        className="text-[10px] font-semibold px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors border border-zinc-200 dark:border-zinc-700 cursor-pointer"
                      >
                        {isReceiptExpanded ? '요약' : '상세'}
                      </button>
                    </div>
                  </div>

                  {isReceiptExpanded && (
                    <div className="px-6 pt-4 pb-3">
                      <div className="grid grid-cols-[1fr_3rem_5.5rem] text-[10px] text-zinc-450 dark:text-zinc-500 uppercase tracking-wider pb-2 border-b border-dashed border-zinc-200 dark:border-zinc-800 font-mono">
                        <span>연금품</span>
                        <span className="text-center">수량</span>
                        <span className="text-right">금액</span>
                      </div>
                      <div className="mt-2 divide-y divide-dashed divide-zinc-200/50 dark:divide-zinc-800/40">
                        {(() => {
                          const TIER_DOT: Record<number, string> = { 0: 'bg-purple-400', 1: 'bg-slate-400', 2: 'bg-blue-400', 3: 'bg-amber-400' };
                          const TIER_LABEL: Record<number, string> = { 0: '희석액', 1: '1성', 2: '2성', 3: '3성' };
                          return RECIPES
                            .filter(r => (result.craftResults[r.id] ?? 0) > 0)
                            .sort((a, b) => b.tier - a.tier || (result.craftRevenues[b.id] ?? 0) - (result.craftRevenues[a.id] ?? 0))
                            .map(r => {
                              const count = result.craftResults[r.id];
                              const total = result.craftRevenues[r.id] ?? 0;
                              const perItem = count > 0 ? Math.round(total / count) : 0;
                              return (
                                <div key={r.id} className="grid grid-cols-[1fr_3rem_5.5rem] items-center py-2 gap-x-2">
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className={`flex-shrink-0 w-1.5 h-1.5 rounded-full ${TIER_DOT[r.tier]}`} />
                                      <span className="text-[12px] font-semibold text-zinc-800 dark:text-zinc-100 leading-tight">{r.name}</span>
                                      <span className="text-[10px] text-zinc-400 dark:text-zinc-500 flex-shrink-0">{TIER_LABEL[r.tier]}</span>
                                    </div>
                                    <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-0.5 pl-3 font-mono">× {perItem.toLocaleString('ko-KR')} G</p>
                                  </div>
                                  <span className="text-[12px] font-mono text-zinc-750 dark:text-zinc-300 text-center">{count}개</span>
                                  <span className="text-[12px] font-bold text-zinc-800 dark:text-zinc-100 text-right font-mono">{total.toLocaleString('ko-KR')}</span>
                                </div>
                              );
                            });
                        })()}
                      </div>
                    </div>
                  )}

                  <div className="border-t border-dashed border-zinc-200 dark:border-zinc-800 mx-6" />

                  <div className="px-6 py-4 space-y-2 font-mono text-[11px]">
                    <div className="flex justify-between items-center text-zinc-500 dark:text-zinc-450">
                      <span className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 shrink-0" />
                        기본 판매 매출
                      </span>
                      <span className="font-semibold inline-flex items-center gap-1 text-zinc-800 dark:text-zinc-200">
                        {(result.totalRevenue - result.alchemyBonusRevenue).toLocaleString('ko-KR')} G
                        <CoinIcon size={10} />
                      </span>
                    </div>

                    {result.alchemyBonusRevenue > 0 && (
                      <div className="flex justify-between items-center text-emerald-600 dark:text-emerald-450">
                        <span className="flex items-center gap-1.5 font-bold font-mono">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
                          프리미엄 한정가 ({result.alchemyLevel}Lv)
                        </span>
                        <span className="font-bold inline-flex items-center gap-1">
                          +{result.alchemyBonusRevenue.toLocaleString('ko-KR')} G
                          <CoinIcon size={10} />
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between items-center text-rose-600 dark:text-rose-450">
                      <span className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                        부재료 비용
                      </span>
                      <span className="font-semibold inline-flex items-center gap-1">
                        -{result.totalCost.toLocaleString('ko-KR')} G
                        <CoinIcon size={10} />
                      </span>
                    </div>

                    {seafoodBuyCost > 0 && (
                      <div className="flex justify-between items-center text-amber-600 dark:text-amber-450">
                        <span className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                          어패류 직접 매입
                        </span>
                        <span className="font-semibold inline-flex items-center gap-1">
                          -{Math.floor(seafoodBuyCost).toLocaleString('ko-KR')} G
                          <CoinIcon size={10} />
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Total Summary Box */}
                  <div className="px-6 py-4 bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-emerald-500/10 dark:from-emerald-950/20 dark:via-teal-950/10 dark:to-emerald-950/20 rounded-2xl mx-6 mb-4 border border-emerald-500/20 dark:border-emerald-500/10 flex justify-between items-center shadow-sm">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">순수익 합계</span>
                      <span className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-0.5">매출 - 비용 (보너스 포함)</span>
                    </div>
                    <div className="flex items-center gap-1 font-mono">
                      <span className={`text-2xl font-black tracking-tight ${result.netProfit - seafoodBuyCost >= 0
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-450"
                        }`}>
                        {result.netProfit - seafoodBuyCost >= 0 ? "+" : ""}
                        {Math.floor(result.netProfit - seafoodBuyCost).toLocaleString('ko-KR')}
                      </span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400 font-bold">G</span>
                      <CoinIcon size={16} className="ml-1 shrink-0" />
                    </div>
                  </div>

                  {/* Barcode & Footer info */}
                  <div className="border-t border-dashed border-zinc-200 dark:border-zinc-800 mx-6 pt-3 pb-5 flex flex-col items-center justify-center gap-2">
                    <div className="flex flex-col items-center justify-center opacity-75 dark:opacity-60 select-none">
                      <div className="flex items-center gap-[1.5px] h-6">
                        {[1, 3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 4, 1, 2, 3, 1, 4, 2, 1, 3, 1, 2, 4, 1].map((w, i) => (
                          <div key={i} className="bg-zinc-700 dark:bg-zinc-400 h-full" style={{ width: `${w}px` }} />
                        ))}
                      </div>
                      <span className="text-[8px] text-zinc-400 dark:text-zinc-500 tracking-[0.25em] font-mono mt-1">DDINGTOWN</span>
                    </div>
                  </div>
                </section>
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
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                  <Shell className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-lg font-bold text-foreground">결과 대기 중</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    좌측에서 재료를 입력하고 하단의 <strong className="text-indigo-600 dark:text-indigo-400">계산하기</strong> 버튼을 눌러주세요.
                  </p>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      <p className="text-center text-[11px] text-muted-foreground/60 dark:text-muted-foreground/80 mt-8 leading-relaxed">
        이 계산기는 해양 전문가{" "}
        <span className="font-semibold text-muted-foreground/80 dark:text-zinc-300">@Louui3E</span>
        의 피눈물로 검증되었습니다.{" "}
        오류 발생 시 모든 책임은{" "}
        <span className="font-semibold text-muted-foreground/80 dark:text-zinc-300">@Louui3E</span>
        에게 있습니다.
      </p>

    </div>
  );
}

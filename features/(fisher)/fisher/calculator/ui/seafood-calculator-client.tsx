"use client"

import { Shell, Calculator, Loader2, RotateCcw, Save, FolderDown, Wand2, Send, Share2, Download, Settings, Layers, Sparkles, Coins, ShoppingBag } from "lucide-react"
import { useState, useEffect, useRef, useCallback } from "react"
import { toPng } from "html-to-image"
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
import { Outline } from "./outline"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/ui/dialog"
import { Switch } from "@/shared/ui/switch"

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

const SECTION_META = {
  seafood: {
    icon: Shell,
    color: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    activeBg: "bg-blue-500/[0.03] border-blue-500/30 dark:border-blue-500/20",
    desc: "1성~3성 어패류 보유량을 입력합니다."
  },
  t1: {
    icon: Layers,
    color: "text-violet-500 bg-violet-500/10 border-violet-500/20",
    activeBg: "bg-violet-500/[0.03] border-violet-500/30 dark:border-violet-500/20",
    desc: "정수, 에센스, 엘릭서 보유량을 입력합니다."
  },
  t2: {
    icon: Sparkles,
    color: "text-fuchsia-500 bg-fuchsia-500/10 border-fuchsia-500/20",
    activeBg: "bg-fuchsia-500/[0.03] border-fuchsia-500/30 dark:border-fuchsia-500/20",
    desc: "핵, 결정, 영약 보유량을 입력합니다."
  },
  subPrices: {
    icon: Coins,
    color: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    activeBg: "bg-amber-500/[0.03] border-amber-500/30 dark:border-amber-500/20",
    desc: "오색 진주 등 주요 부재료 시세를 입력합니다."
  },
  buyPrice: {
    icon: ShoppingBag,
    color: "text-rose-500 bg-rose-500/10 border-rose-500/20",
    activeBg: "bg-rose-500/[0.03] border-rose-500/30 dark:border-rose-500/20",
    desc: "직접 채집하지 않고 구입한 어패류의 매입가를 입력합니다."
  }
} as const;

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
    saveIntermediateBackup, loadIntermediateBackup, hasIntermediateBackup,
    result, runCalculation,
    isCalculating,
    saveBackup, loadBackup, hasBackup, resetInventory,
  } = useSeafoodCalculator();

  const profitCardRef = useRef<HTMLDivElement>(null);
  const [isSavingImage, setIsSavingImage] = useState(false);
  const [resultDate, setResultDate] = useState("");
  const [resultClock, setResultClock] = useState("");

  const handleSaveImage = useCallback(async () => {
    if (!profitCardRef.current || isSavingImage) return;
    setIsSavingImage(true);
    try {
      const dataUrl = await toPng(profitCardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        filter: (node) => !(node instanceof HTMLElement && node.dataset.saveExclude === "true"),
      });
      const a = document.createElement("a");
      a.download = `연금계산기_${new Date().toLocaleDateString("ko-KR").replace(/\.\s/g, "-").replace(/\.$/, "")}.png`;
      a.href = dataUrl;
      a.click();
    } catch (e) {
      console.error("이미지 저장 실패:", e);
    } finally {
      setIsSavingImage(false);
    }
  }, [isSavingImage]);

  useEffect(() => {
    if (!result) return;
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const d = now.getDate();
    const h = String(now.getHours()).padStart(2, "0");
    const min = String(now.getMinutes()).padStart(2, "0");
    setResultDate(`${y}년 ${m}월 ${d}일`);
    setResultClock(`${h}:${min}`);
  }, [result]);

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
  const [isT1Expanded, setIsT1Expanded] = useState(true);
  const [isT2Expanded, setIsT2Expanded] = useState(true);
  const [isPricesExpanded, setIsPricesExpanded] = useState(true);
  const [isBuyPriceExpanded, setIsBuyPriceExpanded] = useState(true);
  const [isSliderExpanded, setIsSliderExpanded] = useState(true);

  const [sectionVisibility, setSectionVisibility] = useLocalStorage(
    STORAGE_KEYS.SEAFOOD_SECTION_VISIBILITY,
    { seafood: true, t1: true, t2: true, subPrices: true, buyPrice: true }
  );
  const toggleSection = (key: keyof typeof sectionVisibility) =>
    setSectionVisibility(prev => ({ ...prev, [key]: !prev[key] }));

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

  const getT1Summary = () => {
    if (isT1Expanded) return null;
    let t1Count = 0;
    INTERMEDIATE_GROUPS[0].items.forEach(group => {
      group.list.forEach(name => { t1Count += intermediateInventory[name] || 0; });
    });
    if (t1Count === 0) return null;
    return <div className="flex items-center gap-1.5 text-[11px] font-semibold bg-muted px-2 py-0.5 rounded border border-border/50"><span className="text-violet-600 dark:text-violet-400">{t1Count}개</span></div>;
  };

  const getT2Summary = () => {
    if (isT2Expanded) return null;
    let t2Count = 0;
    INTERMEDIATE_GROUPS[1].items.forEach(group => {
      group.list.forEach(name => { t2Count += intermediateInventory[name] || 0; });
    });
    if (t2Count === 0) return null;
    return <div className="flex items-center gap-1.5 text-[11px] font-semibold bg-muted px-2 py-0.5 rounded border border-border/50"><span className="text-fuchsia-600 dark:text-fuchsia-400">{t2Count}개</span></div>;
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
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-foreground">입력창</h2>
                <Dialog>
                  <DialogTrigger asChild>
                    <button
                      type="button"
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-all cursor-pointer shadow-sm"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      입력창 편집
                    </button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md bg-background border border-border rounded-2xl shadow-xl p-0 overflow-hidden">
                    <DialogHeader className="p-6 pb-4 border-b border-border/50">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/10 dark:bg-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
                          <Settings className="w-5 h-5" />
                        </div>
                        <div>
                          <DialogTitle className="text-base font-bold text-foreground">입력창 편집</DialogTitle>
                          <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                            연금 계산기 입력창에서 표시할 항목들을 설정합니다.
                          </DialogDescription>
                        </div>
                      </div>
                    </DialogHeader>
                    
                    <div className="p-6 space-y-3">
                      {([
                        { key: "seafood", label: "보유 어패류 입력" },
                        { key: "t1", label: "보유 1단계 재료 입력" },
                        { key: "t2", label: "보유 2단계 재료 입력" },
                        { key: "subPrices", label: "주요 부재료 시세 입력" },
                        { key: "buyPrice", label: "어패류 매입가 입력" },
                      ] as const).map(({ key, label }) => {
                        const isVisible = sectionVisibility[key];
                        const meta = SECTION_META[key];
                        const IconComponent = meta.icon;
                        
                        return (
                          <div
                            key={key}
                            onClick={() => toggleSection(key)}
                            className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-200 cursor-pointer select-none group ${
                              isVisible
                                ? `${meta.activeBg} hover:opacity-95`
                                : "bg-muted/10 border-border/40 hover:bg-muted/20 hover:border-border/60"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-all duration-200 ${
                                isVisible
                                  ? `${meta.color}`
                                  : "bg-muted text-muted-foreground/60 border-transparent"
                              }`}>
                                <IconComponent className="w-5 h-5" />
                              </div>
                              <div className="space-y-0.5">
                                <span className={`text-sm font-semibold transition-colors duration-200 ${
                                  isVisible 
                                    ? "text-foreground font-bold" 
                                    : "text-muted-foreground font-normal"
                                }`}>
                                  {label}
                                </span>
                                <p className="text-[10px] text-muted-foreground/80 leading-normal">
                                  {meta.desc}
                                </p>
                              </div>
                            </div>
                            <Switch
                              checked={isVisible}
                              onCheckedChange={() => toggleSection(key)}
                              onClick={(e) => e.stopPropagation()}
                              className="data-[state=checked]:bg-blue-600"
                            />
                          </div>
                        );
                      })}
                    </div>
                    
                    <div className="bg-muted/25 px-6 py-3.5 border-t border-border/40 text-center">
                      <p className="text-[10px] text-muted-foreground/70 font-medium">
                        ※ 설정하신 입력창 항목들은 브라우저(로컬 스토리지)에 저장됩니다.
                      </p>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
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

                {sectionVisibility.seafood && <Accordion
                  title="보유 어패류 입력"
                  titleRight={getSeafoodInventorySummary()}
                  isExpanded={isInventoryExpanded}
                  onToggle={() => setIsInventoryExpanded(v => !v)}
                  headerClassName="bg-muted/50"
                  contentClassName="py-4 px-6 border-t border-border space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] text-muted-foreground/80">Tab으로 칸 이동</p>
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
                </Accordion>}

                {sectionVisibility.t1 && <Accordion
                  title="보유 T1 입력"
                  titleRight={getT1Summary()}
                  isExpanded={isT1Expanded}
                  onToggle={() => setIsT1Expanded(v => !v)}
                  headerClassName="bg-muted/50"
                  contentClassName="py-4 px-6 border-t border-border space-y-5"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] text-muted-foreground/80">Tab으로 칸 이동</p>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => {
                          const keys = INTERMEDIATE_GROUPS[0].items.flatMap(g => g.list);
                          setIntermediateInventory(prev => { const next = { ...prev }; keys.forEach(k => delete next[k]); return next; });
                        }}
                        className="cursor-pointer text-[11px] text-muted-foreground flex items-center gap-1 hover:text-foreground transition-colors"
                        title="입력 수량 전체 초기화"
                      >
                        <RotateCcw className="w-3 h-3" /> 초기화
                      </button>
                      <button
                        onClick={saveIntermediateBackup}
                        className="cursor-pointer text-[11px] text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:text-blue-500 transition-colors"
                        title="현재 입력값을 브라우저에 임시 저장"
                      >
                        <Save className="w-3 h-3" /> 저장
                      </button>
                      <button
                        onClick={loadIntermediateBackup}
                        disabled={!hasIntermediateBackup}
                        className="cursor-pointer text-[11px] text-amber-600 dark:text-amber-400 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 hover:text-amber-500 transition-colors"
                        title="이전에 임시 저장한 입력값 불러오기"
                      >
                        <FolderDown className="w-3 h-3" /> 불러오기
                      </button>
                    </div>
                  </div>
                  {INTERMEDIATE_GROUPS[0].items.map(({ label, list }) => (
                    <div key={label} className="space-y-2">
                      <div className="grid grid-cols-4 sm:grid-cols-5 gap-1 sm:gap-2">
                        {list.map(name => {
                          const meta = ITEM_METADATA[name as keyof typeof ITEM_METADATA];
                          const count = intermediateInventory[name] || 0;
                          return (
                            <div key={name} className="flex flex-col gap-1 items-center">
                              {meta?.id && (
                                <img
                                  src={`/img/fisher/intermeditate/${meta.id}.png`}
                                  alt={name}
                                  className="[image-rendering:pixelated] w-8 h-8 object-contain"
                                />
                              )}
                              <span className="text-[10px] text-muted-foreground font-medium text-center leading-tight h-6 flex items-center break-keep">{name.replace(" ", "\n")}</span>
                              <StackInput value={count} onChange={(val) => updateIntermediateInventory(name, val)} />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </Accordion>}

                {sectionVisibility.t2 && <Accordion
                  title="보유 T2 입력"
                  titleRight={getT2Summary()}
                  isExpanded={isT2Expanded}
                  onToggle={() => setIsT2Expanded(v => !v)}
                  headerClassName="bg-muted/50"
                  contentClassName="py-4 px-6 border-t border-border space-y-5"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] text-muted-foreground/80">Tab으로 칸 이동</p>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => {
                          const keys = INTERMEDIATE_GROUPS[1].items.flatMap(g => g.list);
                          setIntermediateInventory(prev => { const next = { ...prev }; keys.forEach(k => delete next[k]); return next; });
                        }}
                        className="cursor-pointer text-[11px] text-muted-foreground flex items-center gap-1 hover:text-foreground transition-colors"
                        title="입력 수량 전체 초기화"
                      >
                        <RotateCcw className="w-3 h-3" /> 초기화
                      </button>
                      <button
                        onClick={saveIntermediateBackup}
                        className="cursor-pointer text-[11px] text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:text-blue-500 transition-colors"
                        title="현재 입력값을 브라우저에 임시 저장"
                      >
                        <Save className="w-3 h-3" /> 저장
                      </button>
                      <button
                        onClick={loadIntermediateBackup}
                        disabled={!hasIntermediateBackup}
                        className="cursor-pointer text-[11px] text-amber-600 dark:text-amber-400 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 hover:text-amber-500 transition-colors"
                        title="이전에 임시 저장한 입력값 불러오기"
                      >
                        <FolderDown className="w-3 h-3" /> 불러오기
                      </button>
                    </div>
                  </div>
                  {INTERMEDIATE_GROUPS[1].items.map(({ label, list }) => (
                    <div key={label} className="space-y-2">
                      <div className="grid grid-cols-4 sm:grid-cols-5 gap-1 sm:gap-2">
                        {list.map(name => {
                          const meta = ITEM_METADATA[name as keyof typeof ITEM_METADATA];
                          const count = intermediateInventory[name] || 0;
                          return (
                            <div key={name} className="flex flex-col gap-1 items-center">
                              {meta?.id && (
                                <img
                                  src={`/img/fisher/intermeditate/${meta.id}.png`}
                                  alt={name}
                                  className="[image-rendering:pixelated] w-8 h-8 object-contain"
                                />
                              )}
                              <span className="text-[10px] text-muted-foreground font-medium text-center leading-tight h-6 flex items-center break-keep">{name.replace(" ", "\n")}</span>
                              <StackInput value={count} onChange={(val) => updateIntermediateInventory(name, val)} />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </Accordion>}

                {sectionVisibility.subPrices && <Accordion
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
                </Accordion>}

                {sectionVisibility.buyPrice && <Accordion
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
                </Accordion>}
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
                <section ref={profitCardRef} className="relative overflow-hidden p-6 rounded-3xl shadow-sm border border-indigo-500/30 bg-gradient-to-br from-indigo-300 to-blue-700 text-white">
                  <div className="absolute inset-0 bg-black/40" />
                  <button
                    data-save-exclude="true"
                    onClick={handleSaveImage}
                    disabled={isSavingImage}
                    className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-white text-[11px] font-semibold transition-colors disabled:opacity-40"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {isSavingImage ? "저장 중…" : ""}
                  </button>
                  <div className="relative space-y-4">
                    <div>
                      <p className="text-[11px] text-white/40 font-medium mb-2">
                        {resultDate}{resultClock ? ` · ${resultClock}` : ""}
                      </p>
                      <div className="flex items-baseline gap-2 mb-3">
                        <span className="font-black font-mono text-4xl md:text-5xl tracking-tight">
                          {Math.floor(result.netProfit - seafoodBuyCost).toLocaleString('ko-KR')}
                        </span>
                        <CoinIcon size={15} />
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 backdrop-blur-sm">
                          <span className="text-white/60">판매가</span>
                          <span className="font-mono font-bold">{(result.totalRevenue - result.alchemyBonusRevenue).toLocaleString()}</span>
                          <span className="text-white/50">G</span>
                        </span>
                        {result.alchemyBonusRevenue > 0 && (
                          <>
                            <span className="text-white/30 text-base">+</span>
                            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 backdrop-blur-sm">
                              <span className="text-white/60">한정가</span>
                              <span className="font-mono font-bold text-emerald-300">{result.alchemyBonusRevenue.toLocaleString()}</span>
                              <span className="text-white/50">G</span>
                            </span>
                          </>
                        )}
                        {result.totalCost > 0 && (
                          <>
                            <span className="text-white/30 text-base">-</span>
                            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-400/20 backdrop-blur-sm">
                              <span className="text-white/60">부재료</span>
                              <span className="font-mono font-bold text-rose-300">{result.totalCost.toLocaleString('ko-KR')} G</span>
                              <span className="text-white/50">G</span>
                            </span>
                          </>
                        )}
                        {seafoodBuyCost > 0 && (
                          <>
                            <span className="text-white/30 text-base">-</span>
                            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-400/20 backdrop-blur-sm">
                              <span className="text-white/60">매입가</span>
                              <span className="font-mono font-bold text-rose-300">{seafoodBuyCost.toLocaleString('ko-KR')} G</span>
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
                            <div className="text-[10px] text-white/50">{tier === 0 ? "희석액" : `${tier}성`}</div>
                            <div className={`font-mono text-sm font-bold ${TIER_COLORS[tier]}`}>
                              {tierRevenue > 0 ? tierRevenue.toLocaleString() : <span className="text-white/25">—</span>}
                            </div>
                          </div>
                        );
                      })}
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

"use client"


import { cdn } from '@/lib/utils/cdn'
import { Shell, Calculator, Loader2, RotateCcw, Save, FolderDown, Wand2, Share2, Download, Copy, PackagePlus, ArrowUpRight, ChevronDown } from "lucide-react"
import { useState, useEffect, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
import { toPng, toBlob } from "html-to-image"
import { useLocalStorage } from "@/shared/hooks/use-local-storage"
import { STORAGE_KEYS } from "@/lib/config/storage-keys"
import { SEAFOOD_TYPES, SEAFOOD_SLUG, SUB_MATERIALS, SUB_MATERIAL_SLUG, ITEM_METADATA, DEFAULT_SUB_PRICES } from "@/lib/data/fisher"
import type { SubMaterial } from "@/lib/data/fisher"
import { encodeBase64url, decodeBase64url } from "@/lib/utils/format"
import { useSeafoodCalculator, type CalculatorEngine } from "../hooks/use-seafood-calculator"
import { StackInput } from "@/shared/components/stack-input"
import { Header } from "./header"
import { Accordion } from "@/shared/components/accordion"
import { Summary } from "./summary"
import { CoinIcon } from "@/shared/components/coin-icon"
import { Outline } from "./outline"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/ui/dialog"
import { T1BulkInput } from "./t1-bulk-input"
import { V2MigrationDialog } from "./v2-migration-dialog"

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

  return encodeBase64url(JSON.stringify(compact));
};

const decodeShareData = (base64: string): ShareData | null => {
  try {
    const raw = JSON.parse(decodeBase64url(base64));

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

export function SeafoodCraftingClient({ engine }: { engine?: CalculatorEngine } = {}) {
  const {
    inventory, setInventory, updateInventory,
    prices, setPrices, updatePrice,
    selectedSubs: selectedSubsRaw, setSelectedSubs: setSelectedSubsRaw,
    extractMode, setExtractMode,
    intermediateInventory, setIntermediateInventory, updateIntermediateInventory, resetIntermediateInventory, bulkApplyT1,
    saveT1Backup, loadT1Backup, hasT1Backup,
    saveT2Backup, loadT2Backup, hasT2Backup,
    result, runCalculation,
    isCalculating,
    isStale, markStale,
    hasLeftovers, saveLeftovers, applyLeftoverToInventory,
    saveBackup, loadBackup, hasBackup, resetInventory,
    dailyInput, updateDailyInput, applyDailyInputToInventory,
  } = useSeafoodCalculator({ engine });

  const router = useRouter();
  const profitCardRef = useRef<HTMLDivElement>(null);
  const [isSavingImage, setIsSavingImage] = useState(false);
  const [isCopyingImage, setIsCopyingImage] = useState(false);
  const [resultDate, setResultDate] = useState("");
  const [resultClock, setResultClock] = useState("");
  const [v2NoticeOpen, setV2NoticeOpen] = useState(false);

  useEffect(() => {
    if (engine === "ilp") return;
    if (typeof window === "undefined") return;
    const dismissed = window.localStorage.getItem(STORAGE_KEYS.SEAFOOD_V2_MIGRATION_DISMISSED);
    if (!dismissed) setV2NoticeOpen(true);
  }, [engine]);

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

  const handleCopyImage = useCallback(async () => {
    if (!profitCardRef.current || isCopyingImage) return;
    if (typeof ClipboardItem === "undefined") {
      toast.error("이 브라우저에서는 클립보드 복사가 지원되지 않습니다.");
      return;
    }
    setIsCopyingImage(true);
    try {
      const blob = await toBlob(profitCardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        filter: (node) => !(node instanceof HTMLElement && node.dataset.saveExclude === "true"),
      });
      if (!blob) throw new Error("Blob 생성 실패");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      toast.success("이미지가 클립보드에 복사되었습니다!");
    } catch (e) {
      console.error("이미지 복사 실패:", e);
      toast.error("이미지 복사에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setIsCopyingImage(false);
    }
  }, [isCopyingImage]);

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
    if (!Object.values(inventory).some(v => v > 0)) {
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
  const [isDailyExpanded, setIsDailyExpanded] = useState(false);
  const [isT1Expanded, setIsT1Expanded] = useState(true);
  const [isT1BulkOpen, setIsT1BulkOpen] = useState(false);
  const [isT2Expanded, setIsT2Expanded] = useState(true);
  const [isPricesExpanded, setIsPricesExpanded] = useState(true);
  const [isBuyPriceExpanded, setIsBuyPriceExpanded] = useState(true);
  const [sectionVisibility, setSectionVisibility] = useLocalStorage(
    STORAGE_KEYS.SEAFOOD_SECTION_VISIBILITY,
    { seafood: true, t1: true, t2: true, subPrices: true, buyPrice: true, dailyInput: true }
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
    markStale();
  };
  const [savedSubPrices, setSavedSubPrices] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.SEAFOOD_SUB_PRICES_SAVED, {});
  const [seafoodBuyPrices, setSeafoodBuyPrices] = useLocalStorage<{ star1: number; star2: number; star3: number }>(
    STORAGE_KEYS.FISHER_SEAFOOD_BUY_PRICES,
    { star1: 0, star2: 0, star3: 0 },
  );
  const [, setHarvestInventory] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.FISHER_HARVEST_INVENTORY, {});
  const [, setHarvestIntermediateInventory] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.FISHER_HARVEST_INTERMEDIATE_INVENTORY, {});

  const updateSeafoodBuyPrice = (star: 1 | 2 | 3, val: number) => {
    setSeafoodBuyPrices(prev => ({ ...prev, [`star${star}`]: Math.max(0, val) }));
    markStale();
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

  const handleGoToStamina = () => {
    setHarvestInventory(inventory);
    setHarvestIntermediateInventory(intermediateInventory);
    router.push("/fisher/harvest");
  };

  const handleShareValues = () => {
    try {
      const data = { inv: inventory, mid: intermediateInventory };
      const encoded = encodeBase64url(JSON.stringify(data));
      const url = new URL(window.location.href);
      url.searchParams.set("inv", encoded);
      navigator.clipboard.writeText(url.toString());
      toast.success("보유 재료 공유 링크가 클립보드에 복사되었습니다!");
    } catch {
      toast.error("공유 링크 생성 중 오류가 발생했습니다.");
    }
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
    const invParam = url.searchParams.get("inv");
    if (!invParam) return;
    try {
      const data = JSON.parse(decodeBase64url(invParam));
      if (data.inv) setInventory(data.inv);
      if (data.mid) setIntermediateInventory(data.mid);
      toast.success("공유받은 재료 수량을 성공적으로 불러왔습니다!");
      url.searchParams.delete("inv");
      window.history.replaceState({}, "", url.toString());
    } catch {
      toast.error("올바르지 않은 공유 링크이거나 데이터를 불러오는 데 실패했습니다.");
    }
  }, []);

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
    let total = 0;
    SEAFOOD_TYPES.forEach(type => {
      [1, 2, 3].forEach(star => { total += inventory[`${type}${star}`] || 0; });
    });
    if (total === 0) return null;
    return (
      <div className="flex items-center gap-1.5 text-[11px] font-semibold bg-muted px-2 py-0.5 rounded border border-border/50">
        <span className="text-foreground">{total.toLocaleString()}개</span>
      </div>
    );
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
    <div className="text-foreground font-sans bg-background">
      {engine !== "ilp" && <V2MigrationDialog open={v2NoticeOpen} onOpenChange={setV2NoticeOpen} />}
      <div className="max-w-7xl mx-auto space-y-6">
        <Header engine={engine} onOpenNotice={() => setV2NoticeOpen(true)} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-4">
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <h2 className="text-lg font-bold text-foreground">입력창</h2>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={handleShareValues}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all cursor-pointer shadow-sm"
                  >
                    <Share2 className="w-3 h-3" />
                    공유
                  </button>
                  <button
                    type="button"
                    onClick={handleGoToStamina}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20 hover:bg-violet-500/20 transition-all cursor-pointer shadow-sm"
                    title="입력된 어패류와 T1/T2 수량을 스태 배분 계산기로 보냅니다"
                  >
                    <ArrowUpRight className="w-3 h-3" />
                    어획 추천
                  </button>
                  <Dialog>
                    <DialogTrigger asChild>
                      <button
                        type="button"
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-all cursor-pointer shadow-sm"
                      >
                        입력창 편집
                      </button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md bg-background border border-border rounded-2xl shadow-xl p-0 overflow-hidden">
                      <DialogHeader className="p-6 pb-4 border-b border-border/50">
                        <DialogTitle className="text-base font-bold text-foreground">입력창 편집</DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                          표시할 항목을 선택합니다. 체크 해제한 보유 어패류/1단계/2단계 재료는 계산에서 제외됩니다. 일일 어패류 추가는 계산에 영향을 주지 않습니다.
                        </DialogDescription>
                      </DialogHeader>

                      <div className="p-6">
                        <div className="flex gap-2">
                          {([
                            { key: "dailyInput", label: "일일 어패류 추가", imgSrc: cdn("/img/fisher/seafood/3star_oyster.png") },
                            { key: "seafood", label: "보유 어패류", imgSrc: cdn("/img/fisher/seafood/1star_oyster.png") },
                            { key: "t1", label: "1단계 재료", imgSrc: cdn("/img/fisher/intermediate/t1_1star_blue.png") },
                            { key: "t2", label: "2단계 재료", imgSrc: cdn("/img/fisher/intermediate/t2_1star_blue.png") },
                            { key: "subPrices", label: "부재료 시세", imgSrc: cdn("/img/fisher/sub/oak_leaves.png") },
                            { key: "buyPrice", label: "매입가", imgSrc: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAYCAYAAAD6S912AAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAOdEVYdFNvZnR3YXJlAEZpZ21hnrGWYwAAAP5JREFUeAGtlUESgjAMRfOZjhfBvUfQM3hRzuLWEe8hA42AKbQUWir9GzpNePnpBIr2c2XKqIIyS3k7oDRxDKgTwOznKS/hBa/qJmw4sDM7UBcIy+EeaVpxiEVVs2H29cJugTkXsnAc8qIiS1mWZAfAUsAi6H5dsAV8WkFmah61Azvdy/lg2j5evYk6gaOP03l8bjjECJ32jBmTDzkClljBkbGxXzYtQgJYga9IUVAY25wqtBQdKRViDe01VT07NK3iH6CRFnd2oSSHo4tAX3YIiAF/o7D/O44Bh7m6lJSk4M9BoEekcBDgAXWX9QYg1LcyK1FxS1mlKO8R5r/1vouYVj5qziUvAAAAAElFTkSuQmCC" },
                          ] as const).map(({ key, label, imgSrc }) => {
                            const isVisible = sectionVisibility[key] ?? true;
                            return (
                              <button
                                key={key}
                                type="button"
                                onClick={() => toggleSection(key)}
                                className={`flex-1 py-2 px-1 rounded-lg text-[10px] font-bold transition-all border flex flex-col items-center gap-1 cursor-pointer ${isVisible
                                  ? "bg-blue-800/75 text-white border-blue-400 shadow-md"
                                  : "bg-card text-muted-foreground border-border hover:border-indigo-500"
                                  }`}
                              >
                                <div className="relative mb-0.5">
                                  <img
                                    src={imgSrc}
                                    alt={label}
                                    width={24}
                                    height={24}
                                    className="object-contain [image-rendering:pixelated]"
                                  />
                                  {isVisible && (
                                    <span className="absolute -bottom-1 -right-1 text-[9px] font-black text-white leading-none w-3.5 h-3.5 flex items-center justify-center rounded-full bg-emerald-500">
                                      ✓
                                    </span>
                                  )}
                                </div>
                                {label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="bg-muted/25 px-6 py-3.5 border-t border-border/40 text-center">
                        <p className="text-[10px] text-muted-foreground/70 font-medium">
                          ※ 설정하신 입력창 항목들은 브라우저에 저장됩니다.
                        </p>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
              <div className="space-y-4">
                <div className="border border-border rounded-xl overflow-hidden bg-muted/10 py-4 px-6">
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
                          <img
                            src={cdn("/img/fisher/t/t3_0star_tonic.png")}
                            alt="희석액"
                            width={24}
                            height={24}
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
                </div>
                {hasLeftovers && (
                  <button
                    type="button"
                    onClick={() => { applyLeftoverToInventory(); toast.success("잉여 재료를 인벤토리에 합산했습니다."); }}
                    className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors cursor-pointer"
                  >
                    <PackagePlus className="w-3.5 h-3.5" />
                    잉여 재료 인벤토리에 합산
                  </button>
                )}
                {(sectionVisibility.dailyInput ?? true) && <Accordion
                  title="일일 어패류 추가"
                  isExpanded={isDailyExpanded}
                  onToggle={() => setIsDailyExpanded(v => !v)}
                  headerClassName="bg-emerald-500/5"
                  contentClassName="py-4 px-6 border-t border-emerald-500/20 space-y-4"
                >
                  <p className="text-[10px] text-muted-foreground/80">오늘 채집하거나 매입한 어패류를 입력하고 보유 재고에 합산합니다.</p>
                  {([
                    { star: 1, color: "text-slate-400", stars: "★" },
                    { star: 2, color: "text-blue-500", stars: "★★" },
                    { star: 3, color: "text-amber-400", stars: "★★★" },
                  ] as const).map(({ star, color, stars }) => (
                    <div key={`daily-star-${star}`} className="space-y-2">
                      <div className={`text-xs font-bold flex items-center gap-1 ${color}`}>
                        {stars} {star}성 어패류
                      </div>
                      <div className="grid grid-cols-5 gap-2">
                        {SEAFOOD_TYPES.map(type => (
                          <div key={`daily-${type}${star}`} className="flex flex-col gap-1 items-center">
                            <img
                              src={cdn(`/img/fisher/seafood/${star}star_${SEAFOOD_SLUG[type]}.png`)}
                              alt={type}
                              width={32}
                              height={32}
                              className="[image-rendering:pixelated] w-8 h-8 object-contain"
                            />
                            <span className="text-[10px] text-muted-foreground font-medium">{type}</span>
                            <StackInput
                              value={dailyInput[`${type}${star}`] || 0}
                              onChange={(val) => updateDailyInput(type, star, val)}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const hasAny = Object.values(dailyInput).some(v => v > 0);
                      if (!hasAny) { toast.error("추가할 수량을 입력해주세요."); return; }
                      applyDailyInputToInventory();
                      toast.success("일일 어패류를 재고에 추가했습니다.");
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-bold border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors cursor-pointer"
                  >
                    <PackagePlus className="w-4 h-4" />
                    재고에 추가
                  </button>
                </Accordion>}

                {(sectionVisibility.seafood ?? true) && <Accordion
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
                              src={cdn(`/img/fisher/seafood/${star}star_${SEAFOOD_SLUG[type]}.png`)}
                              alt={type}
                              width={32}
                              height={32}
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

                {(sectionVisibility.t1 ?? true) && <Accordion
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
                        onClick={() => { saveT1Backup(); toast.success("T1 입력값을 브라우저에 저장했습니다."); }}
                        className="cursor-pointer text-[11px] text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:text-blue-500 transition-colors"
                        title="현재 T1 입력값을 브라우저에 임시 저장"
                      >
                        <Save className="w-3 h-3" /> 저장
                      </button>
                      <button
                        onClick={() => { loadT1Backup(); toast.success("T1 저장 값을 성공적으로 불러왔습니다!"); }}
                        disabled={!hasT1Backup}
                        className="cursor-pointer text-[11px] text-amber-600 dark:text-amber-400 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 hover:text-amber-500 transition-colors"
                        title="이전에 임시 저장한 T1 입력값 불러오기"
                      >
                        <FolderDown className="w-3 h-3" /> 불러오기
                      </button>
                    </div>
                  </div>
                  <div className="border border-border/60 rounded-lg overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setIsT1BulkOpen(v => !v)}
                      className="w-full flex items-center justify-between px-3 py-2 text-[11px] text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors cursor-pointer"
                    >
                      <span>텍스트 일괄 입력</span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isT1BulkOpen ? "rotate-180" : ""}`} />
                    </button>
                    {isT1BulkOpen && (
                      <div className="px-3 pb-3 pt-1 border-t border-border/60">
                        <T1BulkInput onApply={bulkApplyT1} />
                      </div>
                    )}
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
                                  src={cdn(`/img/fisher/intermediate/${meta.id}.png`)}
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

                {(sectionVisibility.t2 ?? true) && <Accordion
                  title="보유 T2 입력"
                  titleRight={getT2Summary()}
                  isExpanded={isT2Expanded}
                  onToggle={() => setIsT2Expanded(v => !v)}
                  headerClassName="bg-muted/50"
                  contentClassName="py-4 px-6 border-t border-border space-y-5"
                >
                  {INTERMEDIATE_GROUPS[1].items.some(g => g.list.some(name => (intermediateInventory[name] || 0) > 0)) && (
                    <div className="flex items-start gap-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 px-3 py-2">
                      <span className="text-amber-500 shrink-0">⚠</span>
                      <p className="text-[11px] text-amber-600 dark:text-amber-400">
                        T2 재료는 어패류로 환산하여 계산하므로 일부 입력 상황에서 실제와 다를 수 있습니다.
                      </p>
                    </div>
                  )}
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
                        onClick={() => { saveT2Backup(); toast.success("T2 입력값을 브라우저에 저장했습니다."); }}
                        className="cursor-pointer text-[11px] text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:text-blue-500 transition-colors"
                        title="현재 T2 입력값을 브라우저에 임시 저장"
                      >
                        <Save className="w-3 h-3" /> 저장
                      </button>
                      <button
                        onClick={() => { loadT2Backup(); toast.success("T2 저장 값을 성공적으로 불러왔습니다!"); }}
                        disabled={!hasT2Backup}
                        className="cursor-pointer text-[11px] text-amber-600 dark:text-amber-400 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 hover:text-amber-500 transition-colors"
                        title="이전에 임시 저장한 T2 입력값 불러오기"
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
                                  src={cdn(`/img/fisher/intermediate/${meta.id}.png`)}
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

                {(sectionVisibility.subPrices ?? true) && <Accordion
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
                        <img src={cdn(`/img/fisher/sub/${SUB_MATERIAL_SLUG[sub]}.png`)} alt={sub} className="w-6 h-6 [image-rendering:pixelated]" />
                        <span className="text-[9px] text-center leading-tight text-muted-foreground">{sub}</span>
                      </button>
                    ))}
                  </div>
                  {selectedSubs.size > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-border">
                      {SUB_MATERIALS.filter(sub => selectedSubs.has(sub as SubMaterial)).map(sub => (
                        <div key={sub} className="flex flex-col gap-1">
                          <div className="flex items-center gap-1">
                            <img src={cdn(`/img/fisher/sub/${SUB_MATERIAL_SLUG[sub]}.png`)} alt={sub} className="w-4 h-4 [image-rendering:pixelated]" />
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

                {(sectionVisibility.buyPrice ?? true) && <Accordion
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

            </section>
            <div className="mb-4">
              <button
                onClick={() => runCalculation(sectionVisibility)}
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
          </div>

          {/* Right Column */}
          <div className="lg:col-span-7 space-y-6">
            {result && !isStale ? (
              <>
                <section ref={profitCardRef} className="relative overflow-hidden p-6 rounded-3xl shadow-sm border border-indigo-500/30 bg-gradient-to-br from-indigo-300 to-blue-700 text-white">
                  <div className="absolute inset-0 bg-black/40" />
                  <div className="absolute top-3 right-3 z-10 flex gap-1.5">
                    <button
                      data-save-exclude="true"
                      onClick={handleSaveImage}
                      disabled={isSavingImage || isCopyingImage}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-white text-[11px] font-semibold transition-colors disabled:opacity-40"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {isSavingImage ? "저장 중…" : "이미지 저장"}
                    </button>
                    <button
                      data-save-exclude="true"
                      onClick={handleCopyImage}
                      disabled={isSavingImage || isCopyingImage}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-white text-[11px] font-semibold transition-colors disabled:opacity-40"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {isCopyingImage ? "복사 중…" : "이미지 복사"}
                    </button>
                  </div>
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
                  useSlot={useSlot}
                />
                <Summary
                  result={result}
                  useStack={useStack}
                  onToggleStack={() => setUseStack(v => !v)}
                  useSlot={useSlot}
                  onToggleSlot={() => setUseSlot(v => !v)}
                  intermediateInventory={intermediateInventory}
                  onSaveLeftovers={() => { saveLeftovers(); toast.success("잉여 재료를 저장했습니다. 새 값 입력 후 합산하세요."); }}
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

"use client"


import { cdn } from '@/lib/utils/cdn'
import { Coins, Save, ArrowRightLeft, Maximize2, Clock, ChevronDown, FlaskConical, Type, Boxes, LayoutGrid, Copy } from "lucide-react"
import { useState, useEffect, useMemo, useRef } from "react"
import { toBlob } from "html-to-image"
import { toast } from "sonner"
import {
  RECIPES, ITEM_METADATA, SUB_MATERIAL_SLUG,
  SEAFOOD_SLUG, ITEM_DIRECT_RECIPE, type SubMaterial, type Component, type SeafoodType
} from "@/lib/data/fisher"
import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info"
import type { CalculationResult } from "../lib/seafood-plan"
import { CoinIcon } from "@/shared/components/coin-icon"
import { STORAGE_KEYS } from "@/lib/config/storage-keys"
import { useLocalStorage } from "@/shared/hooks/use-local-storage"
import { getItemTimeSec, formatCraftTime } from "../lib/calculate-craft-time"
import {
  buildTierMaterials, buildRecipeMaterials, buildTonicContrib, buildTimeline,
  calculateTierTimes, summarizeMaterials, craftsOfTier, sortByOrder,
} from "../lib/summarize-craft-plan"

type SummaryProps = {
  result: CalculationResult;
  useStack: boolean;
  onToggleStack: () => void;
  useSlot: boolean;
  onToggleSlot: () => void;
  intermediateInventory?: Record<string, number>;
  onSaveLeftovers?: () => void;
};

const TIER_CONFIG = [
  { tier: 0, label: "0성 (희석액)", stars: "◆", color: "text-purple-500", bg: "bg-purple-50/50 dark:bg-purple-900/10", border: "border-purple-200 dark:border-purple-800/50", headerBg: "bg-purple-50/30 dark:bg-purple-900/10" },
  { tier: 1, label: "1성", stars: "★", color: "text-slate-400", bg: "bg-muted/30", border: "border-border", headerBg: "bg-muted/20" },
  { tier: 2, label: "2성", stars: "★★", color: "text-indigo-600", bg: "bg-blue-50/50 dark:bg-blue-900/10", border: "border-blue-200 dark:border-blue-800/50", headerBg: "bg-blue-50/30 dark:bg-blue-900/10" },
  { tier: 3, label: "3성", stars: "★★★", color: "text-amber-500", bg: "bg-amber-50/50 dark:bg-amber-900/10", border: "border-amber-200 dark:border-amber-800/50", headerBg: "bg-amber-50/30 dark:bg-amber-900/10" },
] as const;

function getSlotSize(name: string): number {
  if (name.endsWith("핵")) return 50;
  if (name.endsWith("결정")) return 49;
  if (name.endsWith("영약")) return 24;
  return 0;
}

function fmtQty(qty: number, useStack: boolean, useSlot: boolean = false, slotSize: number = 0) {
  if (useSlot && slotSize > 0) {
    const slots = Math.floor(qty / slotSize);
    if (slots === 0) return `${qty}개`;
    const rem = qty % slotSize;
    return rem > 0 ? `${slots}칸 ${rem}개` : `${slots}칸`;
  }
  if (!useStack || qty < 64) return `${qty}개`;
  const totalSets = Math.floor(qty / 64);
  const rem = qty % 64;
  const boxes = Math.floor(totalSets / 54);
  const sets = totalSets % 54;
  const parts: string[] = [];
  if (boxes > 0) parts.push(`${boxes}상자`);
  if (sets > 0) parts.push(`${sets}셋`);
  if (rem > 0) parts.push(`${rem}개`);
  return parts.join(" ");
}

function ItemBadge({ item, qty, variant, useStack, useSlot = false, fullName, timeSec, fromInventory = 0, tonicExtra = 0 }: { item: string; qty: number; variant: "l1" | "l2"; useStack: boolean; useSlot?: boolean; fullName: boolean; timeSec: number; fromInventory?: number; tonicExtra?: number }) {
  const meta = ITEM_METADATA[item];
  const ingredients = ITEM_DIRECT_RECIPE[item] || [];

  return (
    <div title={item} className={`relative group text-xs px-2 py-1.5 rounded-md flex items-center gap-1.5 ${variant === "l2"
      ? "bg-violet-50/50 dark:bg-violet-900/10 border border-violet-200 dark:border-violet-800/50 text-violet-700 dark:text-violet-300"
      : "bg-sky-50/50 dark:bg-sky-900/10 border border-sky-200 dark:border-sky-800/50 text-sky-700 dark:text-sky-300"
      } cursor-help transition-colors hover:bg-opacity-80`}>
      {meta?.id && (
        <img src={cdn(`/img/fisher/intermediate/${meta.id}.png`)} alt={item} className="w-6 h-6 [image-rendering:pixelated] shrink-0" />
      )}
      <span className="font-medium text-foreground">{fullName ? item : item.slice(0, 2)}</span>
      <span className="font-bold">{fmtQty(qty, useStack, useSlot, getSlotSize(item))}</span>
      {fromInventory > 0 && (
        <span className="text-[10px] font-medium opacity-60">(보유{fmtQty(fromInventory, useStack)})</span>
      )}
      {tonicExtra > 0 && (
        <span className="text-[10px] font-medium text-purple-500 dark:text-purple-400">({tonicExtra})</span>
      )}

      {ingredients.length > 0 && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-zinc-800 dark:bg-zinc-100 border border-zinc-700 dark:border-zinc-300 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-50 flex flex-col gap-2 w-max scale-95 group-hover:scale-100 origin-bottom">
          <div className="flex flex-col gap-1">
            {(ingredients as Component[]).map((ing, i) => (
              <div key={i} className="flex items-center gap-1.5 text-[11px] text-zinc-200 dark:text-zinc-700">
                {ing.type === "seafood" ? (
                  <img src={cdn(`/img/fisher/seafood/${ing.star}star_${SEAFOOD_SLUG[ing.name as SeafoodType]}.png`)} alt={ing.name} className="w-4 h-4 [image-rendering:pixelated]" />
                ) : ing.type === "item" ? (
                  <img src={cdn(`/img/fisher/intermediate/${ITEM_METADATA[ing.name]?.id}.png`)} alt={ing.name} className="w-4 h-4 [image-rendering:pixelated]" />
                ) : (
                  <img src={cdn(`/img/fisher/sub/${SUB_MATERIAL_SLUG[ing.name as SubMaterial]}.png`)} alt={ing.name} className="w-4 h-4 [image-rendering:pixelated]" />
                )}
                <span>{ing.name}</span>
                <span className="font-bold ml-auto pl-2">{ing.amount}개</span>
              </div>
            ))}
          </div>
          {timeSec > 0 && (
            <div className="flex items-center justify-center gap-1 text-[10px] text-zinc-400 dark:text-zinc-500 font-bold border-t border-zinc-700 dark:border-zinc-300 pt-1.5">
              <Clock className="w-3 h-3" />
              <span>제작 {formatCraftTime(timeSec)}</span>
            </div>
          )}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-zinc-800 dark:border-t-zinc-100" />
        </div>
      )}
    </div>
  );
}

export function Summary({ result, useStack, onToggleStack, useSlot, onToggleSlot, intermediateInventory = {}, onSaveLeftovers }: SummaryProps) {
  const { craftResults, totalRevenue, totalCost, netProfit, leftovers, leftoverIntermediates = {} } = result;
  const hasResults = Object.keys(craftResults).length > 0;
  const [fullName, setFullName] = useLocalStorage(STORAGE_KEYS.FISHER_SUMMARY_FULLNAME, false);
  const [openTiers, setOpenTiers] = useState<Record<number, boolean>>({ 0: true, 1: true, 2: true, 3: true });
  const [showTonicMaterials, setShowTonicMaterials] = useLocalStorage(STORAGE_KEYS.FISHER_SUMMARY_SHOW_TONIC, false);
  const [activeTab, setActiveTab] = useState<"list" | "timeline">("list");
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);

  const toggleTier = (tier: number) => setOpenTiers(prev => ({ ...prev, [tier]: !prev[tier] }));

  const tierCardRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const handleCopyTierImage = async (tier: number) => {
    const el = tierCardRefs.current[tier];
    if (!el) return;
    if (typeof ClipboardItem === "undefined") {
      toast.error("이 브라우저에서는 클립보드 복사가 지원되지 않습니다.");
      return;
    }
    const tierLabel = tier === 0 ? "희석액" : `${tier}성`;
    try {
      const rect = el.getBoundingClientRect();
      const blob = await toBlob(el, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
        width: rect.width,
        height: rect.height,
        canvasWidth: rect.width,
        canvasHeight: rect.height,
        style: {
          margin: "0",
          transform: "none",
          width: `${rect.width}px`,
          maxWidth: "none",
          boxSizing: "border-box",
        },
        filter: (node) => !(node instanceof HTMLElement && node.dataset.saveExclude === "true"),
      });
      if (!blob) throw new Error("Blob 생성 실패");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      toast.success(`${tierLabel} 이미지가 클립보드에 복사되었습니다!`);
    } catch (e) {
      console.error("이미지 복사 실패:", e);
      toast.error("이미지 복사에 실패했습니다.");
    }
  };

  const [fisherConfig] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.FISHER_EXPERT_CONFIG, {});

  const timeReductionLv: number = fisherConfig.timeReduction ?? 0;
  const timeReductionRate = timeReductionLv > 0
    ? FISHER_SKILL_DATA.TIME_REDUCTION[timeReductionLv - 1].effect / 100 : 0;


  const tierInventoryData = useMemo(
    () => buildTierMaterials(craftResults, intermediateInventory),
    [craftResults, intermediateInventory],
  );

  const timeCalc = useMemo(
    () => calculateTierTimes(craftResults, tierInventoryData, timeReductionRate),
    [craftResults, tierInventoryData, timeReductionRate],
  );

  const { totalTimeSec, timeSaved, tierFinalTimes, tierIntermediateTimes, totalFinalTimeSec, totalIntermediateTimeSec } = timeCalc;

  // 👈 잉여 재고 리스트 정리
  const allLeftovers = Object.entries(leftovers).filter(([, v]) => v > 0);
  const allLeftoverIntermediates = Object.entries(leftoverIntermediates).filter(([, v]) => v > 0);
  const hasAnyLeftovers = allLeftovers.length > 0 || allLeftoverIntermediates.length > 0;

  useEffect(() => {
    if (selectedRecipeId && !craftResults[selectedRecipeId]) {
      setSelectedRecipeId(null);
    }
  }, [craftResults, selectedRecipeId]);

  const selectedRecipeData = useMemo(
    () => selectedRecipeId
      ? buildRecipeMaterials(selectedRecipeId, craftResults[selectedRecipeId] || 0, intermediateInventory)
      : null,
    [selectedRecipeId, craftResults, intermediateInventory],
  );

  // 희석액 중간재료/어패류/부재료를 1-3성 섹션에 편입 표시
  const tonicCount = craftResults["t3_0star_tonic"] || 0;

  const tonicContribByTier = useMemo(() => buildTonicContrib(tierInventoryData[0]), [tierInventoryData]);

  const timelineData = useMemo(
    () => buildTimeline(craftResults, tierInventoryData, timeReductionRate),
    [craftResults, tierInventoryData, timeReductionRate],
  );

  return (
    <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col gap-0 animate-in fade-in zoom-in-95 duration-200">
      <div className="p-5 border-b border-border bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">

          {hasResults && (
            <div className="inline-flex rounded-lg p-0.5 bg-muted border border-border shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab("list")}
                className={`text-xs px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${activeTab === "list" ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                상세 목록
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("timeline")}
                className={`text-xs px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${activeTab === "timeline" ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                제작 과정
              </button>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          <button
            onClick={() => setFullName(v => !v)}
            className={`text-[11px] font-bold px-2.5 py-1 rounded-md border transition-all cursor-pointer flex items-center gap-1 ${fullName
              ? "bg-background border-blue-400 dark:border-blue-500 text-blue-700 dark:text-blue-300"
              : "bg-background text-muted-foreground border-border hover:border-indigo-600 hover:text-blue-600"
              }`}
          >
            <Type className="w-3.5 h-3.5 shrink-0" />
            풀네임
          </button>
          <button
            onClick={onToggleStack}
            className={`text-[11px] font-bold px-2.5 py-1 rounded-md border transition-all cursor-pointer flex items-center gap-1 ${useStack
              ? "bg-background border-blue-400 dark:border-blue-500 text-blue-700 dark:text-blue-300"
              : "bg-background text-muted-foreground border-border hover:border-indigo-600 hover:text-indigo-600"
              }`}
          >
            <Boxes className="w-3.5 h-3.5 shrink-0" />
            세트
          </button>
          <button
            onClick={onToggleSlot}
            className={`text-[11px] font-bold px-2.5 py-1 rounded-md border transition-all cursor-pointer flex items-center gap-1 ${useSlot
              ? "bg-background border-blue-400 dark:border-blue-500 text-blue-700 dark:text-blue-300"
              : "bg-background text-muted-foreground border-border hover:border-indigo-600 hover:text-indigo-600"
              }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
            칸변환
          </button>
          <button
            disabled={activeTab === "timeline"}
            onClick={() => setShowTonicMaterials(v => !v)}
            className={`text-[11px] font-bold px-2.5 py-1 rounded-md border transition-all flex items-center gap-1 ${activeTab !== "timeline" && showTonicMaterials
              ? "bg-background border-purple-400 dark:border-purple-500 text-purple-700 dark:text-purple-300 cursor-pointer"
              : "bg-background text-muted-foreground border-border disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer hover:border-purple-600 hover:text-purple-600"
              }`}
          >
            <FlaskConical className="w-3.5 h-3.5 shrink-0" />
            희석액
          </button>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {!hasResults ? (
          <div className="py-8 text-center text-xs text-muted-foreground bg-muted/30 rounded-xl border border-dashed border-border">
            현재 설정으로는 제작 시 오히려 손해를 보는 상태입니다.
          </div>
        ) : activeTab === "list" ? (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {hasResults && (
                <div className="flex flex-wrap gap-1.5">
                  <span className="text-[11px] font-bold px-2 py-1 rounded-md bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5 border border-indigo-200 dark:border-indigo-800/50">
                    <Clock className="w-3.5 h-3.5" />
                    총 소요 시간: {formatCraftTime(totalTimeSec)}
                    {timeSaved > 0 && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                        (-{formatCraftTime(timeSaved)})
                      </span>
                    )}
                  </span>
                </div>
              )}
              {totalFinalTimeSec > 0 && (
                <span className="text-[11px] font-semibold px-2 py-1 rounded-md bg-background flex items-center gap-1 border border-border/50 text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  완성품 {formatCraftTime(totalFinalTimeSec)}
                </span>
              )}
              {totalIntermediateTimeSec > 0 && (
                <span className="text-[11px] font-semibold px-2 py-1 rounded-md bg-background flex items-center gap-1 border border-border/50 text-muted-foreground">
                  나머지 {formatCraftTime(totalIntermediateTimeSec)}
                </span>
              )}

            </div>
            {TIER_CONFIG.map(({ tier, label, stars, color, bg, border, headerBg }) => {
              const tierCrafts = sortByOrder(craftsOfTier(craftResults, tier));
              if (tierCrafts.length === 0) return null;

              const { l1: l1Base, l2: l2Base, l1Inv, l2Inv } = tierInventoryData[tier];

              // 희석액 기여분 병합 (tier 1-3에만)
              const tonicContrib = (showTonicMaterials && tier >= 1 && tier <= 3)
                ? tonicContribByTier[tier] : { l1Add: {}, l2Add: {} };
              const l1: Record<string, number> = { ...l1Base };
              const l2: Record<string, number> = { ...l2Base };
              for (const [item, extra] of Object.entries(tonicContrib.l1Add)) l1[item] = (l1[item] || 0) + extra;
              for (const [item, extra] of Object.entries(tonicContrib.l2Add)) l2[item] = (l2[item] || 0) + extra;
              const l1TonicExtras = tonicContrib.l1Add;
              const l2TonicExtras = tonicContrib.l2Add;

              const { l1Entries, l2Entries, seafoodEntries, l1SubEntries, l2SubEntries } = summarizeMaterials(l1, l2);

              const tierContainsSelected = selectedRecipeId !== null && tierCrafts.some(([id]) => id === selectedRecipeId);
              const sel = tierContainsSelected ? selectedRecipeData : null;

              const displayL1Entries = sel ? sel.l1Entries : l1Entries;
              const displayL2Entries = sel ? sel.l2Entries : l2Entries;
              const displaySeafoodEntries = sel ? sel.seafoodEntries : seafoodEntries;
              const displayL1SubEntries = sel ? sel.l1SubEntries : l1SubEntries;
              const displayL2SubEntries = sel ? sel.l2SubEntries : l2SubEntries;

              const hasIntermediates = displayL1Entries.length > 0 || displayL2Entries.length > 0;
              const hasSeafood = displaySeafoodEntries.length > 0;
              const hasSubs = displayL1SubEntries.length > 0 || displayL2SubEntries.length > 0;
              // 0성: 편입 ON이면 하위 섹션 숨김 (해당 내용이 1-3성에 표시됨)
              const hideSubSections = tier === 0 && showTonicMaterials && tonicCount > 0;

              const isOpen = openTiers[tier] ?? true;
              return (
                <div
                  key={tier}
                  ref={el => { tierCardRefs.current[tier] = el; }}
                  className={`rounded-xl border ${border} overflow-hidden`}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => toggleTier(tier)}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleTier(tier); } }}
                    className={`w-full px-4 py-2.5 ${headerBg} flex items-center justify-between cursor-pointer hover:brightness-95 transition-all`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className={`text-xs font-black ${color}`}>{stars}</span>
                      <span className={`text-xs font-bold ${color}`}>{label}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                      <div className="flex items-center gap-1 bg-background/50 px-2 py-0.5 rounded border border-border/50">
                        <Clock className="w-3 h-3" />
                        완성품 {formatCraftTime(tierFinalTimes[tier])}
                      </div>
                      {tierIntermediateTimes[tier] > 0 && (
                        <div className="flex items-center gap-1 bg-background/50 px-2 py-0.5 rounded border border-border/50">
                          나머지 {formatCraftTime(tierIntermediateTimes[tier])}
                        </div>
                      )}
                      <button
                        data-save-exclude="true"
                        onClick={(e) => { e.stopPropagation(); handleCopyTierImage(tier); }}
                        className="p-1 -my-0.5 rounded hover:bg-background/70 text-muted-foreground"
                        title="이 성급 결과를 이미지로 복사"
                        aria-label="이미지로 복사"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 ${isOpen ? "" : "-rotate-90"}`} />
                    </div>
                  </div>

                  {isOpen && <div className="divide-y divide-border/60">
                    <div className="p-3 space-y-3">
                      <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                        완성품
                      </p>
                      <div className="flex flex-col gap-2">
                        {tierCrafts.map(([id, qty]) => {
                          const recipe = RECIPES.find(r => r.id === id);
                          const gross = qty * (recipe?.baseValue ?? 0);
                          const finalTimeSec = Math.floor(getItemTimeSec(recipe?.name || "", qty, true, tier) * (1 - timeReductionRate));
                          const recipeIngredients = recipe ? (ITEM_DIRECT_RECIPE[recipe.name] as Component[] | undefined) : undefined;

                          return (
                            <div key={id} onClick={() => setSelectedRecipeId(prev => prev === id ? null : id)} className={`relative group flex items-center justify-between p-3 rounded-xl border ${selectedRecipeId === id ? 'border-indigo-500/60 shadow-sm shadow-indigo-500/20' : border} ${bg} gap-3 cursor-pointer select-none transition-all`}>
                              {recipeIngredients && recipeIngredients.length > 0 && (
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-zinc-800 dark:bg-zinc-100 border border-zinc-700 dark:border-zinc-300 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-50 flex flex-col gap-2 w-max scale-95 group-hover:scale-100 origin-bottom">
                                  <div className="flex flex-col gap-1">
                                    {recipeIngredients.map((ing, i) => (
                                      <div key={i} className="flex items-center gap-1.5 text-[11px] text-zinc-200 dark:text-zinc-700">
                                        {ing.type === "item" ? (
                                          <img src={cdn(`/img/fisher/intermediate/${ITEM_METADATA[ing.name]?.id}.png`)} alt={ing.name} className="w-4 h-4 [image-rendering:pixelated]" />
                                        ) : ing.type === "sub" ? (
                                          <img src={cdn(`/img/fisher/sub/${SUB_MATERIAL_SLUG[ing.name as SubMaterial]}.png`)} alt={ing.name} className="w-4 h-4 [image-rendering:pixelated]" />
                                        ) : null}
                                        <span>{ing.name.slice(0, 2)}</span>
                                        <span className="font-bold ml-auto pl-2">{fmtQty(ing.amount * qty, useStack)}</span>
                                      </div>
                                    ))}
                                  </div>
                                  <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-zinc-800 dark:border-t-zinc-100" />
                                </div>
                              )}
                              <div className="flex items-center gap-2.5 min-w-0">
                                <img src={cdn(`/img/fisher/t/${id}.png`)} alt={recipe?.name} className="w-8 h-8 object-contain [image-rendering:pixelated] shrink-0" />
                                <div className="flex flex-col min-w-0">
                                  <div className="flex items-baseline gap-1.5 min-w-0">
                                    <span className="text-sm font-bold text-foreground truncate">{recipe?.name}</span>
                                    <span className="font-black text-xs px-1.5 py-0.5 bg-foreground/10 rounded text-foreground whitespace-nowrap">{fmtQty(qty, useStack, useSlot, tier === 0 ? 33 : 50)}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className="text-[10px] font-medium text-muted-foreground whitespace-nowrap">
                                      단가 {recipe?.baseValue.toLocaleString()} G
                                    </span>
                                    <span className="w-px h-2.5 bg-border"></span>
                                    <span className="text-[10px] font-medium text-muted-foreground flex items-center gap-0.5 whitespace-nowrap">
                                      <Clock className="w-3 h-3" />
                                      {formatCraftTime(finalTimeSec)}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex flex-col items-end shrink-0 pl-3 border-l border-black/10 dark:border-white/10">
                                <span className={`font-bold font-mono text-sm leading-tight ${color}`}>
                                  {gross.toLocaleString()} <CoinIcon size={10} className="inline-block mb-0.5" />
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {hasIntermediates && !hideSubSections && (
                      <div className="p-3 space-y-2">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5 flex-wrap">
                          제작할 중간 재료
                          {tierContainsSelected && (
                            <button onClick={() => setSelectedRecipeId(null)} className="normal-case font-semibold text-[10px] text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-300 dark:border-indigo-700/50 rounded px-1.5 py-0.5 hover:opacity-70 cursor-pointer transition-opacity">
                              {RECIPES.find(r => r.id === selectedRecipeId)?.name} · 해제
                            </button>
                          )}
                        </p>
                        {displayL1Entries.length > 0 && (
                          <div className="space-y-1">
                            <p className="text-[11px] text-muted-foreground pl-0.5">▸ 1단계</p>
                            <div className="flex flex-wrap gap-1.5">
                              {displayL1Entries.map(([item, qty]) => (
                                <ItemBadge key={item} item={item} qty={qty} variant="l1" useStack={useStack} fullName={fullName} timeSec={Math.floor(getItemTimeSec(item, qty, false, tier) * (1 - timeReductionRate))} fromInventory={tierContainsSelected ? 0 : (l1Inv[item] || 0)} tonicExtra={tierContainsSelected ? 0 : (l1TonicExtras[item] || 0)} />
                              ))}
                            </div>
                          </div>
                        )}
                        {displayL2Entries.length > 0 && (
                          <div className="space-y-1">
                            <p className="text-[11px] text-muted-foreground pl-0.5">▸ 2단계</p>
                            <div className="flex flex-wrap gap-1.5">
                              {displayL2Entries.map(([item, qty]) => (
                                <ItemBadge key={item} item={item} qty={qty} variant="l2" useStack={useStack} useSlot={useSlot} fullName={fullName} timeSec={Math.floor(getItemTimeSec(item, qty, false, tier) * (1 - timeReductionRate))} fromInventory={tierContainsSelected ? 0 : (l2Inv[item] || 0)} tonicExtra={tierContainsSelected ? 0 : (l2TonicExtras[item] || 0)} />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {hasSeafood && !hideSubSections && (
                      <div className="p-3 space-y-2">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">필요 어패류 </p>
                        <div className="flex flex-wrap gap-1.5">
                          {displaySeafoodEntries.map(([key, qty]) => {
                            const star = key.slice(-1);
                            const name = key.slice(0, -1) as SeafoodType;
                            return (
                              <div key={key} className="text-xs px-2.5 py-1.5 rounded-md bg-muted/50 border border-border text-foreground flex items-center gap-1.5">
                                <img src={cdn(`/img/fisher/seafood/${star}star_${SEAFOOD_SLUG[name]}.png`)} alt={key} className="w-4 h-4 [image-rendering:pixelated]" />
                                <span>{name}</span>
                                <span className="font-black text-[10px] px-1.5 py-0.5 bg-foreground/10 rounded text-foreground ml-1">{fmtQty(qty, useStack)}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {hasSubs && !hideSubSections && (
                      <div className="p-3 space-y-2">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">필요 부재료</p>
                        {displayL1SubEntries.length > 0 && (
                          <div className="space-y-1">
                            <p className="text-[11px] text-muted-foreground pl-0.5">▸ 1단계</p>
                            <div className="flex flex-wrap gap-1.5">
                              {displayL1SubEntries.map(([sub, qty]: [string, number]) => (
                                <div key={sub} className="text-xs px-2.5 py-1.5 rounded-md bg-muted/50 border border-border text-foreground flex items-center gap-1.5">
                                  <img src={cdn(`/img/fisher/sub/${SUB_MATERIAL_SLUG[sub as SubMaterial]}.png`)} alt={sub} className="w-4 h-4 [image-rendering:pixelated]" />
                                  <span>{sub}</span>
                                  <span className="font-black text-[10px] px-1.5 py-0.5 bg-foreground/10 rounded text-foreground ml-1">{fmtQty(qty, useStack)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        {displayL1SubEntries.length > 0 && displayL2SubEntries.length > 0 && (
                          <div className="border-t border-border/60" />
                        )}
                        {displayL2SubEntries.length > 0 && (
                          <div className="space-y-1">
                            <p className="text-[11px] text-muted-foreground pl-0.5">▸ 2단계</p>
                            <div className="flex flex-wrap gap-1.5">
                              {displayL2SubEntries.map(([sub, qty]: [string, number]) => (
                                <div key={sub} className="text-xs px-2.5 py-1.5 rounded-md bg-muted/50 border border-border text-foreground flex items-center gap-1.5">
                                  <img src={cdn(`/img/fisher/sub/${SUB_MATERIAL_SLUG[sub as SubMaterial]}.png`)} alt={sub} className="w-4 h-4 [image-rendering:pixelated]" />
                                  <span>{sub}</span>
                                  <span className="font-black text-[10px] px-1.5 py-0.5 bg-foreground/10 rounded text-foreground ml-1">{fmtQty(qty, useStack)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>}
                </div>
              );
            })}
          </div>
        ) : timelineData ? (
          <div className="p-1 space-y-8 relative before:absolute before:top-4 before:bottom-4 before:left-[11px] before:w-[2px] before:bg-indigo-500/20 dark:before:bg-indigo-500/30">
            {/* Step 1: 원재료 준비 */}
            <div className="relative pl-8">
              <span className="absolute left-0 top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-500 text-xs font-black text-indigo-600 dark:text-indigo-400">
                1
              </span>
              <div className="space-y-2.5">
                <div>
                  <h4 className="text-sm font-bold text-foreground">1단계: 어패류, 부재료 준비하기</h4>
                  <p className="text-[11px] text-muted-foreground">가공에 필요한 재료들을 준비합니다.</p>
                </div>
                <div className="space-y-3">
                  {timelineData.seafoodByTier.length > 0 && (
                    <div className="space-y-2">
                      {timelineData.seafoodByTier.map(({ star, items }) => {
                        const conf = TIER_CONFIG.find(t => t.tier === star);
                        return (
                          <div key={star} className="space-y-1">
                            <span className={`text-[10px] font-bold ${conf?.color}`}>{conf?.stars} {star}성 어패류</span>
                            <div className="flex flex-wrap gap-1.5">
                              {items.map(([key, qty]) => {
                                const sfStar = key.slice(-1);
                                const name = key.slice(0, -1) as SeafoodType;
                                return (
                                  <div key={key} className="text-xs px-2.5 py-1 rounded-md bg-muted/40 border border-border/60 text-foreground flex items-center gap-1.5">
                                    <img src={cdn(`/img/fisher/seafood/${sfStar}star_${SEAFOOD_SLUG[name]}.png`)} alt={key} className="w-4 h-4 [image-rendering:pixelated]" />
                                    <span>{name}</span>
                                    <span className="font-bold text-[10px] px-1.5 py-0.5 bg-foreground/10 rounded text-foreground">{fmtQty(qty, useStack)}</span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {timelineData.subsByTier.length > 0 && (
                    <div className="space-y-2">
                      {timelineData.subsByTier.map(({ tier, items }) => {
                        const conf = TIER_CONFIG.find(t => t.tier === tier);
                        return (
                          <div key={tier} className="space-y-1">
                            <span className={`text-[10px] font-bold ${conf?.color}`}>{conf?.stars} {tier}성 부재료</span>
                            <div className="flex flex-wrap gap-1.5">
                              {items.map(([sub, qty]) => (
                                <div key={sub} className="text-xs px-2.5 py-1 rounded-md bg-muted/40 border border-border/60 text-foreground flex items-center gap-1.5">
                                  <img src={cdn(`/img/fisher/sub/${SUB_MATERIAL_SLUG[sub as SubMaterial]}.png`)} alt={sub} className="w-4 h-4 [image-rendering:pixelated]" />
                                  <span>{sub}</span>
                                  <span className="font-bold text-[10px] px-1.5 py-0.5 bg-foreground/10 rounded text-foreground">{fmtQty(qty, useStack)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Step 2: T1 중간재료 제작 */}
            {timelineData.l1ByTier.length > 0 && <div className="relative pl-8">
              <span className="absolute left-0 top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-500 text-xs font-black text-indigo-600 dark:text-indigo-400">
                2
              </span>
              <div className="space-y-2">
                <div className="flex flex-wrap items-baseline gap-2">
                  <h4 className="text-sm font-bold text-foreground">2단계: 정수·에센스·엘릭서 가공</h4>
                  {timelineData.l1Time > 0 && (
                    <span className="text-[10px] font-semibold text-muted-foreground bg-muted px-1.5 py-0.5 rounded border border-border/50 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {formatCraftTime(timelineData.l1Time)}
                    </span>
                  )}
                </div>
                {timelineData.l1ByTier.length > 0 && (
                  <div className="space-y-2">
                    {timelineData.l1ByTier.map(({ tier, items }) => {
                      const conf = TIER_CONFIG.find(t => t.tier === tier);
                      return (
                        <div key={tier} className="space-y-1">
                          <span className={`text-[10px] font-bold ${conf?.color}`}>{conf?.stars} {tier}성</span>
                          <div className="flex flex-wrap gap-1.5">
                            {items.map(([item, qty]) => {
                              const meta = ITEM_METADATA[item];
                              return (
                                <div key={item} className="text-xs px-2.5 py-1.5 rounded-md bg-violet-50/50 dark:bg-violet-900/10 border border-violet-200 dark:border-violet-800/50 text-violet-700 dark:text-violet-300 flex items-center gap-1.5">
                                  {meta?.id && <img src={cdn(`/img/fisher/intermediate/${meta.id}.png`)} alt={item} className="w-4.5 h-4.5 [image-rendering:pixelated] shrink-0" />}
                                  <span>{fullName ? item : item.slice(0, 2)}</span>
                                  <span className="font-bold">{fmtQty(qty, useStack)}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>}

            {/* Step 3: T2 중간재료 제작 */}
            {timelineData.l2ByTier.length > 0 && <div className="relative pl-8">
              <span className="absolute left-0 top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-500 text-xs font-black text-indigo-600 dark:text-indigo-400">
                3
              </span>
              <div className="space-y-2">
                <div className="flex flex-wrap items-baseline gap-2">
                  <h4 className="text-sm font-bold text-foreground">핵·결정·영약 가공</h4>
                  {timelineData.l2Time > 0 && (
                    <span className="text-[10px] font-semibold text-muted-foreground bg-muted px-1.5 py-0.5 rounded border border-border/50 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {formatCraftTime(timelineData.l2Time)}
                    </span>
                  )}
                </div>
                {timelineData.l2ByTier.length > 0 && (
                  <div className="space-y-2">
                    {timelineData.l2ByTier.map(({ tier, items }) => {
                      const conf = TIER_CONFIG.find(t => t.tier === tier);
                      return (
                        <div key={tier} className="space-y-1">
                          <span className={`text-[10px] font-bold ${conf?.color}`}>{conf?.stars} {tier}성</span>
                          <div className="flex flex-wrap gap-1.5">
                            {items.map(([item, qty]) => {
                              const meta = ITEM_METADATA[item];
                              return (
                                <div key={item} className="text-xs px-2.5 py-1.5 rounded-md bg-fuchsia-50/50 dark:bg-fuchsia-900/10 border border-fuchsia-200 dark:border-fuchsia-800/50 text-fuchsia-700 dark:text-fuchsia-300 flex items-center gap-1.5">
                                  {meta?.id && <img src={cdn(`/img/fisher/intermediate/${meta.id}.png`)} alt={item} className="w-4.5 h-4.5 [image-rendering:pixelated] shrink-0" />}
                                  <span>{fullName ? item : item.slice(0, 2)}</span>
                                  <span className="font-bold">{fmtQty(qty, useStack, useSlot, getSlotSize(item))}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>}

            {/* Step 4: 최종 조립 */}
            <div className="relative pl-8">
              <span className="absolute left-0 top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-500 text-xs font-black text-indigo-600 dark:text-indigo-400">
                4
              </span>
              <div className="space-y-2">
                <div className="flex flex-wrap items-baseline gap-2">
                  <h4 className="text-sm font-bold text-foreground">4단계: 최종 가공품</h4>
                  {timelineData.finalTime > 0 && (
                    <span className="text-[10px] font-semibold text-muted-foreground bg-muted px-1.5 py-0.5 rounded border border-border/50 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {formatCraftTime(timelineData.finalTime)}
                    </span>
                  )}
                </div>
                <div className="space-y-3">
                  {timelineData.finalsByTier.map(({ tier, items }) => {
                    const conf = TIER_CONFIG.find(t => t.tier === tier);
                    return (
                      <div key={tier} className="space-y-1.5">
                        <span className={`text-[10px] font-bold ${conf?.color}`}>{conf?.stars} {conf?.label}</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {items.map(([id, qty]) => {
                            const recipe = RECIPES.find(r => r.id === id);
                            return (
                              <div key={id} className="text-xs p-2.5 rounded-lg border border-border bg-card flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                  <img src={cdn(`/img/fisher/t/${id}.png`)} alt={recipe?.name} className="w-6 h-6 object-contain [image-rendering:pixelated]" />
                                  <span className="font-bold text-foreground">{recipe?.name}</span>
                                </div>
                                <span className="font-black text-[10px] px-1.5 py-0.5 bg-foreground/10 rounded text-foreground">{fmtQty(qty, useStack, useSlot, recipe?.tier === 0 ? 33 : 50)}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* 👈 남는 잉여 재고 리스트 UI */}
        {hasAnyLeftovers && (
          <div className="space-y-4 pt-4 border-t border-border">
            <div className="flex justify-between items-end">
              <h4 className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                <Save className="w-3.5 h-3.5 text-blue-600" />
                남는 잉여 재료
              </h4>
              {onSaveLeftovers && hasAnyLeftovers && (
                <button
                  type="button"
                  onClick={onSaveLeftovers}
                  className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-600 transition-colors cursor-pointer"
                >
                  <Save className="w-3 h-3" />
                  남은 재료 저장하기
                </button>
              )}
            </div>

            <div className="flex flex-col gap-3">
              {/* 남는 어패류 */}
              {allLeftovers.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-bold text-muted-foreground pl-0.5">어패류</p>
                  <div className="flex flex-wrap gap-2">
                    {allLeftovers.map(([k, v]) => (
                      <div key={k} className="text-[11px] px-2.5 py-1.5 rounded-md bg-blue-50/50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800/50 text-foreground flex items-center gap-1.5">
                        <img
                          src={cdn(`/img/fisher/seafood/${k.slice(-1)}star_${SEAFOOD_SLUG[k.slice(0, -1) as SeafoodType]}.png`)}
                          alt={k}
                          className="w-5 h-5 [image-rendering:pixelated] shrink-0"
                        />
                        <span>{k.replace(/(\d)$/, ' ($1성)')}</span>
                        <span className="font-bold text-blue-600 dark:text-indigo-400">{fmtQty(v, useStack)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 남는 중간 재료 */}
              {allLeftoverIntermediates.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-bold text-muted-foreground pl-0.5">중간 재료</p>
                  <div className="flex flex-wrap gap-2">
                    {allLeftoverIntermediates.map(([k, v]) => {
                      const meta = ITEM_METADATA[k];
                      return (
                        <div key={k} className="text-[11px] px-2.5 py-1.5 rounded-md bg-violet-50/50 dark:bg-violet-900/10 border border-violet-200 dark:border-violet-800/50 text-foreground flex items-center gap-1.5">
                          {meta?.id && (
                            <img
                              src={cdn(`/img/fisher/intermediate/${meta.id}.png`)}
                              alt={k}
                              className="w-5 h-5 [image-rendering:pixelated] shrink-0"
                            />
                          )}
                          <span>{k}</span>
                          <span className="font-bold text-violet-600 dark:text-violet-400">{fmtQty(v, useStack)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
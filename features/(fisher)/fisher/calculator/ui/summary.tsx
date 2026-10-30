"use client"


import { cdn } from '@/lib/utils/cdn'
import { Coins, Save, ArrowRightLeft, Maximize2, Clock, ChevronDown, FlaskConical, Type, Boxes, LayoutGrid, Copy } from "lucide-react"
import { useState, useEffect, useMemo, useRef } from "react"
import { toBlob } from "html-to-image"
import { toast } from "sonner"
import {
  RECIPES, ITEM_METADATA, RECIPE_STEPS, SUB_MATERIAL_SLUG,
  SEAFOOD_SLUG, ITEM_DIRECT_RECIPE, type SubMaterial, type Component, type SeafoodType
} from "@/lib/data/fisher"
import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info"
import type { CalculationResult } from "../hooks/use-seafood-calculator"
import { CoinIcon } from "@/shared/components/coin-icon"
import { STORAGE_KEYS } from "@/lib/config/storage-keys"

type SummaryProps = {
  result: CalculationResult;
  useStack: boolean;
  onToggleStack: () => void;
  useSlot: boolean;
  onToggleSlot: () => void;
  intermediateInventory?: Record<string, number>;
  onSaveLeftovers?: () => void;
};

const ITEM_ORDER: Record<string, number> = {
  "t3_1star_powder": 0, "t3_1star_coin": 1, "t3_1star_feather": 2,
  "물결 수호의 핵": 0, "파동 오염의 핵": 1, "질서 파괴의 핵": 2, "활력 붕괴의 핵": 3, "침식 방어의 핵": 4,
  "수호의 정수": 0, "파동의 정수": 1, "혼란의 정수": 2, "생명의 정수": 3, "부식의 정수": 4,
  "t3_2star_core": 0, "t3_2star_fluid": 1, "t3_2star_wing": 2,
  "활기 보존의 결정": 10, "파도 침식의 결정": 11, "방어 오염의 결정": 12, "격류 재생의 결정": 13, "맹독 혼란의 결정": 14,
  "수호 에센스": 0, "파동 에센스": 1, "혼란 에센스": 2, "생명 에센스": 3, "부식 에센스": 4,
  "t3_3star_shard": 0, "t3_3star_hand": 1, "t3_3star_spine": 2,
  "불멸 재생의 영약": 20, "파동 장벽의 영약": 21, "타락 침식의 영약": 22, "생명 광란의 영약": 23, "맹독 파동의 영약": 24,
  "수호의 엘릭서": 0, "파동의 엘릭서": 1, "혼란의 엘릭서": 2, "생명의 엘릭서": 3, "부식의 엘릭서": 4,
};

const sortByOrder = <T extends [string, unknown]>(entries: T[]) =>
  [...entries].sort(([a], [b]) => (ITEM_ORDER[a] ?? 99) - (ITEM_ORDER[b] ?? 99));

const SUB_MATERIAL_ORDER: Record<string, number> = {
  "해초": -2, "켈프 더미": -2, "불우렁쉥이": -2, "유리병": -2, "발광열매": -2,
  "점토": 0, "깐새우": 0, "참나무잎": 0, "청금석블록": 0, "네더랙": 0, "죽은관산호블록": 0,
  "모래": 10, "도미회": 10, "가문비나무잎": 10, "레드스톤블록": 10, "마그마블록": 10, "죽은사방산호블록": 10,
  "흙": 20, "청어회": 20, "자작나무잎": 20, "철주괴": 20, "영혼흙": 20, "죽은거품산호블록": 20,
  "자갈": 30, "금붕어회": 30, "벚나무잎": 30, "금주괴": 30, "진홍빛자루": 30, "죽은불산호블록": 30,
  "화강암": 40, "농어회": 40, "짙은참나무잎": 40, "다이아몬드": 40, "뒤틀린자루": 40, "죽은뇌산호블록": 40,
};

const sortBySub = <T extends [string, unknown]>(entries: T[]) =>
  [...entries].sort(([a], [b]) => (SUB_MATERIAL_ORDER[a] ?? 99) - (SUB_MATERIAL_ORDER[b] ?? 99));

const TIER_CONFIG = [
  { tier: 0, label: "0성 (희석액)", stars: "◆", color: "text-purple-500", bg: "bg-purple-50/50 dark:bg-purple-900/10", border: "border-purple-200 dark:border-purple-800/50", headerBg: "bg-purple-50/30 dark:bg-purple-900/10" },
  { tier: 1, label: "1성", stars: "★", color: "text-slate-400", bg: "bg-muted/30", border: "border-border", headerBg: "bg-muted/20" },
  { tier: 2, label: "2성", stars: "★★", color: "text-indigo-600", bg: "bg-blue-50/50 dark:bg-blue-900/10", border: "border-blue-200 dark:border-blue-800/50", headerBg: "bg-blue-50/30 dark:bg-blue-900/10" },
  { tier: 3, label: "3성", stars: "★★★", color: "text-amber-500", bg: "bg-amber-50/50 dark:bg-amber-900/10", border: "border-amber-200 dark:border-amber-800/50", headerBg: "bg-amber-50/30 dark:bg-amber-900/10" },
] as const;

function formatTime(seconds: number) {
  if (seconds === 0) return "0초";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const parts = [];
  if (h > 0) parts.push(`${h}시간`);
  if (m > 0) parts.push(`${m}분`);
  if (s > 0) parts.push(`${s}초`);
  return parts.join(" ");
}

function getItemTimeSec(name: string, qty: number, isFinal: boolean, tier: number): number {
  if (isFinal) {
    if (tier === 1 || tier === 2) return qty * 30;
    if (tier === 0 || tier === 3) return qty * 60;
  } else {
    if (name.endsWith("정수")) return Math.ceil(qty / 2) * 5;
    if (name.endsWith("핵")) return qty * 10;
    if (name.endsWith("에센스")) return Math.ceil(qty / 2) * 5;
    if (name.endsWith("결정")) return qty * 10;
    if (name.endsWith("엘릭서")) return qty * 10;
    if (name.endsWith("영약")) return qty * 20;
  }
  return 0;
}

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

function isT2(name: string) {
  const ings = ITEM_DIRECT_RECIPE[name];
  return !!ings && ings.every(ing => ing.type !== "seafood");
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
              <span>제작 {formatTime(timeSec)}</span>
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
  const [fullName, setFullName] = useState(false);
  const [openTiers, setOpenTiers] = useState<Record<number, boolean>>({ 0: true, 1: true, 2: true, 3: true });
  const [showTonicMaterials, setShowTonicMaterials] = useState(false);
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

  const [fisherConfig, setFisherConfig] = useState<Record<string, number>>({});
  useEffect(() => {
    try {
      setFisherConfig(JSON.parse(localStorage.getItem(STORAGE_KEYS.FISHER_EXPERT_CONFIG) || "{}"));
      const savedFullName = localStorage.getItem(STORAGE_KEYS.FISHER_SUMMARY_FULLNAME);
      if (savedFullName !== null) setFullName(savedFullName === "true");
      const savedTonic = localStorage.getItem(STORAGE_KEYS.FISHER_SUMMARY_SHOW_TONIC);
      if (savedTonic !== null) setShowTonicMaterials(savedTonic === "true");
    } catch { /* ignore */ }
  }, []);

  const timeReductionLv: number = fisherConfig.timeReduction ?? 0;
  const timeReductionRate = timeReductionLv > 0
    ? FISHER_SKILL_DATA.TIME_REDUCTION[timeReductionLv - 1].effect / 100 : 0;


  const timeCalc = useMemo(() => {
    let totalTimeSec = 0;
    let timeSaved = 0;
    const tierTimes: Record<number, number> = {};
    const tierFinalTimes: Record<number, number> = {};
    const tierIntermediateTimes: Record<number, number> = {};

    if (hasResults) {
      const remainingInvForTime = { ...intermediateInventory };
      const sortedTimeKeys = Object.keys(remainingInvForTime).sort((a, b) => {
        const aIsT2 = isT2(a) ? 0 : 1;
        const bIsT2 = isT2(b) ? 0 : 1;
        if (aIsT2 !== bIsT2) return aIsT2 - bIsT2;
        return (ITEM_METADATA[b]?.tier ?? 0) - (ITEM_METADATA[a]?.tier ?? 0);
      });
      for (const { tier } of TIER_CONFIG) {
        const tierCrafts = sortByOrder(Object.entries(craftResults).filter(([id]) => RECIPES.find(r => r.id === id)?.tier === tier) as [string, number][]);
        let finalTime = 0;
        let intermediateTime = 0;

        const l1: Record<string, number> = {};
        const l2: Record<string, number> = {};

        for (const [id, qty] of tierCrafts) {
          const recipe = RECIPES.find(r => r.id === id);
          if (recipe) {
            finalTime += getItemTimeSec(recipe.name, qty, true, tier);
          }
          const steps = RECIPE_STEPS[id];
          if (!steps) continue;
          for (const [item, count] of Object.entries(steps.level1)) l1[item] = (l1[item] || 0) + count * qty;
          for (const [item, count] of Object.entries(steps.level2)) l2[item] = (l2[item] || 0) + count * qty;
        }

        for (const item of sortedTimeKeys) {
          const have = remainingInvForTime[item];
          if (have <= 0) continue;
          if (l1[item] !== undefined) {
            const d = Math.min(have, l1[item]);
            l1[item] = Math.max(0, l1[item] - d);
            remainingInvForTime[item] -= d;
          }
          const haveNow = remainingInvForTime[item];
          if (haveNow > 0 && l2[item] !== undefined) {
            const deducted = Math.min(haveNow, l2[item]);
            l2[item] = Math.max(0, l2[item] - deducted);
            remainingInvForTime[item] -= deducted;
            for (const ing of (ITEM_DIRECT_RECIPE[item] || []) as Component[]) {
              if (ing.type === "item" && l1[ing.name] !== undefined)
                l1[ing.name] = Math.max(0, l1[ing.name] - deducted * ing.amount);
            }
          }
        }

        for (const [item, qty] of Object.entries(l1)) intermediateTime += getItemTimeSec(item, qty, false, tier);
        for (const [item, qty] of Object.entries(l2)) intermediateTime += getItemTimeSec(item, qty, false, tier);

        tierFinalTimes[tier] = finalTime;
        tierIntermediateTimes[tier] = intermediateTime;
        tierTimes[tier] = finalTime + intermediateTime;
        totalTimeSec += finalTime + intermediateTime;
      }

      const originalTimeSec = totalTimeSec;
      if (timeReductionRate > 0) {
        for (const tier of Object.keys(tierTimes)) {
          const t = Number(tier);
          tierFinalTimes[t] = Math.floor(tierFinalTimes[t] * (1 - timeReductionRate));
          tierIntermediateTimes[t] = Math.floor(tierIntermediateTimes[t] * (1 - timeReductionRate));
          tierTimes[t] = tierFinalTimes[t] + tierIntermediateTimes[t];
        }
        totalTimeSec = Math.floor(totalTimeSec * (1 - timeReductionRate));
      }
      timeSaved = originalTimeSec - totalTimeSec;
    }

    return {
      totalTimeSec,
      timeSaved,
      tierTimes,
      tierFinalTimes,
      tierIntermediateTimes,
      totalFinalTimeSec: Object.values(tierFinalTimes).reduce((a, b) => a + b, 0),
      totalIntermediateTimeSec: Object.values(tierIntermediateTimes).reduce((a, b) => a + b, 0),
    };
  }, [craftResults, intermediateInventory, timeReductionRate, hasResults]);

  const { totalTimeSec, timeSaved, tierFinalTimes, tierIntermediateTimes, totalFinalTimeSec, totalIntermediateTimeSec } = timeCalc;

  // 👈 잉여 재고 리스트 정리
  const allLeftovers = Object.entries(leftovers).filter(([, v]) => v > 0);
  const allLeftoverIntermediates = Object.entries(leftoverIntermediates).filter(([, v]) => v > 0);
  const hasAnyLeftovers = allLeftovers.length > 0 || allLeftoverIntermediates.length > 0;

  // 0성->1성->2성->3성 순으로 보유 중간재료를 순차 차감
  const tierInventoryData = useMemo(() => {
    const remainingInvForRender = { ...intermediateInventory };
    const sortedInvKeys = Object.keys(remainingInvForRender).sort((a, b) => {
      const aIsT2 = isT2(a) ? 0 : 1;
      const bIsT2 = isT2(b) ? 0 : 1;
      if (aIsT2 !== bIsT2) return aIsT2 - bIsT2;
      return (ITEM_METADATA[b]?.tier ?? 0) - (ITEM_METADATA[a]?.tier ?? 0);
    });
    const result: Record<number, {
      l1: Record<string, number>;
      l2: Record<string, number>;
      l1Inv: Record<string, number>;
      l2Inv: Record<string, number>;
    }> = {};
    for (const { tier } of TIER_CONFIG) {
      const tierCraftsForInv = sortByOrder(
        Object.entries(craftResults).filter(([id]) => RECIPES.find(r => r.id === id)?.tier === tier) as [string, number][]
      );
      const l1: Record<string, number> = {};
      const l2: Record<string, number> = {};
      for (const [id, qty] of tierCraftsForInv) {
        const steps = RECIPE_STEPS[id];
        if (!steps) continue;
        for (const [item, count] of Object.entries(steps.level1)) l1[item] = (l1[item] || 0) + count * qty;
        for (const [item, count] of Object.entries(steps.level2)) l2[item] = (l2[item] || 0) + count * qty;
      }
      const l1Inv: Record<string, number> = {};
      const l2Inv: Record<string, number> = {};
      for (const item of sortedInvKeys) {
        const have = remainingInvForRender[item];
        if (have <= 0) continue;
        if (l1[item] !== undefined) {
          const d = Math.min(have, l1[item]);
          l1[item] = Math.max(0, l1[item] - d);
          if (d > 0) { l1Inv[item] = (l1Inv[item] || 0) + d; remainingInvForRender[item] -= d; }
        }
        const haveNow = remainingInvForRender[item];
        if (haveNow > 0 && l2[item] !== undefined) {
          const deducted = Math.min(haveNow, l2[item]);
          l2[item] = Math.max(0, l2[item] - deducted);
          if (deducted > 0) {
            l2Inv[item] = (l2Inv[item] || 0) + deducted;
            remainingInvForRender[item] -= deducted;
            for (const ing of (ITEM_DIRECT_RECIPE[item] || []) as Component[]) {
              if (ing.type === "item" && l1[ing.name] !== undefined)
                l1[ing.name] = Math.max(0, l1[ing.name] - deducted * ing.amount);
            }
          }
        }
      }
      result[tier] = { l1, l2, l1Inv, l2Inv };
    }
    return result;
  }, [craftResults, intermediateInventory]);

  useEffect(() => {
    if (selectedRecipeId && !craftResults[selectedRecipeId]) {
      setSelectedRecipeId(null);
    }
  }, [craftResults, selectedRecipeId]);

  const selectedRecipeData = useMemo(() => {
    if (!selectedRecipeId) return null;
    const selQty = craftResults[selectedRecipeId] || 0;
    const steps = RECIPE_STEPS[selectedRecipeId];
    const selL1: Record<string, number> = {};
    const selL2: Record<string, number> = {};
    if (steps) {
      for (const [item, count] of Object.entries(steps.level1)) selL1[item] = count * selQty;
      for (const [item, count] of Object.entries(steps.level2)) selL2[item] = count * selQty;
    }
    const selInv = { ...intermediateInventory };
    const selSortedKeys = Object.keys(selInv).sort((a, b) => {
      const aIsT2 = isT2(a) ? 0 : 1;
      const bIsT2 = isT2(b) ? 0 : 1;
      if (aIsT2 !== bIsT2) return aIsT2 - bIsT2;
      return (ITEM_METADATA[b]?.tier ?? 0) - (ITEM_METADATA[a]?.tier ?? 0);
    });
    for (const item of selSortedKeys) {
      const have = selInv[item];
      if (have <= 0) continue;
      if (selL1[item] !== undefined) {
        const d = Math.min(have, selL1[item]);
        selL1[item] = Math.max(0, selL1[item] - d);
        selInv[item] -= d;
      }
      const haveNow = selInv[item];
      if (haveNow > 0 && selL2[item] !== undefined) {
        const deducted = Math.min(haveNow, selL2[item]);
        selL2[item] = Math.max(0, selL2[item] - deducted);
        selInv[item] -= deducted;
        for (const ing of (ITEM_DIRECT_RECIPE[item] || []) as Component[]) {
          if (ing.type === "item" && selL1[ing.name] !== undefined)
            selL1[ing.name] = Math.max(0, selL1[ing.name] - deducted * ing.amount);
        }
      }
    }
    const l1Entries = sortByOrder(
      Object.entries(selL1)
        .map(([item, qty]) => {
          const itemTier = ITEM_METADATA[item]?.tier;
          const isPairCraft = itemTier === 1 || itemTier === 2;
          return [item, isPairCraft ? Math.ceil(qty / 2) * 2 : qty];
        })
        .filter(([, qty]) => (qty as number) > 0) as [string, number][]
    );
    const l2Entries = sortByOrder(
      (Object.entries(selL2) as [string, number][]).filter(([, qty]) => qty > 0)
    );
    const seafoodMap: Record<string, number> = {};
    const l1Subs: Record<string, number> = {};
    const l2Subs: Record<string, number> = {};
    for (const [itemName, qty] of Object.entries(selL1)) {
      const itemTier = ITEM_METADATA[itemName]?.tier;
      const isPairCraft = itemTier === 1 || itemTier === 2;
      const craftRuns = isPairCraft ? Math.ceil(qty / 2) : qty;
      for (const ing of (ITEM_DIRECT_RECIPE[itemName] || []) as Component[]) {
        if (ing.type === "seafood") {
          const key = `${ing.name}${ing.star}`;
          seafoodMap[key] = (seafoodMap[key] || 0) + craftRuns * ing.amount;
        } else if (ing.type === "sub") {
          l1Subs[ing.name] = (l1Subs[ing.name] || 0) + craftRuns * ing.amount;
        }
      }
    }
    for (const [itemName, qty] of Object.entries(selL2)) {
      for (const ing of (ITEM_DIRECT_RECIPE[itemName] || []) as Component[]) {
        if (ing.type === "sub") {
          l2Subs[ing.name] = (l2Subs[ing.name] || 0) + qty * ing.amount;
        }
      }
    }
    const seafoodEntries = (Object.entries(seafoodMap) as [string, number][])
      .filter(([, qty]) => qty > 0)
      .sort(([a], [b]) => {
        const starA = Number(a.slice(-1)), starB = Number(b.slice(-1));
        if (starA !== starB) return starA - starB;
        const ORDER = ["굴", "소라", "문어", "미역", "성게"];
        return ORDER.indexOf(a.slice(0, -1)) - ORDER.indexOf(b.slice(0, -1));
      });
    return {
      l1Entries,
      l2Entries,
      seafoodEntries,
      l1SubEntries: sortBySub((Object.entries(l1Subs) as [string, number][]).filter(([, qty]) => qty > 0)),
      l2SubEntries: sortBySub((Object.entries(l2Subs) as [string, number][]).filter(([, qty]) => qty > 0)),
    };
  }, [selectedRecipeId, craftResults, intermediateInventory]);

  // 희석액 중간재료/어패류/부재료를 1-3성 섹션에 편입 표시
  const tonicCount = craftResults["t3_0star_tonic"] || 0;

  type TonicContrib = { l1Add: Record<string, number>; l2Add: Record<string, number> };
  const tonicContribByTier: Record<number, TonicContrib> = {
    1: { l1Add: {}, l2Add: {} },
    2: { l1Add: {}, l2Add: {} },
    3: { l1Add: {}, l2Add: {} },
  };
  if (showTonicMaterials && tonicCount > 0) {
    const tonicTierData = tierInventoryData[0];
    for (const [item, qty] of Object.entries(tonicTierData.l1)) {
      if (qty <= 0) continue;
      const t = ITEM_METADATA[item]?.tier;
      if (t !== undefined && t >= 1 && t <= 3)
        tonicContribByTier[t].l1Add[item] = (tonicContribByTier[t].l1Add[item] || 0) + qty;
    }
    for (const [item, qty] of Object.entries(tonicTierData.l2)) {
      if (qty <= 0) continue;
      const t = ITEM_METADATA[item]?.tier;
      if (t !== undefined && t >= 1 && t <= 3)
        tonicContribByTier[t].l2Add[item] = (tonicContribByTier[t].l2Add[item] || 0) + qty;
    }
  }

  // --- 타임라인용 전체 데이터 집계 ---
  const timelineData = useMemo(() => {
    if (!hasResults) return null;

    const totalSeafoodByTier: Record<number, Record<string, number>> = { 1: {}, 2: {}, 3: {} };
    const totalSubsByTier: Record<number, Record<string, number>> = { 1: {}, 2: {}, 3: {} };
    const totalL1ByTier: Record<number, Record<string, number>> = { 1: {}, 2: {}, 3: {} };
    const totalL2ByTier: Record<number, Record<string, number>> = { 1: {}, 2: {}, 3: {} };
    const totalFinalsByTier: Record<number, Record<string, number>> = { 0: {}, 1: {}, 2: {}, 3: {} };

    let totalL1Time = 0;
    let totalL2Time = 0;
    let totalFinalTime = 0;

    for (const { tier } of TIER_CONFIG) {
      const tierCrafts = Object.entries(craftResults).filter(([id]) => RECIPES.find(r => r.id === id)?.tier === tier) as [string, number][];
      if (tierCrafts.length === 0) continue;

      const { l1: l1Base, l2: l2Base } = tierInventoryData[tier];
      // 제작과정(제작 공정)에서는 희석액 편입이 항상 OFF로 작동하도록 강제 (재료 중복 방지)
      const tonicContrib: { l1Add: Record<string, number>; l2Add: Record<string, number> } = { l1Add: {}, l2Add: {} };

      const l1: Record<string, number> = { ...l1Base };
      const l2: Record<string, number> = { ...l2Base };
      for (const [item, extra] of Object.entries(tonicContrib.l1Add)) l1[item] = (l1[item] || 0) + extra;
      for (const [item, extra] of Object.entries(tonicContrib.l2Add)) l2[item] = (l2[item] || 0) + extra;

      for (const [itemName, qty] of Object.entries(l1)) {
        if (qty <= 0) continue;
        const itemTier = ITEM_METADATA[itemName]?.tier ?? tier;
        const isPairCraft = itemTier === 1 || itemTier === 2;
        const actualQty = isPairCraft ? Math.ceil(qty / 2) * 2 : qty;

        if (itemTier >= 1 && itemTier <= 3) {
          totalL1ByTier[itemTier][itemName] = (totalL1ByTier[itemTier][itemName] || 0) + actualQty;
        }
        totalL1Time += getItemTimeSec(itemName, actualQty, false, tier);

        const craftRuns = isPairCraft ? actualQty / 2 : actualQty;
        for (const ing of (ITEM_DIRECT_RECIPE[itemName] || []) as Component[]) {
          if (ing.type === "seafood") {
            const key = `${ing.name}${ing.star}`;
            totalSeafoodByTier[ing.star][key] = (totalSeafoodByTier[ing.star][key] || 0) + craftRuns * ing.amount;
          } else if (ing.type === "sub" && itemTier >= 1 && itemTier <= 3) {
            totalSubsByTier[itemTier][ing.name] = (totalSubsByTier[itemTier][ing.name] || 0) + craftRuns * ing.amount;
          }
        }
      }

      for (const [itemName, qty] of Object.entries(l2)) {
        if (qty <= 0) continue;
        const itemTier = ITEM_METADATA[itemName]?.tier ?? tier;
        if (itemTier >= 1 && itemTier <= 3) {
          totalL2ByTier[itemTier][itemName] = (totalL2ByTier[itemTier][itemName] || 0) + qty;
        }
        totalL2Time += getItemTimeSec(itemName, qty, false, tier);

        for (const ing of (ITEM_DIRECT_RECIPE[itemName] || []) as Component[]) {
          if (ing.type === "sub" && itemTier >= 1 && itemTier <= 3) {
            totalSubsByTier[itemTier][ing.name] = (totalSubsByTier[itemTier][ing.name] || 0) + qty * ing.amount;
          }
        }
      }

      for (const [id, qty] of tierCrafts) {
        if (qty <= 0) continue;
        const recipe = RECIPES.find(r => r.id === id);
        if (recipe) {
          totalFinalsByTier[recipe.tier][id] = (totalFinalsByTier[recipe.tier][id] || 0) + qty;
          totalFinalTime += getItemTimeSec(recipe.name, qty, true, tier);
        }
      }
    }

    if (timeReductionRate > 0) {
      totalL1Time = Math.floor(totalL1Time * (1 - timeReductionRate));
      totalL2Time = Math.floor(totalL2Time * (1 - timeReductionRate));
      totalFinalTime = Math.floor(totalFinalTime * (1 - timeReductionRate));
    }

    const SEAFOOD_ORDER = ["굴", "소라", "문어", "미역", "성게"];
    const seafoodByTier = [1, 2, 3].map(star => ({
      star,
      items: Object.entries(totalSeafoodByTier[star] || {})
        .filter(([, q]) => q > 0)
        .sort(([a], [b]) => SEAFOOD_ORDER.indexOf(a.slice(0, -1)) - SEAFOOD_ORDER.indexOf(b.slice(0, -1))) as [string, number][],
    })).filter(g => g.items.length > 0);

    const subsByTier = [1, 2, 3].map(t => ({
      tier: t,
      items: sortBySub(Object.entries(totalSubsByTier[t] || {}).filter(([, q]) => q > 0) as [string, number][]),
    })).filter(g => g.items.length > 0);

    const l1ByTier = [1, 2, 3].map(t => ({
      tier: t,
      items: sortByOrder(Object.entries(totalL1ByTier[t] || {}) as [string, number][]),
    })).filter(g => g.items.length > 0);

    const l2ByTier = [1, 2, 3].map(t => ({
      tier: t,
      items: sortByOrder(Object.entries(totalL2ByTier[t] || {}) as [string, number][]),
    })).filter(g => g.items.length > 0);

    const finalsByTier = [1, 2, 3, 0].map(t => ({
      tier: t,
      items: Object.entries(totalFinalsByTier[t] || {}).filter(([, q]) => q > 0) as [string, number][],
    })).filter(g => g.items.length > 0);

    return {
      seafoodByTier,
      subsByTier,
      l1ByTier,
      l2ByTier,
      finalsByTier,
      l1Time: totalL1Time,
      l2Time: totalL2Time,
      finalTime: totalFinalTime,
    };
  }, [craftResults, tierInventoryData, timeReductionRate, hasResults]);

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
            onClick={() => setFullName(v => { const next = !v; localStorage.setItem(STORAGE_KEYS.FISHER_SUMMARY_FULLNAME, String(next)); return next; })}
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
            onClick={() => setShowTonicMaterials(v => { const next = !v; localStorage.setItem(STORAGE_KEYS.FISHER_SUMMARY_SHOW_TONIC, String(next)); return next; })}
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
                    총 소요 시간: {formatTime(totalTimeSec)}
                    {timeSaved > 0 && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                        (-{formatTime(timeSaved)})
                      </span>
                    )}
                  </span>
                </div>
              )}
              {totalFinalTimeSec > 0 && (
                <span className="text-[11px] font-semibold px-2 py-1 rounded-md bg-background flex items-center gap-1 border border-border/50 text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  완성품 {formatTime(totalFinalTimeSec)}
                </span>
              )}
              {totalIntermediateTimeSec > 0 && (
                <span className="text-[11px] font-semibold px-2 py-1 rounded-md bg-background flex items-center gap-1 border border-border/50 text-muted-foreground">
                  나머지 {formatTime(totalIntermediateTimeSec)}
                </span>
              )}

            </div>
            {TIER_CONFIG.map(({ tier, label, stars, color, bg, border, headerBg }) => {
              const tierCrafts = sortByOrder(Object.entries(craftResults).filter(([id]) => RECIPES.find(r => r.id === id)?.tier === tier) as [string, number][]);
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

              const requiredSeafood: Record<string, number> = {};
              const l1Subs: Record<string, number> = {};
              const l2Subs: Record<string, number> = {};

              for (const [itemName, qty] of Object.entries(l1)) {
                const itemTier = ITEM_METADATA[itemName]?.tier;
                const isPairCraft = itemTier === 1 || itemTier === 2;

                const actualQty = isPairCraft ? Math.ceil(qty / 2) * 2 : qty;
                const craftRuns = isPairCraft ? actualQty / 2 : actualQty;

                for (const ing of (ITEM_DIRECT_RECIPE[itemName] || []) as Component[]) {
                  if (ing.type === "seafood") {
                    const key = `${ing.name}${ing.star}`;
                    requiredSeafood[key] = (requiredSeafood[key] || 0) + craftRuns * ing.amount;
                  } else if (ing.type === "sub") {
                    l1Subs[ing.name] = (l1Subs[ing.name] || 0) + craftRuns * ing.amount;
                  }
                }
              }

              for (const [itemName, qty] of Object.entries(l2)) {
                for (const ing of (ITEM_DIRECT_RECIPE[itemName] || []) as Component[]) {
                  if (ing.type === "sub") {
                    l2Subs[ing.name] = (l2Subs[ing.name] || 0) + qty * ing.amount;
                  }
                }
              }

              const seafoodEntries = Object.entries(requiredSeafood)
                .filter(([, qty]) => qty > 0)
                .sort(([a], [b]) => {
                  const starA = Number(a.slice(-1)), starB = Number(b.slice(-1));
                  if (starA !== starB) return starA - starB;
                  const ORDER = ["굴", "소라", "문어", "미역", "성게"];
                  return ORDER.indexOf(a.slice(0, -1)) - ORDER.indexOf(b.slice(0, -1));
                });
              const l1Entries = sortByOrder(
                Object.entries(l1)
                  .map(([item, qty]) => {
                    const itemTier = ITEM_METADATA[item]?.tier;
                    const isPairCraft = itemTier === 1 || itemTier === 2;
                    const displayQty = isPairCraft ? Math.ceil(qty / 2) * 2 : qty;
                    return [item, displayQty];
                  })
                  .filter(([, qty]) => (qty as number) > 0) as [string, number][]
              );
              const l2Entries = sortByOrder(
                (Object.entries(l2) as [string, number][]).filter(([, qty]) => qty > 0)
              );
              const l1SubEntries = sortBySub((Object.entries(l1Subs) as [string, number][]).filter(([, qty]) => qty > 0));
              const l2SubEntries = sortBySub((Object.entries(l2Subs) as [string, number][]).filter(([, qty]) => qty > 0));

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
                        완성품 {formatTime(tierFinalTimes[tier])}
                      </div>
                      {tierIntermediateTimes[tier] > 0 && (
                        <div className="flex items-center gap-1 bg-background/50 px-2 py-0.5 rounded border border-border/50">
                          나머지 {formatTime(tierIntermediateTimes[tier])}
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
                                      {formatTime(finalTimeSec)}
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
                      <Clock className="w-3 h-3" /> {formatTime(timelineData.l1Time)}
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
                      <Clock className="w-3 h-3" /> {formatTime(timelineData.l2Time)}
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
                      <Clock className="w-3 h-3" /> {formatTime(timelineData.finalTime)}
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
"use client";


import { cdn } from '@/lib/utils/cdn'
import Link from "next/link";
import { RotateCcw, Download, Copy, FlaskRound, TestTube, ExternalLink, Receipt, Fish, Eye, EyeOff } from "lucide-react";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toPng, toBlob } from "html-to-image";
import { toast } from "sonner";
import { SEAFOOD_TYPES, SEAFOOD_SLUG, SEAFOOD_TYPES_SORT, RECIPES } from "@/lib/data/fisher";

const RECIPE_TIER_BY_ID: Record<string, number> = Object.fromEntries(
  RECIPES.map(r => [r.id, r.tier]),
);

const ALCHEMY_TIER_IMAGE: Record<number, string> = {
  0: "/img/fisher/t/t3_0star_tonic.png",
  1: "/img/fisher/t/t3_1star_powder.png",
  2: "/img/fisher/t/t3_2star_core.png",
  3: "/img/fisher/t/t3_3star_shard.png",
};
import { CRAFT_RECIPES, ITEM_IMAGES } from "@/lib/data/fisher_crafts";
import { BABY_FISH_DROPS } from "@/lib/data/fisher_engraving";
import { StackInput } from "@/shared/components/stack-input";
import { cn } from "@/lib/utils/format";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { useRevenueCalculator } from "../hooks/use-revenue-calculator";

const STAR_KEYS = [1, 2, 3] as const;
const STAR_LABEL = ["1성", "2성", "3성"] as const;
const STAR_STORAGE_KEYS = ["star1", "star2", "star3"] as const;

type TabValue = "alchemy" | "pearl" | "baby-fish" | "misc";
type ReceiptTheme = "default" | "barista";

const TABS = [
  { value: "alchemy", label: "연금", active: "bg-blue-500/10 shadow-sm text-blue-500 border border-blue-500/25", dot: "bg-blue-500" },
  { value: "pearl", label: "공예", active: "bg-violet-500/10 shadow-sm text-violet-500 border border-violet-500/25", dot: "bg-violet-500" },
  { value: "baby-fish", label: "물고기", active: "bg-emerald-500/10 shadow-sm text-emerald-500 border border-emerald-500/25", dot: "bg-emerald-500" },
  { value: "misc", label: "기타", active: "bg-slate-500/10 shadow-sm text-slate-500 border border-slate-500/25", dot: "bg-slate-500" },
] as const;

function formatNum(n: number) {
  return Math.round(n).toLocaleString();
}

function ReceiptDivider({ char }: { char: "-" | "=" }) {
  return (
    <div
      className={char === "=" ? "border-t-2 border-sky-200 dark:border-sky-800/60 my-0.5" : "border-t border-dashed border-sky-200 dark:border-sky-800/60"}
      aria-hidden
    />
  );
}

function ExpertBadge({
  icon, name, level, bonusPct,
}: { icon: string; name: string; level: number; bonusPct: number }) {
  return (
    <div className="flex items-center justify-between pb-4 border-b border-border">
      <div className="flex items-center gap-2">
        <img src={cdn(icon)} alt={name} className="w-5 h-5 object-contain [image-rendering:pixelated]" />
        <span className="text-[11px] text-muted-foreground">{name}</span>
        <span className="text-[11px] font-bold text-foreground">Lv.{level}</span>
        {bonusPct > 0 ? (
          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">+{bonusPct}%</span>
        ) : (
          <span className="text-[10px] text-muted-foreground/50">미적용</span>
        )}
      </div>
      <Link
        href="/fisher/setting"
        prefetch={false}
        className="flex items-center gap-1 text-[10px] text-primary hover:underline font-medium shrink-0"
      >
        <ExternalLink className="w-2.5 h-2.5" />
        해양 세팅
      </Link>
    </div>
  );
}

const BABY_FISH_GRADE_STYLE: Record<string, { text: string; dot: string }> = {
  Rare: { text: "text-blue-600 dark:text-blue-400", dot: "bg-blue-500" },
  Epic: { text: "text-violet-600 dark:text-violet-400", dot: "bg-violet-500" },
  Legendary: { text: "text-amber-600 dark:text-amber-400", dot: "bg-amber-500" },
  Mythic: { text: "text-rose-600 dark:text-rose-400", dot: "bg-rose-500" },
};


export function RevenueClient() {
  const {
    shellfish,
    pearlCounts,
    salePrice,
    seafoodMode,
    setSeafoodMode,
    alchemyCalcResult,
    result,
    babyFishCounts,
    alchemyProductCounts,
    craftPriceLv,
    alchemyPriceLv,
    noblyRaisedLv,
    craftBonus,
    alchemyBonus,
    noblyRaisedBonus,
    updateShellfish,
    updatePearl,
    updateSalePrice,
    updateBabyFish,
    updateAlchemyProduct,
    resetShellfish,
    resetPearl,
    resetBabyFish,
    resetAlchemyProducts,
  } = useRevenueCalculator();

  const router = useRouter();

  const handleGoToAlchemy = useCallback(() => {
    localStorage.setItem(STORAGE_KEYS.SEAFOOD_INVENTORY, JSON.stringify(shellfish));
    router.push("/fisher/calculator");
  }, [shellfish, router]);

  const handleGoToT1 = useCallback(() => {
    const SHELLFISH_TO_T1: Record<string, string> = {
      "굴1": "수호의 정수", "소라1": "파동의 정수", "미역1": "생명의 정수",
      "성게1": "부식의 정수", "문어1": "혼란의 정수",
      "굴2": "수호 에센스", "소라2": "파동 에센스", "미역2": "생명 에센스",
      "성게2": "부식 에센스", "문어2": "혼란 에센스",
      "굴3": "수호의 엘릭서", "소라3": "파동의 엘릭서", "미역3": "생명의 엘릭서",
      "성게3": "부식의 엘릭서", "문어3": "혼란의 엘릭서",
    };
    const t1Materials: Record<string, number> = {};
    for (const [key, count] of Object.entries(shellfish)) {
      const t1Name = SHELLFISH_TO_T1[key];
      if (count > 0 && t1Name) {
        t1Materials[t1Name] = (t1Materials[t1Name] ?? 0) + count;
      }
    }
    localStorage.setItem(STORAGE_KEYS.SEAFOOD_INTERMEDIATE_INVENTORY, JSON.stringify(t1Materials));
    router.push("/fisher/calculator");
  }, [shellfish, router]);

  const receiptRef = useRef<HTMLDivElement>(null);
  const [isSavingImage, setIsSavingImage] = useState(false);
  const [isCopyingImage, setIsCopyingImage] = useState(false);
  const [receiptDate, setReceiptDate] = useState("");
  const [receiptNo, setReceiptNo] = useState("");
  const [staminaUsed, setStaminaUsed] = useLocalStorage<string>(STORAGE_KEYS.FISHER_REVENUE_STAMINA_USED, "");
  const [staminaCost, setStaminaCost] = useLocalStorage<string>(STORAGE_KEYS.FISHER_REVENUE_STAMINA_COST, "");
  const [boatRevenue, setBoatRevenue] = useState("");
  const [activeTab, setActiveTab] = useLocalStorage<TabValue>(
    STORAGE_KEYS.FISHER_REVENUE_ACTIVE_TAB, "alchemy",
  );
  const [receiptTheme, setReceiptTheme] = useLocalStorage<ReceiptTheme>(
    STORAGE_KEYS.FISHER_REVENUE_RECEIPT_THEME, "default",
  );
  const [hideExpert, setHideExpert] = useLocalStorage<boolean>(
    STORAGE_KEYS.FISHER_REVENUE_HIDE_EXPERT, false,
  );

  useEffect(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const d = now.getDate();
    const h = now.getHours();
    const min = now.getMinutes();
    setReceiptDate(`${String(y).slice(2)}년 ${m}월 ${d}일 ${h}시 ${min}분`);
    const random = Math.floor(1000 + Math.random() * 9000);
    setReceiptNo(`DT-${y}${String(m).padStart(2, "0")}${String(d).padStart(2, "0")}-${random}`);
  }, []);

  const clipPath = useMemo(() => {
    const steps = 40;
    const topPoints: string[] = [];
    const bottomPoints: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const pct = (i / steps) * 100;
      const isEven = i % 2 === 0;
      topPoints.push(`${pct}% ${isEven ? "0px" : "6px"}`);
      bottomPoints.push(`${100 - pct}% calc(100% - ${isEven ? "0px" : "6px"})`);
    }
    return `polygon(${[...topPoints, ...bottomPoints].join(", ")})`;
  }, []);

  const handleSaveImage = useCallback(async () => {
    if (!receiptRef.current || isSavingImage) return;
    setIsSavingImage(true);
    try {
      const dataUrl = await toPng(receiptRef.current, {
        cacheBust: true,
        pixelRatio: 2.5,
        style: { transform: "scale(1)", transformOrigin: "top left" },
      });
      const a = document.createElement("a");
      a.download = `수익영수증_${receiptNo || "ddingtown"}.png`;
      a.href = dataUrl;
      a.click();
      toast.success("영수증 이미지가 성공적으로 저장되었습니다!");
    } catch (e) {
      console.error("이미지 저장 실패:", e);
      toast.error("이미지 저장에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setIsSavingImage(false);
    }
  }, [receiptNo, isSavingImage]);

  const handleCopyImage = useCallback(async () => {
    if (!receiptRef.current || isCopyingImage) return;
    if (typeof ClipboardItem === "undefined") {
      toast.error("이 브라우저에서는 클립보드 복사가 지원되지 않습니다.");
      return;
    }
    setIsCopyingImage(true);
    try {
      const blob = await toBlob(receiptRef.current, {
        cacheBust: true,
        pixelRatio: 2.5,
        style: { transform: "scale(1)", transformOrigin: "top left" },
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

  const alchemyTierTotals = useMemo(() => {
    if (!alchemyCalcResult) return [];
    const counts: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };
    for (const [id, count] of Object.entries(alchemyCalcResult.craftResults)) {
      const tier = RECIPE_TIER_BY_ID[id];
      if (tier === undefined) continue;
      counts[tier] = (counts[tier] ?? 0) + count;
    }
    return ([1, 2, 3, 0] as const)
      .map(tier => ({
        tier,
        label: tier === 0 ? "희석액" : `${tier}성 연금품`,
        count: counts[tier] ?? 0,
        revenue: alchemyCalcResult.tierRevenues[tier] ?? 0,
      }))
      .filter(r => r.revenue > 0);
  }, [alchemyCalcResult]);

  const starTotals = useMemo(
    () =>
      ([1, 2, 3] as const)
        .map(star => ({
          star,
          count: result.seafoodBreakdown.filter(r => r.star === star).reduce((s, r) => s + r.count, 0),
          revenue: result.seafoodBreakdown.filter(r => r.star === star).reduce((s, r) => s + r.revenue, 0),
        }))
        .filter(r => r.count > 0),
    [result.seafoodBreakdown],
  );

  return (
    <div className="space-y-6">
      <RevenueHeader />
      <div className="flex flex-col lg:flex-row gap-6 items-start">

        {/* Left / Top: Input forms */}
        <div className="flex-1 min-w-0 w-full space-y-4">

          {/* Tab selector */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1 p-1 bg-muted/40 border border-border/30 rounded-2xl flex-wrap">
              {TABS.map(({ value, label, active, dot }) => (
                <button
                  key={value}
                  onClick={() => setActiveTab(value)}
                  className={cn(
                    "px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5",
                    activeTab === value ? active : "text-muted-foreground hover:text-foreground hover:bg-background/40 border border-transparent",
                  )}
                >
                  <span className={cn("w-1.5 h-1.5 rounded-full shrink-0 transition-opacity", dot, activeTab === value ? "opacity-100" : "opacity-25")} />
                  {label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setHideExpert(v => !v)}
                className={cn(
                  "flex items-center gap-1 text-[11px] transition-colors",
                  hideExpert
                    ? "text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
                    : "text-muted-foreground hover:text-foreground",
                )}
                title={hideExpert ? "전문가 보너스를 별도 표시" : "전문가 보너스를 합산 표시"}
              >
                {hideExpert ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                {hideExpert ? "전문가 표시" : "전문가 숨기기"}
              </button>
              <button
                onClick={() => {
                  if (activeTab === "alchemy") { resetShellfish(); resetAlchemyProducts(); }
                  else if (activeTab === "pearl") resetPearl();
                  else if (activeTab === "baby-fish") resetBabyFish();
                  else if (activeTab === "misc") {
                    setStaminaUsed("");
                    setStaminaCost("");
                    setBoatRevenue("");
                  }
                }}
                className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                초기화
              </button>
            </div>
          </div>

          <section className="bg-card p-5 rounded-2xl shadow-sm border border-border space-y-5">

            {activeTab === "alchemy" && (
              <>
                <ExpertBadge
                  icon="/img/fisher/expert/skill_ocean_7.png"
                  name="프리미엄 한정가"
                  level={alchemyPriceLv}
                  bonusPct={Math.round(alchemyBonus * 100)}
                />
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <h2 className="text-sm font-bold text-foreground">보유 어패류</h2>
                    <div className="flex rounded-lg border border-border overflow-hidden text-[11px] font-semibold">
                      <button
                        onClick={() => setSeafoodMode("sale")}
                        className={cn(
                          "px-3 py-1.5 transition-colors",
                          seafoodMode === "sale"
                            ? "bg-emerald-600 text-white"
                            : "bg-card text-muted-foreground hover:text-foreground",
                        )}
                      >
                        판매가
                      </button>
                      <button
                        onClick={() => setSeafoodMode("alchemy")}
                        className={cn(
                          "px-3 py-1.5 transition-colors border-l border-border",
                          seafoodMode === "alchemy"
                            ? "bg-violet-600 text-white"
                            : "bg-card text-muted-foreground hover:text-foreground",
                        )}
                      >
                        연금가
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleGoToT1}
                      className="cursor-pointer flex items-center gap-1 text-[11px] text-blue-500 hover:text-blue-600 dark:hover:text-blue-300 transition-colors"
                    >
                      <TestTube className="w-3 h-3" />
                      T1 계산기로 값 이동
                    </button>
                    <button
                      onClick={handleGoToAlchemy}
                      className="cursor-pointer flex items-center gap-1 text-[11px] text-violet-500 hover:text-violet-600 dark:hover:text-violet-300 transition-colors"
                    >
                      <FlaskRound className="w-3 h-3" />
                      연금 계산기로 값 이동
                    </button>
                  </div>
                </div>

                {seafoodMode === "sale" && (
                  <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
                    <span className="text-[11px] text-muted-foreground shrink-0">판매가</span>
                    <div className="grid grid-cols-3 gap-2 flex-1">
                      {STAR_KEYS.map((star, i) => (
                        <label key={star} className="flex items-center gap-1.5 cursor-text">
                          <span
                            className={cn(
                              "text-[10px] font-semibold shrink-0",
                              star === 3 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground",
                            )}
                          >
                            {STAR_LABEL[i]}
                          </span>
                          <input
                            type="number"
                            min={0}
                            placeholder="0"
                            value={salePrice[STAR_STORAGE_KEYS[i]] || ""}
                            onChange={e => updateSalePrice(STAR_STORAGE_KEYS[i], Number(e.target.value))}
                            className="w-full h-8 px-2 rounded-md text-xs font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-[72px_1fr_1fr_1fr_1fr_1fr] gap-1.5 mb-2 px-1">
                  <div />
                  {SEAFOOD_TYPES_SORT.map(type => (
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
                  {STAR_KEYS.map((star, i) => (
                    <div key={star} className="grid grid-cols-[72px_1fr_1fr_1fr_1fr_1fr] gap-1.5 items-center">
                      <span className={cn(
                        "text-xs font-medium",
                        i === 2 ? "text-amber-600 dark:text-amber-400" : "text-foreground",
                      )}>
                        {STAR_LABEL[i]}
                      </span>
                      {SEAFOOD_TYPES_SORT.map(type => (
                        <StackInput
                          key={type}
                          value={shellfish[`${type}${star}`] || 0}
                          onChange={val => updateShellfish(`${type}${star}`, val)}
                        />
                      ))}
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-border space-y-3">
                  <h2 className="text-sm font-bold text-foreground">보유 연금품</h2>
                  <div className="space-y-1.5">
                    {([0, 1, 2, 3] as const).map(tier => {
                      const items = RECIPES.filter(r => r.tier === tier);
                      if (items.length === 0) return null;
                      const label = tier === 0 ? "희석액" : `${tier}성`;
                      return (
                        <div key={tier} className="grid grid-cols-[72px_1fr_1fr_1fr] gap-1.5 items-center">
                          <span className={cn(
                            "text-xs font-medium",
                            tier === 3 ? "text-amber-600 dark:text-amber-400" : "text-foreground",
                          )}>
                            {label}
                          </span>
                          {[0, 1, 2].map(i => {
                            const r = items[i];
                            if (!r) return <div key={i} />;
                            return (
                              <div key={r.id} className="flex items-center gap-1.5 min-w-0">
                                <img
                                  src={cdn(`/img/fisher/t/${r.id}.png`)}
                                  alt={r.name}
                                  title={r.name}
                                  width={20}
                                  height={20}
                                  className="object-contain [image-rendering:pixelated] shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                  <StackInput
                                    value={alchemyProductCounts[r.id] || 0}
                                    onChange={val => updateAlchemyProduct(r.id, val)}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {activeTab === "pearl" && (
              <div className="space-y-5">
                <ExpertBadge
                  icon="/img/fisher/expert/skill_ocean_6.png"
                  name="조개 좀 사조개"
                  level={craftPriceLv}
                  bonusPct={Math.round(craftBonus * 100)}
                />
                <h2 className="text-sm font-bold text-foreground mb-4">진주</h2>
                <div className="space-y-2">
                  {CRAFT_RECIPES.map(recipe => (
                    <div key={recipe.pearl} className="grid grid-cols-[20px_1fr_64px_20px] gap-3 items-center">
                      <img
                        src={ITEM_IMAGES[recipe.pearl]}
                        alt={recipe.pearl}
                        width={20}
                        height={20}
                        className="object-contain [image-rendering:pixelated]"
                      />
                      <span className="text-xs font-medium text-foreground">{recipe.pearl}</span>
                      <input
                        type="number"
                        min={0}
                        placeholder="0"
                        value={pearlCounts[recipe.pearl] || ""}
                        onChange={e => updatePearl(recipe.pearl, Math.max(0, Number(e.target.value)))}
                        className="w-full h-9 px-2 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                      <span className="text-[10px] text-muted-foreground">개</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "baby-fish" && (
              <div className="space-y-5">
                <ExpertBadge
                  icon="/img/fisher/expert/skill_ocean_25.png"
                  name="귀하게 자란 티"
                  level={noblyRaisedLv}
                  bonusPct={Math.round(noblyRaisedBonus * 100)}
                />
                <h2 className="text-sm font-bold text-foreground mb-4">반려 물고기</h2>
                <div className="space-y-2">
                  {BABY_FISH_DROPS.map(drop => {
                    const style = BABY_FISH_GRADE_STYLE[drop.grade];
                    return (
                      <div key={drop.name} className="grid grid-cols-[20px_1fr_64px_40px] gap-3 items-center">
                        <img
                          src={cdn(drop.image)}
                          alt={drop.name}
                          width={20}
                          height={20}
                          className="object-contain [image-rendering:pixelated]"
                        />
                        <span className={cn("text-xs font-medium", style?.text)}>{drop.name}</span>
                        <input
                          type="number"
                          min={0}
                          placeholder="0"
                          value={babyFishCounts[drop.name] || ""}
                          onChange={e => updateBabyFish(drop.name, Math.max(0, Number(e.target.value)))}
                          className="w-full h-9 px-2 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                        <span className="text-[10px] text-muted-foreground">마리</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === "misc" && (
              <div>
                <h2 className="text-sm font-bold text-foreground mb-4">기타 기록</h2>
                <div className="space-y-2">
                  <div className="grid grid-cols-[1fr_160px_40px] gap-3 items-center">
                    <span className="text-xs font-medium text-foreground">오늘 사용한 스태미나</span>
                    <input
                      type="number"
                      min={3000}
                      max={9000}
                      placeholder="0"
                      value={staminaUsed}
                      onChange={e => setStaminaUsed(e.target.value)}
                      className="w-full h-9 px-2 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div className="grid grid-cols-[1fr_160px_40px] gap-3 items-center">
                    <span className="text-xs font-medium text-foreground">스태미나 구입</span>
                    <input
                      type="number"
                      min={0}
                      placeholder="0"
                      value={staminaCost}
                      onChange={e => setStaminaCost(e.target.value)}
                      className="w-full h-9 px-2 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <span className="text-[10px] text-muted-foreground">G</span>
                  </div>
                  <div className="grid grid-cols-[1fr_160px_40px] gap-3 items-center">
                    <span className="text-xs font-medium text-foreground">배 낚시 판매수익</span>
                    <input
                      type="number"
                      min={0}
                      placeholder="0"
                      value={boatRevenue}
                      onChange={e => setBoatRevenue(e.target.value)}
                      className="w-full h-9 px-2 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <span className="text-[10px] text-muted-foreground">G</span>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right / Bottom: Receipt sticky */}
        <div className="w-full lg:w-[430px] shrink-0 lg:sticky lg:top-6 space-y-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <div className="flex rounded-xl bg-card border border-border shadow-sm overflow-hidden">
              <button
                onClick={() => setReceiptTheme("default")}
                title="기본 스타일"
                className={cn(
                  "flex items-center justify-center px-2 py-1.5 transition-colors",
                  receiptTheme === "default"
                    ? "bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300"
                    : "hover:bg-muted text-muted-foreground",
                )}
              >
                <Receipt className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setReceiptTheme("barista")}
                title="해양 스타일"
                className={cn(
                  "flex items-center justify-center px-2 py-1.5 transition-colors border-l border-border",
                  receiptTheme === "barista"
                    ? "bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300"
                    : "hover:bg-muted text-muted-foreground",
                )}
              >
                <Fish className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex gap-1.5 ml-auto">
              <button
                onClick={handleSaveImage}
                disabled={isSavingImage || isCopyingImage}
                title="이미지 저장"
                aria-label="이미지 저장"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-card hover:bg-muted border border-border shadow-sm transition-all disabled:opacity-50 text-[11px] font-semibold"
              >
                {isSavingImage ? (
                  <span className="w-3.5 h-3.5 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                저장
              </button>
              <button
                onClick={handleCopyImage}
                disabled={isSavingImage || isCopyingImage}
                title="이미지 복사"
                aria-label="이미지 복사"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-card hover:bg-muted border border-border shadow-sm transition-all disabled:opacity-50 text-[11px] font-semibold"
              >
                {isCopyingImage ? (
                  <span className="w-3.5 h-3.5 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                복사
              </button>
            </div>
          </div>

          <div>

            {receiptTheme === "default" && (
              <div
                className="w-full bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-pink-500/10 dark:from-indigo-950/30 dark:to-purple-950/20 p-6 md:p-10 rounded-3xl border border-border/80 shadow-md flex justify-center"
              >
                <div
                  ref={receiptRef}
                  className="w-full bg-[#FAF9F5] dark:bg-[#242432] text-slate-800 dark:text-slate-100 shadow-xl relative p-6 md:p-8 flex flex-col transition-colors duration-200 border-x border-slate-200/50 dark:border-slate-700/50"
                  style={{ clipPath }}
                >

                  <div className="text-center space-y-1 mb-6">
                    <h2 className="text-lg font-black tracking-tight mt-1 text-slate-900 dark:text-white">
                      오늘의 수익
                    </h2>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                      {receiptDate || "YYYY-MM-DD HH:MM:SS"}
                    </p>
                    {staminaUsed && (
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                        스태미나: {Number(staminaUsed).toLocaleString()}
                      </p>
                    )}
                  </div>

                  <div className="flex-1 space-y-4 font-mono text-xs mb-6">
                    <div className="grid grid-cols-[1fr_60px_90px] gap-2 font-bold text-slate-500 dark:text-slate-300 border-b border-slate-200 dark:border-slate-600 pb-1.5">
                      <span>품목</span>
                      <span className="text-right">수량</span>
                      <span className="text-right">금액</span>
                    </div>

                    {result.seafoodBreakdown.length === 0 && result.pearlBreakdown.length === 0 && result.babyFishBreakdown.length === 0 && result.alchemyProductBreakdown.length === 0 && !alchemyCalcResult ? (
                      <div className="text-center py-10 text-slate-400 dark:text-slate-500 italic">
                        정산할 내역이 없습니다.<br />수량을 입력해주세요.
                      </div>
                    ) : (
                      <>
                        {seafoodMode === "sale" && starTotals.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-[10px] font-bold text-blue-600 dark:text-blue-400 tracking-wider">
                              [어패류 판매가 내역]
                            </div>
                            {starTotals.map(({ star, count, revenue }) => (
                              <div key={star} className="grid grid-cols-[1fr_60px_90px] gap-2 items-center text-slate-700 dark:text-slate-200">
                                <span className="font-sans font-medium flex items-center gap-1.5 min-w-0">
                                  <img
                                    src={cdn(`/img/fisher/seafood/${star}star_oyster.png`)}
                                    alt={`${star}성 어패류`}
                                    width={16}
                                    height={16}
                                    className="object-contain [image-rendering:pixelated] shrink-0"
                                  />
                                  <span>{star}성 어패류</span>
                                </span>
                                <span className="text-right font-mono text-slate-400 dark:text-slate-400">{count.toLocaleString()}</span>
                                <span className={cn(
                                  "text-right font-bold text-blue-600 dark:text-blue-400")}>{formatNum(revenue)}G</span>
                              </div>
                            ))}
                          </div>
                        )}
                        {seafoodMode === "alchemy" && alchemyTierTotals.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-[10px] font-bold text-blue-600 dark:text-blue-400 tracking-wider">
                              [연금품 정산 내역]
                            </div>
                            {alchemyTierTotals.map(({ tier, label, count, revenue }) => (
                              <div key={tier} className="grid grid-cols-[1fr_60px_90px] gap-2 items-center text-slate-700 dark:text-slate-200">
                                <span className="font-sans font-medium flex items-center gap-1.5 min-w-0">
                                  <img
                                    src={cdn(ALCHEMY_TIER_IMAGE[tier])}
                                    alt={label}
                                    width={16}
                                    height={16}
                                    className="object-contain [image-rendering:pixelated] shrink-0"
                                  />
                                  <span>{label}</span>
                                </span>
                                <span className="text-right font-mono text-slate-400 dark:text-slate-400">{count > 0 ? count.toLocaleString() : ""}</span>
                                <span className="text-right font-bold text-blue-600 dark:text-blue-400">{formatNum(revenue)}G</span>
                              </div>
                            ))}
                          </div>
                        )}
                        {result.alchemyProductBreakdown.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-[10px] font-bold text-sky-600 dark:text-sky-400 tracking-wider">
                              [보유 연금품 정산 내역]
                            </div>
                            {result.alchemyProductBreakdown.map(row => (
                              <div key={row.id} className="grid grid-cols-[1fr_60px_90px] gap-2 items-center text-slate-700 dark:text-slate-200">
                                <span className="font-sans font-medium flex items-center gap-1.5 min-w-0">
                                  <img
                                    src={cdn(`/img/fisher/t/${row.id}.png`)}
                                    alt={row.name}
                                    width={16}
                                    height={16}
                                    className="object-contain [image-rendering:pixelated] shrink-0"
                                  />
                                  <span className="truncate">{row.name}</span>
                                </span>
                                <span className="text-right font-mono text-slate-400 dark:text-slate-400">{row.count.toLocaleString()}</span>
                                <span className="text-right font-bold text-sky-600 dark:text-sky-400">{formatNum(row.revenue)}G</span>
                              </div>
                            ))}
                          </div>
                        )}
                        {result.pearlBreakdown.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-[10px] font-bold text-violet-500 dark:text-violet-400 tracking-wider">
                              [진주 공예품 정산 내역]
                            </div>
                            {result.pearlBreakdown.map(row => (
                              <div key={row.pearl} className="grid grid-cols-[1fr_60px_90px] gap-2 items-center text-slate-700 dark:text-slate-200">
                                <span className="font-sans font-medium flex items-center gap-1.5 min-w-0">
                                  <img
                                    src={ITEM_IMAGES[row.craftedItem]}
                                    alt={row.craftedItem}
                                    width={16}
                                    height={16}
                                    className="object-contain [image-rendering:pixelated] shrink-0"
                                  />
                                  <span>{row.craftedItem}</span>
                                </span>
                                <span className="text-right font-mono text-slate-400 dark:text-slate-400">{row.count}</span>
                                <span className="text-right font-bold text-violet-600 dark:text-violet-400">{formatNum(row.revenue)}G</span>
                              </div>
                            ))}
                          </div>
                        )}
                        {result.babyFishBreakdown.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 tracking-wider">
                              [반려 물고기 방생 대금]
                            </div>
                            {result.babyFishBreakdown.map(row => (
                              <div key={row.name} className="grid grid-cols-[1fr_60px_90px] gap-2 items-center text-slate-700 dark:text-slate-200">
                                <span className="font-sans font-medium flex items-center gap-1.5 min-w-0">
                                  <img
                                    src={cdn(row.image)}
                                    alt={row.name}
                                    width={16}
                                    height={16}
                                    className="object-contain [image-rendering:pixelated] shrink-0"
                                  />
                                  <span>{row.name}</span>
                                </span>
                                <span className="text-right font-mono text-slate-400 dark:text-slate-400">{row.count}</span>
                                <span className="text-right font-bold text-emerald-600 dark:text-emerald-400">{formatNum(row.revenue)}G</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  <div className="border-t border-dashed border-slate-300 dark:border-slate-600 pt-4 space-y-1.5 font-mono text-xs">
                    {seafoodMode === "alchemy" && alchemyCalcResult ? (
                      (() => {
                        const alchemyTotal = alchemyCalcResult.totalRevenue + result.alchemyProductRevenue;
                        const alchemyBonusTotal = alchemyCalcResult.alchemyBonusRevenue + result.alchemyProductBonusRevenue;
                        return (
                          <>
                            <div className="flex justify-between text-slate-500 dark:text-slate-400">
                              <span>연금 판매가</span>
                              <span className="font-bold dark:text-slate-100">{formatNum(hideExpert ? alchemyTotal : alchemyTotal - alchemyBonusTotal)} G</span>
                            </div>
                            {!hideExpert && alchemyBonusTotal > 0 && (
                              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                                <span>프리미엄 한정가</span>
                                <span className="font-bold text-amber-600 dark:text-amber-400">+{formatNum(alchemyBonusTotal)} G</span>
                              </div>
                            )}
                          </>
                        );
                      })()
                    ) : (
                      <>
                        <div className="flex justify-between text-slate-500 dark:text-slate-400">
                          <span>어패류 판매가</span>
                          <span className="font-bold dark:text-slate-100">{formatNum(result.seafoodRevenue)} G</span>
                        </div>
                        {result.alchemyProductRevenue > 0 && (
                          <div className="flex justify-between text-slate-500 dark:text-slate-400">
                            <span>연금 판매가</span>
                            <span className="font-bold dark:text-slate-100">{formatNum(hideExpert ? result.alchemyProductRevenue : result.alchemyProductRevenue - result.alchemyProductBonusRevenue)} G</span>
                          </div>
                        )}
                        {!hideExpert && result.alchemyProductBonusRevenue > 0 && (
                          <div className="flex justify-between text-slate-500 dark:text-slate-400">
                            <span>프리미엄 한정가</span>
                            <span className="font-bold text-amber-600 dark:text-amber-400">+{formatNum(result.alchemyProductBonusRevenue)} G</span>
                          </div>
                        )}
                      </>
                    )}
                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                      <span>공예품 판매가 (x95%)</span>
                      <span className="font-bold dark:text-slate-100">{formatNum(hideExpert ? result.pearlRevenue : result.pearlRevenue - result.craftBonusRevenue)} G</span>
                    </div>
                    {!hideExpert && result.craftBonusRevenue > 0 && (
                      <div className="flex justify-between text-slate-500 dark:text-slate-400">
                        <span>조개 좀 사조개</span>
                        <span className="font-bold text-amber-600 dark:text-amber-400">+{formatNum(result.craftBonusRevenue)} G</span>
                      </div>
                    )}
                    {result.babyFishRevenue > 0 && (
                      <div className="flex justify-between text-slate-500 dark:text-slate-400">
                        <span>반려 물고기</span>
                        <span className="font-bold dark:text-slate-100">{formatNum(hideExpert ? result.babyFishRevenue : result.babyFishRevenue - result.babyFishBonusRevenue)} G</span>
                      </div>
                    )}
                    {!hideExpert && result.babyFishBonusRevenue > 0 && (
                      <div className="flex justify-between text-slate-500 dark:text-slate-400">
                        <span>귀하게 자란 티</span>
                        <span className="font-bold text-amber-600 dark:text-amber-400">+{formatNum(result.babyFishBonusRevenue)} G</span>
                      </div>
                    )}
                    {staminaCost && (
                      <div className="flex justify-between text-slate-500 dark:text-slate-400">
                        <span>스태미나 구입</span>
                        <span className="font-bold  text-red-500 dark:text-red-400">-{formatNum(Number(staminaCost))} G</span>
                      </div>
                    )}
                    {boatRevenue && (
                      <div className="flex justify-between text-slate-500 dark:text-slate-400">
                        <span>배 낚시 판매수익</span>
                        <span className="font-bold dark:text-slate-100">{formatNum(Number(boatRevenue))} G</span>
                      </div>
                    )}
                    <div className="border-t border-double border-slate-400 dark:border-slate-500 pt-4 mt-3 flex justify-between items-baseline">
                      <span className="font-black text-slate-900 dark:text-white text-sm">최종 수익</span>
                      <span className="font-mono text-2xl md:text-3xl font-black tracking-tight text-emerald-600 dark:text-emerald-400">
                        {formatNum(result.totalRevenue - Number(staminaCost || 0) + Number(boatRevenue || 0))}
                        <span className="text-xs ml-1 font-bold">G</span>
                      </span>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {receiptTheme === "barista" && (
              <div className="w-full bg-[radial-gradient(ellipse_at_top,_#0c4a6e20_0%,_#0369a110_40%,_transparent_70%)] dark:bg-[radial-gradient(ellipse_at_top,_#0c4a6e50_0%,_#082f4920_40%,_transparent_70%)] p-6 md:p-10 rounded-3xl border border-sky-900/20 dark:border-sky-900/40 shadow-[0_8px_32px_rgba(12,74,110,0.15)] dark:shadow-[0_8px_32px_rgba(8,47,73,0.35)] flex justify-center">
                <div
                  ref={receiptRef}
                  className="w-full bg-[#F0F9FF] dark:bg-[#0F2436] shadow-[4px_4px_0_rgba(8,47,73,0.12),inset_0_1px_0_rgba(255,255,255,0.8)] dark:shadow-[4px_4px_0_rgba(0,0,0,0.4)] relative flex flex-col"
                  style={{ clipPath }}
                >
                  <div className="relative z-10 p-6 md:p-8 flex flex-col">
                    <div className="mb-3">
                      <p className="text-[10px] text-slate-400 dark:text-sky-300/60 mb-1">
                        {receiptDate || "YY년 M월 D일 H시 MM분"}
                      </p>
                      <p className="text-[10px] text-sky-700 dark:text-sky-300 tracking-widest mb-1">
                        RECEIPT
                      </p>
                      {staminaUsed && (
                        <p className="text-[10px] text-slate-500 dark:text-sky-200/70 leading-snug">
                          스태미나: {Number(staminaUsed).toLocaleString()}
                        </p>
                      )}
                    </div>

                    <ReceiptDivider char="-" />

                    <div className="flex-1 space-y-3 my-3">
                      {result.seafoodBreakdown.length === 0 && result.pearlBreakdown.length === 0 && result.babyFishBreakdown.length === 0 && result.alchemyProductBreakdown.length === 0 && !alchemyCalcResult ? (
                        <div className="text-center py-8 text-slate-400 dark:text-sky-300/50 text-[10px]">
                          판매 수량을 입력해주세요.
                        </div>
                      ) : (
                        <>
                          <div className="grid grid-cols-[1fr_auto] gap-x-2 text-[10px] font-bold text-slate-500 dark:text-sky-300/70 border-b border-sky-200 dark:border-sky-800/60 pb-1 tracking-wider">
                            <span>품목</span>
                            <span className="text-right">금액</span>
                          </div>

                          <div className="space-y-3">
                            {seafoodMode === "sale" && starTotals.length > 0 && (
                              <div className="space-y-1">
                                <div className="grid grid-cols-[1fr_auto] gap-x-2 items-center">
                                  <span className="font-bold text-xs text-blue-700 dark:text-blue-400 tracking-wide">
                                    어패류 판매
                                  </span>
                                  <span />
                                </div>
                                {starTotals.map(({ star, count, revenue }) => (
                                  <div key={star} className="grid grid-cols-[1fr_auto] gap-x-2 items-center pl-2">
                                    <span className="text-xs text-slate-700 dark:text-sky-100/85 flex items-center gap-1 min-w-0">
                                      <img
                                        src={cdn(`/img/fisher/seafood/${star}star_oyster.png`)}
                                        alt={`${star}성 어패류`}
                                        className="w-[16px] h-[16px] object-contain [image-rendering:pixelated] shrink-0"
                                      />
                                      <span className="text-[10px] font-bold text-slate-400 dark:text-sky-400/60 shrink-0">
                                        ({count})
                                      </span>
                                      <span className="truncate">{star}성 어패류</span>
                                    </span>
                                    <span className="text-xs font-mono font-bold text-blue-700 dark:text-blue-400 text-right tabular-nums shrink-0 whitespace-nowrap">
                                      {formatNum(revenue)} G
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {seafoodMode === "alchemy" && alchemyTierTotals.length > 0 && (
                              <div className="space-y-1">
                                <div className="grid grid-cols-[1fr_auto] gap-x-2 items-center">
                                  <span className="font-bold text-xs text-blue-700 dark:text-blue-400 tracking-wide">
                                    연금품
                                  </span>
                                  <span />
                                </div>
                                {alchemyTierTotals.map(({ tier, label, count, revenue }) => (
                                  <div key={tier} className="grid grid-cols-[1fr_auto] gap-x-2 items-center pl-2">
                                    <span className="text-xs text-slate-700 dark:text-sky-100/85 flex items-center gap-1 min-w-0">
                                      <img
                                        src={cdn(ALCHEMY_TIER_IMAGE[tier])}
                                        alt={label}
                                        className="w-[16px] h-[16px] object-contain [image-rendering:pixelated] shrink-0"
                                      />
                                      {count > 0 && (
                                        <span className="text-[10px] font-bold text-slate-400 dark:text-sky-400/60 shrink-0">
                                          ({count})
                                        </span>
                                      )}
                                      <span className="truncate">{label}</span>
                                    </span>
                                    <span className="text-xs font-mono font-bold text-blue-700 dark:text-blue-400 text-right tabular-nums shrink-0 whitespace-nowrap">
                                      {formatNum(revenue)} G
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {result.alchemyProductBreakdown.length > 0 && (
                              <div className="space-y-1">
                                <div className="grid grid-cols-[1fr_auto] gap-x-2 items-center">
                                  <span className="font-bold text-xs text-sky-700 dark:text-sky-400 tracking-wide">
                                    보유 연금품
                                  </span>
                                  <span />
                                </div>
                                {result.alchemyProductBreakdown.map(row => (
                                  <div key={row.id} className="grid grid-cols-[1fr_auto] gap-x-2 items-center pl-2">
                                    <span className="text-xs text-slate-700 dark:text-sky-100/85 flex items-center gap-1 min-w-0">
                                      <img
                                        src={cdn(`/img/fisher/t/${row.id}.png`)}
                                        alt={row.name}
                                        className="w-[16px] h-[16px] object-contain [image-rendering:pixelated] shrink-0"
                                      />
                                      <span className="text-[10px] font-bold text-slate-400 dark:text-sky-400/60 shrink-0">
                                        ({row.count})
                                      </span>
                                      <span className="truncate">{row.name}</span>
                                    </span>
                                    <span className="text-xs font-mono font-bold text-sky-700 dark:text-sky-400 text-right tabular-nums shrink-0 whitespace-nowrap">
                                      {formatNum(row.revenue)} G
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {result.pearlBreakdown.length > 0 && (
                              <div className="space-y-1">
                                <div className="grid grid-cols-[1fr_auto] gap-x-2 items-center">
                                  <span className="font-bold text-xs text-violet-700 dark:text-violet-400 tracking-wide">
                                    진주 공예품
                                  </span>
                                  <span />
                                </div>
                                {result.pearlBreakdown.map(row => (
                                  <div key={row.pearl} className="grid grid-cols-[1fr_auto] gap-x-2 items-center pl-2">
                                    <span className="text-xs text-slate-700 dark:text-sky-100/85 flex items-center gap-1 min-w-0">
                                      <img
                                        src={ITEM_IMAGES[row.craftedItem]}
                                        alt={row.craftedItem}
                                        className="w-[16px] h-[16px] object-contain [image-rendering:pixelated] shrink-0"
                                      />
                                      <span className="text-[10px] font-bold text-slate-400 dark:text-sky-400/60 shrink-0">
                                        ({row.count})
                                      </span>
                                      <span className="truncate">{row.craftedItem}</span>
                                    </span>
                                    <span className="text-xs font-mono font-bold text-violet-700 dark:text-violet-400 text-right tabular-nums shrink-0 whitespace-nowrap">
                                      {formatNum(row.revenue)} G
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {result.babyFishBreakdown.length > 0 && (
                              <div className="space-y-1">
                                <div className="grid grid-cols-[1fr_auto] gap-x-2 items-center">
                                  <span className="font-bold text-xs text-emerald-700 dark:text-emerald-400 tracking-wide">
                                    반려 물고기
                                  </span>
                                  <span />
                                </div>
                                {result.babyFishBreakdown.map(row => (
                                  <div key={row.name} className="grid grid-cols-[1fr_auto] gap-x-2 items-center pl-2">
                                    <span className="text-xs text-slate-700 dark:text-sky-100/85 flex items-center gap-1 min-w-0">
                                      <img
                                        src={cdn(row.image)}
                                        alt={row.name}
                                        className="w-[16px] h-[16px] object-contain [image-rendering:pixelated] shrink-0"
                                      />
                                      <span className="text-[10px] font-bold text-slate-400 dark:text-sky-400/60 shrink-0">
                                        ({row.count})
                                      </span>
                                      <span className="truncate">{row.name}</span>
                                    </span>
                                    <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 text-right tabular-nums shrink-0 whitespace-nowrap">
                                      {formatNum(row.revenue)} G
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {boatRevenue && Number(boatRevenue) > 0 && (
                              <div className="space-y-1">
                                <div className="grid grid-cols-[1fr_auto] gap-x-2 items-center">
                                  <span className="font-bold text-xs text-cyan-700 dark:text-cyan-400 tracking-wide">
                                    배 낚시
                                  </span>
                                  <span className="text-xs font-mono font-bold text-cyan-700 dark:text-cyan-400 text-right tabular-nums shrink-0 whitespace-nowrap">
                                    {formatNum(Number(boatRevenue))} G
                                  </span>
                                </div>
                              </div>
                            )}

                            {staminaCost && Number(staminaCost) > 0 && (
                              <div className="space-y-1">
                                <div className="grid grid-cols-[1fr_auto] gap-x-2 items-center">
                                  <span className="font-bold text-xs text-red-700 dark:text-red-500 tracking-wide">
                                    스태미나 구입
                                  </span>
                                  <span className="text-xs font-mono font-bold text-red-700 dark:text-red-500 text-right tabular-nums shrink-0 whitespace-nowrap">
                                    -{formatNum(Number(staminaCost))} G
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>

                    <ReceiptDivider char="=" />

                    <div className="pt-3 pb-1">
                      <div className="flex justify-between items-baseline">
                        <span className="font-black text-sky-900 dark:text-sky-100 text-[11px] tracking-[0.25em] uppercase">
                          {staminaCost && Number(staminaCost) > 0 ? '순 수 익' : '합  계'}
                        </span>
                        <span className="font-mono text-2xl font-black tracking-tight text-teal-700 dark:text-teal-300">
                          {formatNum(result.totalRevenue - Number(staminaCost || 0) + Number(boatRevenue || 0))}
                          <span className="text-xs ml-1 font-bold">G</span>
                        </span>
                      </div>
                    </div>

                    {!hideExpert && (
                      <div className="pb-2 space-y-0.5">
                        {result.craftBonusRevenue > 0 && (
                          <div className="flex justify-between text-[9px] text-slate-500 dark:text-sky-200/70">
                            <span className="tracking-wide whitespace-nowrap">조개 좀 사조개</span>
                            <span className="tabular-nums font-medium whitespace-nowrap text-teal-700 dark:text-teal-300">
                              +{formatNum(result.craftBonusRevenue)} G
                            </span>
                          </div>
                        )}
                        {(() => {
                          const alchemyBonusTotal =
                            (seafoodMode === "alchemy" && alchemyCalcResult ? alchemyCalcResult.alchemyBonusRevenue : 0) +
                            result.alchemyProductBonusRevenue;
                          if (alchemyBonusTotal <= 0) return null;
                          return (
                            <div className="flex justify-between text-[9px] text-slate-500 dark:text-sky-200/70">
                              <span className="tracking-wide whitespace-nowrap">프리미엄 한정가</span>
                              <span className="tabular-nums font-medium whitespace-nowrap text-teal-700 dark:text-teal-300">
                                +{formatNum(alchemyBonusTotal)} G
                              </span>
                            </div>
                          );
                        })()}
                        {result.babyFishBonusRevenue > 0 && (
                          <div className="flex justify-between text-[9px] text-slate-500 dark:text-sky-200/70">
                            <span className="tracking-wide whitespace-nowrap">귀하게 자란 티</span>
                            <span className="tabular-nums font-medium whitespace-nowrap text-teal-700 dark:text-teal-300">
                              +{formatNum(result.babyFishBonusRevenue)} G
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    <ReceiptDivider char="-" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function RevenueHeader() {
  return (
    <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="flex -space-x-2">
          <img
            src={cdn("/img/fisher/seafood/3star_oyster.png")}
            alt="oyster"
            width={36}
            height={36}
            className="object-contain [image-rendering:pixelated]"
          />
          <img
            src={cdn("/img/fisher/crafts/mystery_shell.png")}
            alt="shell"
            width={36}
            height={36}
            className="object-contain [image-rendering:pixelated]"
          />
        </div>
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Fisher Revenue</span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
            수익 계산기
          </h1>
        </div>
      </div>
      <div className="hidden md:flex items-center gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1.5 rounded-full border border-blue-200 dark:border-blue-800">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
          </span>
          자동 저장 중
        </div>
      </div>
    </header>
  );
}

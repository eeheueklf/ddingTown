"use client";


import { cdn } from '@/lib/utils/cdn'
import { RotateCcw, Download, Copy, ExternalLink, EyeOff, Eye } from "lucide-react";
import Link from "next/link";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { toPng, toBlob } from "html-to-image";
import { toast } from "sonner";
import { ORE_TYPES, INGOT_PRICE, SKILL_DATA, type OreType } from "@/lib/data/miner";
import { DEFAULT_MINER_EXPERT_CONFIG, type MinerExpertConfig } from "@/features/(miner)/miner/setting/hooks/useMinerSimulator";
import { GEM_TYPES, ORE_COLORS, type GemOreType } from "@/lib/data/miner_gem";
import { FLUORESCENT_RECIPES, FLUORESCENT_SPECIAL_BLOCK_KEYS, ITEM_IMAGES, GRADE_STYLES } from "@/lib/data/miner_fluorescent";
import { LIFESTONE_RECIPES, LIFESTONE_MATERIAL_MAP, type LifestoneMaterialId } from "@/lib/data/miner_lifestone";
import { StackInput } from "@/shared/components/stack-input";
import { useGamePrices } from "@/shared/hooks/use-game-prices";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { cn, fmtQty } from "@/lib/utils/format";
import { useMiningRevenueCalculator } from "../hooks/use-mining-revenue-calculator";

type TabValue = "drops" | "gem-craft" | "ingot" | "fluorescent" | "misc";

const TABS = [
  { value: "drops", label: "채광 드랍", active: "bg-amber-500/10 shadow-sm text-amber-600 dark:text-amber-400 border border-amber-500/25", dot: "bg-amber-500" },
  { value: "gem-craft", label: "세공품", active: "bg-violet-500/10 shadow-sm text-violet-500 border border-violet-500/25", dot: "bg-violet-500" },
  { value: "ingot", label: "주괴", active: "bg-rose-500/10 shadow-sm text-rose-500 border border-rose-500/25", dot: "bg-rose-500" },
  { value: "fluorescent", label: "형광 제련품", active: "bg-emerald-500/10 shadow-sm text-emerald-600 dark:text-emerald-400 border border-emerald-500/25", dot: "bg-emerald-500" },
  { value: "misc", label: "기타", active: "bg-slate-500/10 shadow-sm text-slate-500 border border-slate-500/25", dot: "bg-slate-500" },
] as const;
import {
  getGemsByOre,
  getGemNormalAvgPrice,
  ORE_LABEL,
  ORE_IMAGE,
  GEODE_IMAGE,
  INGOT_IMAGE,
  NAV_POINT_IMAGE,
  SKILL_PULSE_IMAGE,
  ORES_PER_INGOT,
  INGOT_PROC_ITEMS,
} from "../lib/calculate-mining-revenue";

const ORE_OPTIONS: OreType[] = ["corum", "leaftone", "serent"];

function formatNum(n: number) {
  return Math.round(n).toLocaleString();
}


function skillEffect(data: { effect: number }[], level: number) {
  if (level <= 0) return 0;
  return data[Math.min(level, data.length) - 1]?.effect ?? 0;
}

function ExpertBadge({
  icon, name, level, bonusPct, unit = "%",
}: { icon: string; name: string; level: number; bonusPct: number; unit?: string }) {
  return (
    <div className="flex items-center justify-between pb-3 border-b border-border">
      <div className="flex items-center gap-2">
        <img src={cdn(icon)} alt={name} className="w-5 h-5 object-contain [image-rendering:pixelated]" />
        <span className="text-[11px] text-muted-foreground">{name}</span>
        <span className="text-[11px] font-bold text-foreground">Lv.{level}</span>
        {bonusPct > 0 ? (
          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">+{bonusPct}{unit}</span>
        ) : (
          <span className="text-[10px] text-muted-foreground/50">미적용</span>
        )}
      </div>
      <Link
        href="/miner/setting"
        prefetch={false}
        className="flex items-center gap-1 text-[10px] text-primary hover:underline font-medium shrink-0"
      >
        <ExternalLink className="w-2.5 h-2.5" />
        채광 세팅
      </Link>
    </div>
  );
}

export function MiningRevenueClient() {
  const {
    targetOre,
    setTargetOre,
    oreCount,
    setOreCount,
    extraIngotCount,
    setExtraIngotCount,
    geodeCount,
    setGeodeCount,
    navPoints,
    setNavPoints,
    skillPulseCount,
    setSkillPulseCount,
    staminaUsed,
    setStaminaUsed,
    staminaCost,
    setStaminaCost,
    prices,
    effectivePrices,
    updatePrice,
    gemCraftCounts,
    gemCraftPrices,
    updateGemCraftCount,
    updateGemCraftPrice,
    selectedGems,
    toggleGem,
    selectAllGems,
    clearAllGems,
    ingotProcCounts,
    ingotProcPrices,
    updateIngotProcCount,
    updateIngotProcPrice,
    fluorescentCounts,
    updateFluorescentCount,
    fluorescentMaterialPrices,
    updateFluorescentMaterialPrice,
    result,
    resetDrops,
    resetGemCraft,
    resetIngot,
    resetFluorescent,
    resetMisc,
  } = useMiningRevenueCalculator();

  const [activeTab, setActiveTab] = useLocalStorage<TabValue>(
    STORAGE_KEYS.MINER_REVENUE_ACTIVE_TAB, "drops",
  );

  const resetCurrentTab = () => {
    if (activeTab === "drops") resetDrops();
    else if (activeTab === "gem-craft") resetGemCraft();
    else if (activeTab === "ingot") resetIngot();
    else if (activeTab === "fluorescent") resetFluorescent();
    else if (activeTab === "misc") resetMisc();
  };

  const [hideExpert, setHideExpert] = useLocalStorage<boolean>(
    STORAGE_KEYS.MINER_REVENUE_HIDE_EXPERT, false,
  );

  const [expertConfig] = useLocalStorage<MinerExpertConfig>(
    STORAGE_KEYS.MINER_EXPERT_CONFIG, DEFAULT_MINER_EXPERT_CONFIG,
  );
  const dazzleBonus = skillEffect(SKILL_DATA.DAZZLE, expertConfig.dazzle);
  const preciousPriceBonus = skillEffect(SKILL_DATA.PRECIOUS_PRICE, expertConfig.preciousPrice);
  const gemGodBonus = skillEffect(SKILL_DATA.GEM_GOD, expertConfig.gemGod);
  const fluorescentPaintingBonus = skillEffect(SKILL_DATA.FLUORESCENT_PAINTING, expertConfig.fluorescentPainting);

  const gamePrices = useGamePrices();
  const ingotProcPlaceholders: Record<string, number> = {
    lifestoneLow: gamePrices.lifestoneLow,
    lifestoneMid: gamePrices.lifestoneMid,
    lifestoneHigh: gamePrices.lifestoneHigh,
    abilityStone: gamePrices.abilityStonePrice,
  };

  const receiptRef = useRef<HTMLDivElement>(null);
  const [isSavingImage, setIsSavingImage] = useState(false);
  const [isCopyingImage, setIsCopyingImage] = useState(false);
  const [receiptDate, setReceiptDate] = useState("");
  const [receiptNo, setReceiptNo] = useState("");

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
      a.download = `채광수익영수증_${receiptNo || "ddingtown"}.png`;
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

  const oreInfo = ORE_TYPES[targetOre];
  const gemsForOre = useMemo(() => getGemsByOre(targetOre), [targetOre]);
  const selectedGemObjs = useMemo(
    () => GEM_TYPES.filter(g => selectedGems.includes(g.id)),
    [selectedGems],
  );
  const headerGemImage = selectedGemObjs[0]?.gemImage ?? gemsForOre[0]?.gemImage ?? cdn("/img/miner/geode_gem/gem1_1.png");
  const headerProductImage = selectedGemObjs[0]?.productImage ?? gemsForOre[0]?.productImage ?? cdn("/img/miner/luxury/luxury1_3.png");
  const gemsByOreGroup = useMemo(() => {
    const groups: Record<GemOreType, typeof GEM_TYPES> = { corum: [], leaftone: [], serent: [] };
    for (const gem of GEM_TYPES) groups[gem.oreType].push(gem);
    return groups;
  }, []);

  const hasFluorescentMaterialData = result.fluorescentBreakdown.length > 0;

  const INGOT_PROC_ID_TO_LIFESTONE: Record<string, LifestoneMaterialId> = {
    lifestoneLow: "lifestone_low",
    lifestoneMid: "lifestone_mid",
    lifestoneHigh: "lifestone_high",
    abilityStone: "ability_stone",
  };

  const hasIngotMaterialData = INGOT_PROC_ITEMS.some(item => (ingotProcCounts[item.id] ?? 0) > 0);

  const hasDropsBreakdown =
    oreCount > 0 || extraIngotCount > 0 || geodeCount > 0 || navPoints > 0 || skillPulseCount > 0;

  const hasAnyBreakdown =
    hasDropsBreakdown ||
    result.gemCraftBreakdown.length > 0 ||
    result.ingotProcBreakdown.length > 0 ||
    result.fluorescentBreakdown.length > 0;

  const preciousPriceBonusRevenue = Math.floor((result.gemCraftRevenue * preciousPriceBonus) / 100);
  const dazzleBonusRevenue = Math.floor((result.geodeRevenue * dazzleBonus) / 100);
  const fluorescentBonusRevenue = Math.floor((result.fluorescentRevenue * fluorescentPaintingBonus) / 100);
  const totalBonusRevenue = preciousPriceBonusRevenue + dazzleBonusRevenue + fluorescentBonusRevenue;

  return (
    <div className="space-y-6">
      <MiningRevenueHeader gemImage={headerGemImage} productImage={headerProductImage} />
      <div className="flex flex-col lg:flex-row gap-6 items-start">

        {/* Left: input forms */}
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
                    ? "text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300"
                    : "text-muted-foreground hover:text-foreground",
                )}
                title={hideExpert ? "전문가 보너스를 별도 표시" : "전문가 보너스를 합산 표시"}
              >
                {hideExpert ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                {hideExpert ? "전문가 표시" : "전문가 숨기기"}
              </button>
              <button
                onClick={resetCurrentTab}
                className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                초기화
              </button>
            </div>
          </div>

          <section className="bg-card p-5 rounded-2xl shadow-sm border border-border space-y-5">

            {activeTab === "drops" && (
              <div className="space-y-3">
                <ExpertBadge
                  icon="/img/miner/expert/skill_mining_9.png"
                  name="반짝반짝 눈이부셔"
                  level={expertConfig.dazzle}
                  bonusPct={dazzleBonus}
                />
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h2 className="text-sm font-bold text-foreground">채광 드랍</h2>
                  <div className="inline-flex rounded-lg border border-border overflow-hidden">
                    {ORE_OPTIONS.map(ore => {
                      const isSelected = targetOre === ore;
                      const colors = ORE_COLORS[ore];
                      return (
                        <button
                          key={ore}
                          onClick={() => setTargetOre(ore)}
                          className={cn(
                            "px-3 py-1 text-[11px] font-semibold transition-colors",
                            isSelected
                              ? colors.selected
                              : `bg-card text-muted-foreground ${colors.unselected}`,
                          )}
                        >
                          {ORE_TYPES[ore].name}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <NumberInputRow
                  label={`${oreInfo.name} 광석`}
                  image={ORE_IMAGE[targetOre]}
                  value={oreCount}
                  onChange={setOreCount}
                  unit="개"
                  stackInput
                />
                <NumberInputRow
                  label={`추가 ${oreInfo.name} 주괴`}
                  image={INGOT_IMAGE[targetOre]}
                  value={extraIngotCount}
                  onChange={setExtraIngotCount}
                  unitPrice={prices.ore}
                  onPriceChange={v => updatePrice("ore", v)}
                  pricePlaceholder={String(INGOT_PRICE)}
                  showPrice
                  unit="개"
                />
                <NumberInputRow
                  label={oreInfo.gemName}
                  image={GEODE_IMAGE[targetOre]}
                  value={geodeCount}
                  onChange={setGeodeCount}
                  unit="개"
                />
                <NumberInputRow
                  label="항해 포인트"
                  image={NAV_POINT_IMAGE}
                  value={navPoints}
                  onChange={setNavPoints}
                  unitPrice={prices.navPoint}
                  onPriceChange={v => updatePrice("navPoint", v)}
                  pricePlaceholder="0"
                  showPrice
                  unit="pt"
                  hint="100pt 당 골드"
                />
                <NumberInputRow
                  label="스킬 펄스"
                  image={SKILL_PULSE_IMAGE}
                  value={skillPulseCount}
                  onChange={setSkillPulseCount}
                  unit="개"
                />
              </div>
            )}

            {activeTab === "gem-craft" && (
              <div className="space-y-4">
                <ExpertBadge
                  icon="/img/miner/expert/skill_mining_13.png"
                  name="귀하신 몸값"
                  level={expertConfig.preciousPrice}
                  bonusPct={preciousPriceBonus}
                />
                <ExpertBadge
                  icon="/img/miner/expert/skill_mining_18.png"
                  name="세공의 신"
                  level={expertConfig.gemGod}
                  bonusPct={gemGodBonus}
                />
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-foreground">세공품 정산</h2>
                    {selectedGems.length > 0 && (
                      <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-1.5 py-0.5 rounded-full">
                        {selectedGems.length}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={selectAllGems}
                      className="text-[10px] px-2 py-0.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                    >
                      전체 선택
                    </button>
                    <button
                      onClick={clearAllGems}
                      className="text-[10px] px-2 py-0.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                    >
                      전체 해제
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {(ORE_OPTIONS as GemOreType[]).map(ore => (
                    <div key={ore} className="flex items-start gap-2">
                      <span className={cn(
                        "shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded border mt-0.5",
                        ORE_COLORS[ore].accent,
                        ORE_COLORS[ore].border,
                      )}>
                        {ORE_TYPES[ore].name}
                      </span>
                      <div className="flex flex-wrap gap-1.5 flex-1">
                        {gemsByOreGroup[ore].map(gem => {
                          const selected = selectedGems.includes(gem.id);
                          return (
                            <button
                              key={gem.id}
                              onClick={() => toggleGem(gem.id)}
                              className={cn(
                                "flex items-center gap-1 pl-1 pr-2 py-0.5 rounded-md text-[11px] border transition-all",
                                selected
                                  ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-600 text-emerald-700 dark:text-emerald-300 font-semibold"
                                  : "bg-transparent border-border text-muted-foreground hover:bg-muted",
                              )}
                            >
                              <img
                                src={gem.productImage}
                                alt={gem.name}
                                width={18}
                                height={18}
                                className="object-contain [image-rendering:pixelated]"
                              />
                              {gem.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {selectedGemObjs.length === 0 ? (
                  <p className="text-[11px] text-muted-foreground text-center py-3 border border-dashed border-border rounded-lg">
                    세공할 귀중품을 선택해주세요.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedGemObjs.map(gem => {
                      const counts = gemCraftCounts[gem.id] ?? { normal: 0, mythic: 0 };
                      const pricesOfGem = gemCraftPrices[gem.id] ?? { mythic: 0 };
                      return (
                        <div
                          key={gem.id}
                          className="bg-background border border-border rounded-lg p-3 space-y-2"
                        >
                          <div className="flex items-center gap-2">
                            <img
                              src={gem.productImage}
                              alt={gem.productName}
                              width={22}
                              height={22}
                              className="object-contain [image-rendering:pixelated]"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-bold text-foreground truncate leading-tight">{gem.productName}</div>
                              <div className="text-[10px] text-muted-foreground">{gem.name}</div>
                            </div>
                            <button
                              onClick={() => toggleGem(gem.id)}
                              className="text-[10px] text-muted-foreground hover:text-foreground px-1.5 py-0.5 rounded hover:bg-muted transition-colors"
                              aria-label="제거"
                            >
                              ×
                            </button>
                          </div>
                          {(() => {
                            const normalAvg = getGemNormalAvgPrice(gem.id);
                            const normalAuto = Math.floor(counts.normal * normalAvg);
                            return (
                              <div className="grid grid-cols-[40px_1fr_1fr] gap-2 items-center">
                                <span className="text-[10px] font-semibold text-muted-foreground text-center">일반</span>
                                <LabeledNumberInput
                                  value={counts.normal}
                                  onChange={v => updateGemCraftCount(gem.id, "normal", v)}
                                  suffix="개"
                                  placeholder="0"
                                />
                                <LabeledNumberInput
                                  value={pricesOfGem.normal ?? 0}
                                  onChange={v => updateGemCraftPrice(gem.id, "normal", v)}
                                  suffix="G"
                                  placeholder={normalAuto ? normalAuto.toLocaleString() : "총 골드"}
                                />
                              </div>
                            );
                          })()}
                          <div className="grid grid-cols-[40px_1fr_1fr] gap-2 items-center">
                            <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 text-center">탁월한</span>
                            <LabeledNumberInput
                              value={counts.mythic}
                              onChange={v => updateGemCraftCount(gem.id, "mythic", v)}
                              suffix="개"
                              placeholder="0"
                            />
                            <LabeledNumberInput
                              value={pricesOfGem.mythic}
                              onChange={v => updateGemCraftPrice(gem.id, "mythic", v)}
                              suffix="G"
                              placeholder="총 골드"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === "ingot" && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-foreground">주괴 가공</span>
                </div>
                {INGOT_PROC_ITEMS.map(item => (
                  <NumberInputRow
                    key={item.id}
                    label={item.name}
                    image={item.image}
                    value={ingotProcCounts[item.id] ?? 0}
                    onChange={v => updateIngotProcCount(item.id, v)}
                    unitPrice={ingotProcPrices[item.id] ?? 0}
                    onPriceChange={v => updateIngotProcPrice(item.id, v)}
                    pricePlaceholder={String(ingotProcPlaceholders[item.id] ?? 0)}
                    showPrice
                    unit="개"
                  />
                ))}
              </div>
            )}

            {activeTab === "fluorescent" && (
              <div className="space-y-3">
                <ExpertBadge
                  icon="/img/miner/expert/skill_mining_21.png"
                  name="내가그린형광그림"
                  level={expertConfig.fluorescentPainting}
                  bonusPct={fluorescentPaintingBonus}
                />
                <div className="space-y-2 pb-3 border-b border-border/60">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="text-sm font-bold text-foreground">특수광물 블록 구입가</h2>
                    <span className="text-[10px] text-muted-foreground">순수익에서 차감</span>
                  </div>
                  {FLUORESCENT_SPECIAL_BLOCK_KEYS.map(key => (
                    <div key={key} className="grid grid-cols-[110px_1fr_24px] gap-2 items-center">
                      <span className="text-xs font-medium text-foreground truncate flex items-center gap-1.5">
                        <img
                          src={ITEM_IMAGES[key]}
                          alt={key}
                          width={18}
                          height={18}
                          className="object-contain [image-rendering:pixelated] shrink-0"
                        />
                        <span className="truncate">{key}</span>
                      </span>
                      <input
                        type="number"
                        min={0}
                        placeholder="0"
                        value={fluorescentMaterialPrices[key] || ""}
                        onChange={e => updateFluorescentMaterialPrice(key, Math.max(0, Number(e.target.value)))}
                        className="w-full h-9 px-2 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                      <span className="text-[10px] text-muted-foreground text-center">G</span>
                    </div>
                  ))}
                </div>
                <h2 className="text-sm font-bold text-foreground">형광 제련품 정산</h2>
                {FLUORESCENT_RECIPES.map(recipe => {
                  const gs = GRADE_STYLES[recipe.grade];
                  return (
                    <div key={recipe.id} className="flex items-center gap-2">
                      <img
                        src={ITEM_IMAGES[recipe.name]}
                        alt={recipe.name}
                        width={26}
                        height={26}
                        className="object-contain [image-rendering:pixelated] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold truncate">{recipe.name}</div>
                        <div className={`text-[9px] font-bold ${gs.text}`}>{gs.label}</div>
                      </div>
                      <div className="w-24 shrink-0">
                        <input
                          type="number"
                          min={0}
                          placeholder="0"
                          value={fluorescentCounts[recipe.id] || ""}
                          onChange={e => updateFluorescentCount(recipe.id, Math.max(0, Number(e.target.value)))}
                          className="w-full text-center text-sm p-1.5 bg-muted/50 border border-border rounded-md focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === "misc" && (
              <div>
                <h2 className="text-sm font-bold text-foreground mb-4">기타 기록</h2>
                <div className="space-y-2">
                  <div className="grid grid-cols-[1fr_88px_40px] gap-3 items-center">
                    <span className="text-xs font-medium text-foreground">오늘 사용한 스태미나</span>
                    <input
                      type="number"
                      min={3000}
                      max={9000}
                      placeholder="0"
                      value={staminaUsed || ""}
                      onChange={e => setStaminaUsed(Math.max(0, Number(e.target.value)))}
                      className="w-full h-9 px-2 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <span className="text-[10px] text-muted-foreground" />
                  </div>
                  <div className="grid grid-cols-[1fr_88px_40px] gap-3 items-center">
                    <span className="text-xs font-medium text-foreground">스태미나 구입</span>
                    <input
                      type="number"
                      min={0}
                      placeholder="0"
                      value={staminaCost || ""}
                      onChange={e => setStaminaCost(Math.max(0, Number(e.target.value)))}
                      className="w-full h-9 px-2 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <span className="text-[10px] text-muted-foreground">G</span>
                  </div>
                </div>
              </div>
            )}
          </section>

          {activeTab === "ingot" && hasIngotMaterialData && (
            <section className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-border">
                <h3 className="text-sm font-bold">총 필요 재료</h3>
              </div>
              <div>
                {INGOT_PROC_ITEMS.filter(item => (ingotProcCounts[item.id] ?? 0) > 0).map((item, gi) => {
                  const count = ingotProcCounts[item.id] ?? 0;
                  const lifestoneId = INGOT_PROC_ID_TO_LIFESTONE[item.id];
                  const recipe = LIFESTONE_RECIPES.find(r => r.output === lifestoneId);
                  if (!recipe) return null;
                  return (
                    <div key={item.id} className={cn(gi > 0 && "border-t-2 border-border/60")}>
                      <div className="px-5 py-2 bg-muted/20 border-b border-border/40">
                        <div className="flex items-center gap-2 flex-wrap">
                          <img src={item.image} alt={item.name} width={16} height={16} className="[image-rendering:pixelated] shrink-0" />
                          <span className="text-[11px] font-bold text-foreground">{item.name}</span>
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded border text-rose-500 bg-rose-500/10 border-rose-500/20">
                            {count}개
                          </span>
                        </div>
                      </div>
                      <div className="px-5 py-3 flex flex-wrap gap-1.5">
                        {recipe.materials.map(mat => {
                          const matDef = LIFESTONE_MATERIAL_MAP[mat.id];
                          return (
                            <div key={mat.id} className="text-xs px-2.5 py-1.5 rounded-md bg-muted/50 border border-border text-foreground flex items-center gap-1.5">
                              {matDef?.image ? (
                                <img src={matDef.image} alt={matDef.name} width={16} height={16} className="[image-rendering:pixelated] shrink-0" />
                              ) : (
                                <div className="w-4 h-4 shrink-0 rounded bg-muted/50 border border-border/40" />
                              )}
                              <span>{matDef?.name ?? mat.id}</span>
                              <span className="font-black text-[10px] px-1.5 py-0.5 bg-foreground/10 rounded text-foreground ml-1">
                                {fmtQty(mat.amount * count)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {activeTab === "fluorescent" && hasFluorescentMaterialData && (
            <section className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-border">
                <h3 className="text-sm font-bold">총 필요 재료</h3>
              </div>
              <div>
                {FLUORESCENT_RECIPES.filter(recipe => (fluorescentCounts[recipe.id] ?? 0) > 0).map((recipe, gi) => {
                  const count = fluorescentCounts[recipe.id] ?? 0;
                  const gs = GRADE_STYLES[recipe.grade];
                  return (
                    <div key={recipe.id} className={cn(gi > 0 && "border-t-2 border-border/60")}>
                      <div className="px-5 py-2 bg-muted/20 border-b border-border/40">
                        <div className="flex items-center gap-2 flex-wrap">
                          <img src={ITEM_IMAGES[recipe.cube]} alt={recipe.cube} width={16} height={16} className="[image-rendering:pixelated] shrink-0" />
                          <span className="text-[11px] font-bold text-foreground">{recipe.cube}</span>
                          <span className="text-muted-foreground/50 text-[10px]">→</span>
                          <img src={ITEM_IMAGES[recipe.name]} alt={recipe.name} width={16} height={16} className="[image-rendering:pixelated] shrink-0" />
                          <span className="text-[10px] text-muted-foreground">{recipe.name}</span>
                          <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded border", gs.text, gs.bg, gs.border)}>
                            {gs.label} {count}개
                          </span>
                        </div>
                      </div>
                      <div className="px-5 py-3 flex flex-wrap gap-1.5">
                        {Object.entries(recipe.materials).map(([mat, qty]) => (
                          <div key={mat} className="text-xs px-2.5 py-1.5 rounded-md bg-muted/50 border border-border text-foreground flex items-center gap-1.5">
                            {ITEM_IMAGES[mat] ? (
                              <img src={ITEM_IMAGES[mat]} alt={mat} width={16} height={16} className="[image-rendering:pixelated] shrink-0" />
                            ) : (
                              <div className="w-4 h-4 shrink-0 rounded bg-muted/50 border border-border/40" />
                            )}
                            <span>{mat}</span>
                            <span className="font-black text-[10px] px-1.5 py-0.5 bg-foreground/10 rounded text-foreground ml-1">
                              {fmtQty(qty * count)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Right: receipt sticky */}
        <div className="w-full lg:w-[430px] shrink-0 lg:sticky lg:top-6 space-y-3">
          <div className="flex items-center gap-1.5 flex-wrap">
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
            <div
              className="w-full bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-pink-500/10 dark:from-indigo-950/30 dark:to-purple-950/20 p-6 md:p-10 rounded-3xl border border-border/80 shadow-md flex justify-center"
            >              <div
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
                  {staminaUsed > 0 && (
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                      스태미나: {staminaUsed.toLocaleString()}
                    </p>
                  )}
                </div>

                <div className="flex-1 space-y-4 font-mono text-xs mb-6">
                  <div className="grid grid-cols-[1fr_52px_82px] gap-2 font-bold text-slate-500 dark:text-slate-300 border-b border-slate-200 dark:border-slate-600 pb-1.5">
                    <span>품목</span>
                    <span className="text-right">수량</span>
                    <span className="text-right">금액</span>
                  </div>

                  {!hasAnyBreakdown ? (
                    <div className="text-center py-10 text-slate-400 dark:text-slate-500 italic">
                      정산할 내역이 없습니다.<br />수량을 입력해주세요.
                    </div>
                  ) : (
                    <>
                      {(oreCount > 0 || extraIngotCount > 0 || geodeCount > 0) && (
                        <div className="space-y-2">
                          <div className="text-[10px] font-bold text-amber-600 dark:text-amber-400 tracking-wider">
                            [채광 드랍]
                          </div>
                          {oreCount > 0 && (
                            <BreakdownRow
                              label={`${oreInfo.name} 광석`}
                              count={oreCount}
                              image={ORE_IMAGE[targetOre]}
                            />
                          )}
                          {result.ingotCount > 0 && (
                            <BreakdownRow
                              label={`${oreInfo.name} 주괴`}
                              count={result.ingotCount}
                              revenue={result.oreRevenue}
                              image={INGOT_IMAGE[targetOre]}
                            />
                          )}
                          {geodeCount > 0 && (
                            <BreakdownRow
                              label={oreInfo.gemName}
                              count={geodeCount}
                              revenue={result.geodeRevenue + (hideExpert ? dazzleBonusRevenue : 0)}
                              image={GEODE_IMAGE[targetOre]}
                            />
                          )}
                        </div>
                      )}

                      {(navPoints > 0 || skillPulseCount > 0) && (
                        <div className="space-y-2">
                          <div className="text-[10px] font-bold text-blue-600 dark:text-blue-400 tracking-wider">
                            [항해 / 스킬]
                          </div>
                          {navPoints > 0 && (
                            <BreakdownRow
                              label="항해 포인트"
                              count={navPoints}
                              revenue={result.navPointRevenue > 0 ? result.navPointRevenue : undefined}
                              image={NAV_POINT_IMAGE}
                              accent="blue"
                            />
                          )}
                          {skillPulseCount > 0 && (
                            <BreakdownRow
                              label="스킬 펄스"
                              count={skillPulseCount}
                              image={SKILL_PULSE_IMAGE}
                              accent="blue"
                            />
                          )}
                        </div>
                      )}

                      {result.gemCraftBreakdown.length > 0 && (
                        <div
                          className={cn(
                            "space-y-2",
                            hasDropsBreakdown &&
                            "pt-3 border-t border-dashed border-slate-300 dark:border-slate-600",
                          )}
                        >
                          <div className="text-[10px] font-bold text-violet-500 dark:text-violet-400 tracking-wider">
                            [세공품 정산 내역]
                          </div>
                          {result.gemCraftBreakdown.map(row => {
                            const normalBonus = hideExpert
                              ? Math.floor((row.normalRevenue * preciousPriceBonus) / 100)
                              : 0;
                            const mythicBonus = hideExpert
                              ? Math.floor((row.mythicRevenue * preciousPriceBonus) / 100)
                              : 0;
                            return (
                              <div key={row.gemId} className="space-y-2">
                                {(row.normalCount > 0 || row.normalRevenue > 0) && (
                                  <BreakdownRow
                                    label={row.productName}
                                    count={row.normalCount}
                                    revenue={row.normalRevenue + normalBonus}
                                    image={row.productImage}
                                    accent="violet"
                                  />
                                )}
                                {(row.mythicCount > 0 || row.mythicRevenue > 0) && (
                                  <BreakdownRow
                                    label={`탁월한 ${row.productName}`}
                                    count={row.mythicCount}
                                    revenue={row.mythicRevenue + mythicBonus}
                                    image={row.mythicProductImage}
                                    accent="amber"
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {result.ingotProcBreakdown.length > 0 && (
                        <div
                          className={cn(
                            "space-y-2",
                            (hasDropsBreakdown || result.gemCraftBreakdown.length > 0) &&
                            "pt-3 border-t border-dashed border-slate-300 dark:border-slate-600",
                          )}
                        >
                          <div className="text-[10px] font-bold text-rose-500 dark:text-rose-400 tracking-wider">
                            [주괴 가공 내역]
                          </div>
                          {result.ingotProcBreakdown.map(row => (
                            <BreakdownRow
                              key={row.id}
                              label={row.name}
                              count={row.count}
                              revenue={row.revenue}
                              image={row.image}
                              accent="rose"
                            />
                          ))}
                        </div>
                      )}

                      {result.fluorescentBreakdown.length > 0 && (
                        <div
                          className={cn(
                            "space-y-2",
                            (hasDropsBreakdown || result.gemCraftBreakdown.length > 0 || result.ingotProcBreakdown.length > 0) &&
                            "pt-3 border-t border-dashed border-slate-300 dark:border-slate-600",
                          )}
                        >
                          <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 tracking-wider">
                            [형광 제련품]
                          </div>
                          {result.fluorescentBreakdown.map(row => {
                            const rowBonus = hideExpert ? Math.floor((row.revenue * fluorescentPaintingBonus) / 100) : 0;
                            return (
                              <BreakdownRow
                                key={row.id}
                                label={row.name}
                                count={row.count}
                                revenue={row.revenue + rowBonus}
                                image={row.image}
                                accent="emerald"
                              />
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="border-t border-dashed border-slate-300 dark:border-slate-600 pt-4 space-y-1.5 font-mono text-xs">
                  {result.oreRevenue > 0 && (
                    <SummaryRow label={`주괴 판매가`} value={result.oreRevenue} />
                  )}
                  {geodeCount > 0 && (
                    <SummaryRow
                      label={`정동석 판매가`}
                      value={result.geodeRevenue + (hideExpert ? dazzleBonusRevenue : 0)}
                    />
                  )}
                  {!hideExpert && dazzleBonusRevenue > 0 && (
                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                      <span>반짝반짝 눈이부셔</span>
                      <span className="font-bold text-amber-600 dark:text-amber-400">+{formatNum(dazzleBonusRevenue)} G</span>
                    </div>
                  )}
                  {result.navPointRevenue > 0 && (
                    <SummaryRow label="항해 포인트" value={result.navPointRevenue} />
                  )}
                  {result.gemCraftRevenue > 0 && (
                    <SummaryRow
                      label="세공품 판매가"
                      value={result.gemCraftRevenue + (hideExpert ? preciousPriceBonusRevenue : 0)}
                      highlight
                    />
                  )}
                  {!hideExpert && preciousPriceBonusRevenue > 0 && (
                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                      <span>귀하신 몸값</span>
                      <span className="font-bold text-amber-600 dark:text-amber-400">+{formatNum(preciousPriceBonusRevenue)} G</span>
                    </div>
                  )}
                  {result.ingotProcRevenue > 0 && (
                    <SummaryRow label="주괴 가공" value={result.ingotProcRevenue} />
                  )}
                  {result.fluorescentRevenue > 0 && (
                    <SummaryRow
                      label="형광 제련품"
                      value={result.fluorescentRevenue + (hideExpert ? fluorescentBonusRevenue : 0)}
                      highlight
                    />
                  )}
                  {!hideExpert && fluorescentBonusRevenue > 0 && (
                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                      <span>내가그린형광그림</span>
                      <span className="font-bold text-amber-600 dark:text-amber-400">+{formatNum(fluorescentBonusRevenue)} G</span>
                    </div>
                  )}
                  {result.fluorescentMaterialCost > 0 && (
                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                      <span>형광 특수광물 구입</span>
                      <span className="font-bold text-red-500 dark:text-red-400">-{formatNum(result.fluorescentMaterialCost)} G</span>
                    </div>
                  )}
                  {staminaCost > 0 && (
                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                      <span>스태미나 구입</span>
                      <span className="font-bold text-red-500 dark:text-red-400">-{formatNum(staminaCost)} G</span>
                    </div>
                  )}
                  <div className="border-t border-double border-slate-400 dark:border-slate-500 pt-4 mt-3 flex justify-between items-baseline">
                    <span className="font-black text-slate-900 dark:text-white text-sm">최종 수익</span>
                    <span className="font-mono text-2xl md:text-3xl font-black tracking-tight text-amber-600 dark:text-amber-400">
                      {formatNum(result.totalRevenue + totalBonusRevenue - staminaCost)}
                      <span className="text-xs ml-1 font-bold">G</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MiningRevenueHeader({ gemImage, productImage }: { gemImage: string; productImage: string }) {
  return (
    <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="flex -space-x-2">
          <img
            src={gemImage}
            alt="geode"
            width={36}
            height={36}
            className="object-contain [image-rendering:pixelated]"
          />
          <img
            src={productImage}
            alt="luxury"
            width={36}
            height={36}
            className="object-contain [image-rendering:pixelated]"
          />
        </div>
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Miner Revenue</span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
            수익 계산기
          </h1>
        </div>
      </div>
      <div className="hidden md:flex items-center gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1.5 rounded-full border border-amber-200 dark:border-amber-800">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
          </span>
          자동 저장 중
        </div>
      </div>
    </header>
  );
}


function NumberInputRow({
  label,
  image,
  value,
  onChange,
  unitPrice,
  onPriceChange,
  pricePlaceholder,
  showPrice = false,
  unit,
  hint,
  prefix,
  indent = false,
  readOnly = false,
  priceReadOnly = false,
  stackInput = false,
}: {
  label: string;
  image?: string;
  value: number;
  onChange: (v: number) => void;
  unitPrice?: number;
  onPriceChange?: (v: number) => void;
  pricePlaceholder?: string;
  showPrice?: boolean;
  unit?: string;
  hint?: string;
  prefix?: string;
  indent?: boolean;
  readOnly?: boolean;
  priceReadOnly?: boolean;
  stackInput?: boolean;
}) {
  return (
    <div className={cn("space-y-1", indent && "pl-3")}>
      <div
        className={cn(
          "grid gap-2 items-center",
          showPrice ? "grid-cols-[110px_1fr_24px_1fr_24px]" : "grid-cols-[110px_1fr_24px]",
        )}
      >
        <span className="text-xs font-medium text-foreground truncate flex items-center gap-1.5">
          {prefix && (
            <span className="text-muted-foreground font-mono shrink-0">{prefix}</span>
          )}
          {image && (
            <img
              src={image}
              alt={label}
              width={18}
              height={18}
              className="object-contain [image-rendering:pixelated] shrink-0"
            />
          )}
          <span className="truncate">{label}</span>
        </span>
        {stackInput ? (
          <StackInput value={value} onChange={onChange} />
        ) : (
          <input
            type="number"
            min={0}
            placeholder="0"
            value={value || ""}
            readOnly={readOnly}
            onChange={e => onChange(Math.max(0, Number(e.target.value)))}
            className={cn(
              "w-full h-9 px-2 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring",
              readOnly && "bg-muted text-muted-foreground cursor-not-allowed focus:ring-0",
            )}
          />
        )}
        <span className="text-[10px] text-muted-foreground text-center">{unit ?? ""}</span>
        {showPrice && onPriceChange && (
          <>
            <input
              type="number"
              min={0}
              placeholder={pricePlaceholder ?? "0"}
              value={unitPrice || ""}
              readOnly={priceReadOnly}
              onChange={e => onPriceChange(Math.max(0, Number(e.target.value)))}
              className={cn(
                "w-full h-9 px-2 rounded-md text-sm font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring",
                priceReadOnly && "bg-muted text-muted-foreground cursor-not-allowed focus:ring-0",
              )}
            />
            <span className="text-[10px] text-muted-foreground text-center">G</span>
          </>
        )}
      </div>
      {hint && <p className="text-[10px] text-muted-foreground pl-[118px]">{hint}</p>}
    </div>
  );
}

function LabeledNumberInput({
  value,
  onChange,
  suffix,
  placeholder,
}: {
  value: number;
  onChange: (v: number) => void;
  suffix: string;
  placeholder?: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <input
        type="number"
        min={0}
        placeholder={placeholder ?? "0"}
        value={value || ""}
        onChange={e => onChange(Math.max(0, Number(e.target.value)))}
        className="w-full h-8 px-2 rounded-md text-xs font-mono text-center bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      />
      <span className="text-[10px] text-muted-foreground shrink-0">{suffix}</span>
    </div>
  );
}

function BreakdownRow({
  label,
  count,
  revenue,
  image,
  accent = "amber",
  prefix,
  indent = false,
}: {
  label: string;
  count: number;
  revenue?: number;
  image?: string;
  accent?: "amber" | "blue" | "violet" | "rose" | "emerald";
  prefix?: string;
  indent?: boolean;
}) {
  const accentClass = {
    amber: "text-amber-600 dark:text-amber-400",
    blue: "text-blue-600 dark:text-blue-400",
    violet: "text-violet-600 dark:text-violet-400",
    rose: "text-rose-600 dark:text-rose-400",
    emerald: "text-emerald-600 dark:text-emerald-400",
  }[accent];
  return (
    <div className={cn("grid grid-cols-[1fr_52px_82px] gap-2 items-start text-slate-700 dark:text-slate-200", indent && "pl-3")}>
      <span className="font-sans font-medium flex items-center gap-1.5 min-w-0">
        {prefix && (
          <span className="text-slate-400 dark:text-slate-500 font-mono shrink-0">{prefix}</span>
        )}
        {image && (
          <img
            src={image}
            alt={label}
            width={16}
            height={16}
            className="object-contain [image-rendering:pixelated] shrink-0"
          />
        )}
        <span className="truncate">{label}</span>
      </span>
      <span className="text-right font-mono text-slate-400 dark:text-slate-400">{count.toLocaleString()}</span>
      <span className={cn("text-right font-bold", accentClass)}>
        {revenue !== undefined ? `${formatNum(revenue)}G` : ""}
      </span>
    </div>
  );
}

function SummaryRow({ label, value, highlight = false }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className="flex justify-between text-slate-500 dark:text-slate-400">
      <span>{label}</span>
      <span
        className={cn(
          "font-bold",
          highlight ? "text-violet-600 dark:text-violet-400" : "dark:text-slate-100",
        )}
      >
        {formatNum(value)} G
      </span>
    </div>
  );
}

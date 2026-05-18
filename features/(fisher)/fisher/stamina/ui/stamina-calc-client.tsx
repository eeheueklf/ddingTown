"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Sparkles, Fish, Shell } from "lucide-react";
import { Accordion } from "@/shared/components/accordion";
import { Label } from "@/shared/ui/label";
import { SliderInput } from "@/features/(miner)/miner/guide/ui/SliderInput";
import { useLocalStorage } from "@/features/(miner)/miner/enchant/hooks/useLocalStorage";
import { ALL_DATA } from "@/lib/data/sageInfo";
import { SEAFOOD_TYPES } from "@/lib/data/fisher";
import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info";
import { calculateSeafoodProfit } from "@/features/(fisher)/fisher/calculator/lib/calculate-seafood-profit";
import { calculateCraftTime, formatCraftTime } from "@/features/(fisher)/fisher/calculator/lib/calculate-craft-time";
import { CoinIcon } from "@/shared/components/coin-icon";
import { STAMINA_PER_CATCH, simulateStamina } from "../lib/stamina-simulator";
import { recommendExperts } from "../lib/recommend-experts";
import { STONE_PRICE_ABILITY } from "@/lib/data/skillInfo";

interface FisherConfig {
  deepSea: number;
  clamRefill: number;
  starStar: number;
  craftPrice: number;
  alchemyPrice: number;
  timeReduction: number;
  rodStage: number;
}

const DEFAULT_CONFIG: FisherConfig = {
  deepSea: 0, clamRefill: 0, starStar: 0,
  craftPrice: 0, alchemyPrice: 0, timeReduction: 0,
  rodStage: 0,
};

const MAX_STAMINA = 12000;

const EXPERT_IMG = {
  deepSea: "/img/fisher/expert/clam_refill.png",
  starStar: "/img/fisher/expert/star_star.png",
  clamRefill: "/img/fisher/expert/clam_refill.png",
  alchemyPrice: "/img/fisher/expert/alchemy_price.png",
  timeReduction: "/img/fisher/expert/time_reduction.png",
} as const;

function ExpertIcon({ src, alt }: { src: string; alt: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      width={16}
      height={16}
      unoptimized
      className="object-contain [image-rendering:pixelated]"
    />
  );
}

function formatNum(n: number) {
  return Math.round(n).toLocaleString();
}

const PER_SET = 64;
function formatSets(n: number) {
  const total = Math.round(n);
  const sets = Math.floor(total / PER_SET);
  const rest = total - sets * PER_SET;
  return `${sets}셋/${rest}개`;
}

export function StaminaCalcClient() {
  const [config, setConfig] = useLocalStorage<FisherConfig>("fisher-expert-config", DEFAULT_CONFIG);
  const [stamina, setStamina] = useLocalStorage<number>("fisher-stamina-input", 3000);
  const [seafoodPrices] = useLocalStorage<Record<string, number>>("seafood_prices", {});
  const [ownedGold, setOwnedGold] = useLocalStorage<number>("fisher-owned-gold", 0);
  const [ownedStones, setOwnedStones] = useLocalStorage<number>("fisher-owned-stones", 0);
  const [excludeStoneValue, setExcludeStoneValue] = useLocalStorage<boolean>("fisher-exclude-stone-value", false);

  const [isStaminaExpanded, setIsStaminaExpanded] = useState(true);
  const [isStatExpanded, setIsStatExpanded] = useState(true);

  const updateConfig = <K extends keyof FisherConfig>(key: K, value: FisherConfig[K]) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const forward = useMemo(() => simulateStamina({
    stamina,
    rodStage: config.rodStage,
    deepSea: config.deepSea,
    starStar: config.starStar,
    clamRefill: config.clamRefill,
  }), [stamina, config]);

  const perTypeSim = useMemo(() => simulateStamina({
    stamina: stamina / 5,
    rodStage: config.rodStage,
    deepSea: config.deepSea,
    starStar: config.starStar,
    clamRefill: config.clamRefill,
  }), [stamina, config]);

  const profit = useMemo(() => {
    if (perTypeSim.totalFish <= 0) return null;
    const inventory: Record<string, number> = {};
    SEAFOOD_TYPES.forEach(type => {
      inventory[`${type}1`] = Math.floor(perTypeSim.star1);
      inventory[`${type}2`] = Math.floor(perTypeSim.star2);
      inventory[`${type}3`] = Math.floor(perTypeSim.star3);
    });
    const alchemyBonus = config.alchemyPrice > 0
      ? FISHER_SKILL_DATA.ALCHEMY_PRICE[config.alchemyPrice - 1].effect / 100
      : 0;
    return calculateSeafoodProfit({
      inventory,
      prices: seafoodPrices,
      extractMode: "all",
      intermediateInventory: {},
      alchemyBonus,
    });
  }, [perTypeSim, seafoodPrices, config.alchemyPrice]);

  const totalCraftSec = useMemo(() => {
    if (!profit) return 0;
    const rate = config.timeReduction > 0
      ? FISHER_SKILL_DATA.TIME_REDUCTION[config.timeReduction - 1].effect / 100
      : 0;
    return calculateCraftTime(profit.craftResults, rate);
  }, [profit, config.timeReduction]);

  const totalOwnedAssetsValue = excludeStoneValue
    ? ownedGold
    : ownedGold + ownedStones * STONE_PRICE_ABILITY;

  const recommendation = useMemo(
    () => recommendExperts(config, stamina, seafoodPrices, totalOwnedAssetsValue, excludeStoneValue),
    [config, stamina, seafoodPrices, totalOwnedAssetsValue, excludeStoneValue],
  );

  const rodUnequipped = config.rodStage === 0;

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">

        <StaminaHeader />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          <div className="lg:col-span-5 space-y-4">

            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <h2 className="text-lg font-bold text-foreground mb-5">개인 설정</h2>

              <div className="space-y-4">

                <Accordion
                  title="스태미나 설정"
                  isExpanded={isStaminaExpanded}
                  onToggle={() => setIsStaminaExpanded(!isStaminaExpanded)}
                  contentClassName="py-4 px-6 space-y-5 border-t border-border"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs text-muted-foreground">오늘 소모할 스태미나</Label>
                      <span className="text-xs font-bold font-mono bg-muted text-foreground px-2 py-0.5 rounded-md">
                        {stamina.toLocaleString()} / {MAX_STAMINA.toLocaleString()}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={3000}
                      max={MAX_STAMINA}
                      step={100}
                      value={stamina}
                      onChange={(e) => setStamina(Number(e.target.value))}
                      className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-blue-600 bg-muted"
                    />
                    <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
                      <span>최소 3000</span>
                      <span>Max {MAX_STAMINA.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="flex gap-1.5 flex-wrap">
                    {[3000, 4500, 6000].map(v => (
                      <button
                        key={v}
                        onClick={() => setStamina(v)}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-colors ${stamina === v
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-card text-muted-foreground border-border hover:border-muted-foreground"
                          }`}
                      >
                        {v.toLocaleString()}
                      </button>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-border">
                    <label className="block text-sm font-bold text-foreground mb-2">내 지갑</label>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-muted-foreground mb-1">보유 골드</label>
                        <input
                          type="number"
                          value={ownedGold === 0 ? "" : ownedGold}
                          placeholder="골드 입력"
                          onChange={(e) => setOwnedGold(Number(e.target.value))}
                          className="w-full p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-muted-foreground mb-1">어빌리티 스톤</label>
                        <input
                          type="number"
                          value={ownedStones === 0 ? "" : ownedStones}
                          placeholder="스톤 개수"
                          onChange={(e) => setOwnedStones(Number(e.target.value))}
                          className="w-full p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
                        />
                      </div>
                    </div>
                  </div>
                </Accordion>

                <Accordion
                  title={<><Sparkles className="h-4 w-4 text-muted-foreground" />내 스탯 & 장비 세팅</>}
                  isExpanded={isStatExpanded}
                  onToggle={() => setIsStatExpanded(!isStatExpanded)}
                  headerClassName="bg-muted/50"
                  contentClassName="py-4 px-6 space-y-5"
                >
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">세이지 낚싯대 강화 단계</Label>
                    <select
                      value={config.rodStage}
                      onChange={(e) => updateConfig("rodStage", Number(e.target.value))}
                      className="w-full h-9 px-3 rounded-md text-sm bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option value={0}>장착 안함</option>
                      {ALL_DATA.fishing.map((t: any) => (
                        <option key={t.lv} value={t.lv}>
                          {t.lv}강 (어패류 {t.shellDrop}개 · 조개 {t.clam}%)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-muted-foreground">현재 전문가 레벨</label>
                    <div className="mt-3 space-y-4 p-3 rounded-lg bg-muted border border-border">
                      <SliderInput
                        label="심해 채집꾼"
                        value={config.deepSea}
                        setter={(v) => updateConfig("deepSea", v)}
                        max={5}
                        icon={<ExpertIcon src={EXPERT_IMG.deepSea} alt="심해 채집꾼" />}
                      />
                      <SliderInput
                        label="별별별!"
                        value={config.starStar}
                        setter={(v) => updateConfig("starStar", v)}
                        max={6}
                        icon={<ExpertIcon src={EXPERT_IMG.starStar} alt="별별별!" />}
                      />
                      <SliderInput
                        label="조개 무한리필"
                        value={config.clamRefill}
                        setter={(v) => updateConfig("clamRefill", v)}
                        max={10}
                        icon={<ExpertIcon src={EXPERT_IMG.clamRefill} alt="조개 무한리필" />}
                      />
                      <SliderInput
                        label="프리미엄 한정가"
                        value={config.alchemyPrice}
                        setter={(v) => updateConfig("alchemyPrice", v)}
                        max={8}
                        icon={<ExpertIcon src={EXPERT_IMG.alchemyPrice} alt="프리미엄 한정가" />}
                      />
                      <SliderInput
                        label="물 흐르듯 술술"
                        value={config.timeReduction}
                        setter={(v) => updateConfig("timeReduction", v)}
                        max={5}
                        icon={<ExpertIcon src={EXPERT_IMG.timeReduction} alt="물 흐르듯 술술" />}
                      />
                    </div>
                    <p className="text-[10px] text-muted-foreground/70 mt-2">
                      스펙은 전문가 세팅 페이지와 자동으로 공유됩니다.
                    </p>
                  </div>
                </Accordion>

                {rodUnequipped && (
                  <div className="bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 rounded-xl p-3 text-xs font-medium">
                    낚싯대를 장착해야 어패류가 드롭됩니다. 강수를 선택해주세요.
                  </div>
                )}
              </div>
            </section>
          </div>

          <div className="lg:col-span-7 space-y-4">

            <section className="relative overflow-hidden p-6 rounded-2xl shadow-sm border border-blue-500 text-white bg-blue-500">
              <div className="absolute inset-0 bg-black/40" />
              <div className="relative">
                <div className="flex justify-between items-center mb-1">
                  <h3 className="text-white/70 text-sm font-medium">총 매출</h3>
                  <div className="flex items-center gap-1.5">
                    <Fish className="w-4 h-4 text-white/80" />
                    <span className="text-white/60 text-xs">{forward.catches.toLocaleString()}회 채집</span>
                  </div>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="inline-flex font-medium font-mono items-baseline gap-2 text-4xl md:text-5xl tracking-tight">
                    {formatNum(profit?.totalRevenue ?? 0)}
                    <CoinIcon size={14} className="inline-block mb-0.5" />
                  </span>
                </div>
                {totalCraftSec > 0 && (
                  <div className="mt-2 flex items-center gap-2 flex-wrap">
                    <div className="inline-flex items-center gap-1.5 text-[11px] text-white/80 bg-white/10 px-2.5 py-1 rounded-full border border-white/20">
                      <span className="text-white/60">총 연금 시간</span>
                      <span className="font-mono font-semibold">{formatCraftTime(totalCraftSec)}</span>
                      {config.timeReduction > 0 && (
                        <span className="text-cyan-200">
                          (술술 -{FISHER_SKILL_DATA.TIME_REDUCTION[config.timeReduction - 1].effect}%)
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-white/50">
                      * 완성품 제작 시간을 제외한 시간입니다
                    </span>
                  </div>
                )}
                <div className="mt-4 pt-4 border-t border-white/20 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-[10px] text-white/60 mb-1">심해 채집꾼</div>
                    <div className="font-mono text-sm">+{forward.effects.deepSea}%</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-white/60 mb-1">별별별</div>
                    <div className="font-mono text-sm">+{forward.effects.starStar}%</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-white/60 mb-1">조개 무한리필</div>
                    <div className="font-mono text-sm">+{forward.effects.clamRefill}%</div>
                  </div>
                </div>
                <p className="text-[10px] text-white/50 mt-2">
                  * 연금품 가공(희석액 포함)시, 부재료 비용 차감 전 금액입니다.
                </p>
              </div>
            </section>

            <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-foreground">예상 획득 아이템</h3>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
                  <Image
                    src="/img/fisher/seafood/1star_oyster.png"
                    alt="1성 어패류"
                    width={28}
                    height={28}
                    unoptimized
                    className="object-contain [image-rendering:pixelated]"
                  />
                  <div className="text-right">
                    <div className="text-[10px] text-muted-foreground">1성 어패류</div>
                    <div className="font-bold text-foreground font-mono text-sm leading-tight">
                      {formatSets(forward.star1)}
                    </div>
                    <div className="text-[9px] text-muted-foreground mt-0.5">
                      ({formatNum(forward.star1)}개)
                    </div>
                  </div>
                </div>

                <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
                  <Image
                    src="/img/fisher/seafood/2star_oyster.png"
                    alt="2성 어패류"
                    width={28}
                    height={28}
                    unoptimized
                    className="object-contain [image-rendering:pixelated]"
                  />
                  <div className="text-right">
                    <div className="text-[10px] text-muted-foreground">2성 어패류</div>
                    <div className="font-bold text-foreground font-mono text-sm leading-tight">
                      {formatSets(forward.star2)}
                    </div>
                    <div className="text-[9px] text-muted-foreground mt-0.5">
                      ({formatNum(forward.star2)}개)
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl border flex items-center justify-between bg-amber-500/10 border-amber-500/30">
                  <Image
                    src="/img/fisher/seafood/3star_oyster.png"
                    alt="3성 어패류"
                    width={28}
                    height={28}
                    unoptimized
                    className="object-contain [image-rendering:pixelated]"
                  />
                  <div className="text-right">
                    <div className="text-[10px] text-amber-700 dark:text-amber-300">3성 어패류</div>
                    <div className="font-bold font-mono text-sm leading-tight text-amber-700 dark:text-amber-300">
                      {formatSets(forward.star3)}
                    </div>
                    <div className="text-[9px] text-amber-600/80 dark:text-amber-400/80 mt-0.5 whitespace-nowrap">
                      ({formatNum(forward.star3)}개{forward.effects.starStar > 0 ? ` · 별별별 +${forward.effects.starStar}%` : ""})
                    </div>
                  </div>
                </div>

                <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
                  <Image
                    src="/img/fisher/crafts/tide_shell.png"
                    alt="조개"
                    width={28}
                    height={28}
                    unoptimized
                    className="object-contain [image-rendering:pixelated]"
                  />
                  <div className="text-right">
                    <div className="text-[10px] text-muted-foreground">조개</div>
                    <div className="font-bold text-foreground font-mono text-sm leading-tight">
                      {formatNum(forward.clams)}개
                    </div>
                    <div className="text-[9px] text-muted-foreground mt-0.5 whitespace-nowrap">
                      (1회당 {(forward.clamRate * 100).toFixed(0)}%)
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <div className="flex justify-between items-end mb-4 gap-3 flex-wrap">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <h3 className="text-base font-semibold text-foreground">추천 전문가</h3>
                  <span className="text-[10px] text-muted-foreground">
                    * 물 흐르듯 술술, 조개 무한리필은 제외되었습니다!
                  </span>
                </div>
                <div className="flex items-center gap-3 ml-auto">
                  <button
                    type="button"
                    onClick={() => setExcludeStoneValue(!excludeStoneValue)}
                    className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border transition-colors ${excludeStoneValue
                      ? "bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300"
                      : "bg-muted border-border text-muted-foreground hover:border-muted-foreground"
                      }`}
                    title={`어빌리티 스톤 시세 ${STONE_PRICE_ABILITY.toLocaleString()}G 기준`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${excludeStoneValue ? "bg-blue-500" : "bg-muted-foreground/40"}`}
                    />
                    어빌리티 스톤 값 제외
                  </button>
                  <div className="text-xs text-right text-muted-foreground">
                    현재 자산:{" "}
                    <span className="inline-flex gap-1 font-medium font-mono">
                      {Math.floor(totalOwnedAssetsValue).toLocaleString("ko-KR")}
                      <CoinIcon size={12} className="inline-block mb-0.5" />
                    </span>
                  </div>
                </div>
              </div>

              {recommendation.candidates.length > 0 ? (
                <div className="space-y-2">
                  {recommendation.candidates.slice(0, 5).map((item, index) => (
                    <div
                      key={`${item.category}-${item.skillKey}-${item.targetLevel}`}
                      className={`flex flex-col p-4 rounded-xl border transition-colors ${item.isAffordable
                        ? "bg-emerald-50/30 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800"
                        : "bg-muted/50 border-border"
                        }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`text-xs font-bold px-2 py-1 rounded-md ${item.isAffordable
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400"
                              : "bg-muted text-muted-foreground"
                              }`}
                          >
                            {index + 1}
                          </span>
                          {item.category === "skill" && item.skillKey && EXPERT_IMG[item.skillKey as keyof typeof EXPERT_IMG] && (
                            <Image
                              src={EXPERT_IMG[item.skillKey as keyof typeof EXPERT_IMG]}
                              alt={item.name}
                              width={20}
                              height={20}
                              unoptimized
                              className="object-contain [image-rendering:pixelated]"
                            />
                          )}
                          {item.category === "rod" && (
                            <Fish className="w-5 h-5 text-blue-500" />
                          )}
                          <span className="font-medium text-sm text-foreground">{item.name}</span>
                        </div>
                        <div className="text-xs font-medium text-muted-foreground">
                          +{Math.round(item.profitIncr).toLocaleString()} G/일
                        </div>
                      </div>

                      <div className="flex justify-between items-center">
                        <div className="text-xs text-muted-foreground">
                          비용 {Math.floor(item.cost / 10000).toLocaleString()}만 G
                          <span className="mx-2 opacity-30">|</span>
                          본전 <span className="font-medium text-foreground">{Math.ceil(item.daysToRecover)}일</span>
                        </div>
                        {item.isAffordable ? (
                          <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                            즉시 달성
                          </span>
                        ) : (
                          <span className="text-[11px] text-muted-foreground">
                            D-{item.daysToAfford}일
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-sm text-muted-foreground bg-muted rounded-xl border border-border">
                  {rodUnequipped
                    ? "낚싯대를 장착하면 추천 전문가가 표시됩니다."
                    : "모든 핵심 전문가와 종결 낚싯대를 달성했습니다."}
                </div>
              )}
            </section>

          </div>

        </div>
      </div>
    </div>
  );
}

function StaminaHeader() {
  return (
    <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="flex -space-x-2">
          <Image
            src="/img/fisher/seafood/3star_oyster.png"
            alt="oyster"
            width={36}
            height={36}
            unoptimized
            className="object-contain [image-rendering:pixelated]"
          />
          <Image
            src="/img/fisher/seafood/3star_octopus.png"
            alt="octopus"
            width={36}
            height={36}
            unoptimized
            className="object-contain [image-rendering:pixelated]"
          />
          <Image
            src="/img/fisher/seafood/3star_seaweed.png"
            alt="seaweed"
            width={36}
            height={36}
            unoptimized
            className="object-contain [image-rendering:pixelated]"
          />
        </div>
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Fisher Stamina</span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
            스태미나로 얼마까지 벌 수 있을까?
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">현재 스펙으로 채집 가능한 어패류와 예상 수익을 계산합니다</p>
        </div>
      </div>
      <div className="hidden md:flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        자동 저장 중
      </div>
    </header>
  );
}

function ProfitCard({ label, value, tone, bold, negative }: { label: string; value: number; tone: "blue" | "rose" | "emerald"; bold?: boolean; negative?: boolean }) {
  const toneClass =
    tone === "blue" ? "from-blue-500/10 to-cyan-500/5 border-blue-500/20" :
      tone === "rose" ? "from-rose-500/10 to-pink-500/5 border-rose-500/20" :
        "from-emerald-500/10 to-green-500/5 border-emerald-500/20";
  const textTone =
    tone === "blue" ? "text-blue-700 dark:text-blue-300" :
      tone === "rose" ? "text-rose-700 dark:text-rose-300" :
        "text-emerald-700 dark:text-emerald-300";
  return (
    <div className={`p-3 rounded-xl bg-gradient-to-br border ${toneClass}`}>
      <div className={`text-[11px] font-semibold mb-1 ${textTone}`}>{label}</div>
      <div className={`font-mono tabular-nums flex items-center gap-1 ${bold ? "font-bold text-xl" : "font-semibold text-base"}`}>
        {negative && value > 0 ? "-" : ""}
        {Math.round(value).toLocaleString()}
        <CoinIcon size={bold ? 14 : 12} />
      </div>
    </div>
  );
}

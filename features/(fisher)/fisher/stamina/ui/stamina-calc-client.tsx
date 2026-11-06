"use client";


import { cdn } from '@/lib/utils/cdn'
import { useMemo, useState, useEffect, useRef, type ReactNode } from "react";
import { Fish, FlaskConical, SlidersHorizontal, ExternalLink, ChevronDown } from "lucide-react";
import { ConfigTabBar } from "@/shared/components/config-tab-bar";
import { Label } from "@/shared/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { SliderInput } from "@/shared/components/slider-input";
import { useLocalStorage } from "@/shared/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/config/storage-keys";
import { STAMINA_MIN, STAMINA_MAX, STAMINA_STEP } from "@/lib/config/stamina";
import { ALL_DATA } from "@/lib/data/sageInfo";
import { SEAFOOD_TYPES } from "@/lib/data/fisher";
import { FISHER_SKILL_DATA } from "@/lib/data/fisher_info";
import { calculateSeafoodProfit } from "@/features/(fisher)/fisher/calculator/lib/calculate-seafood-profit";
import { calculateCraftTime, formatCraftTime } from "@/features/(fisher)/fisher/calculator/lib/calculate-craft-time";
import { CoinIcon } from "@/shared/components/coin-icon";
import { cn } from "@/lib/utils/format";
import { STAMINA_PER_CATCH, simulateStamina } from "../lib/stamina-simulator";
import { recommendExperts, type EngravingConfig, type EngravingCostConfig } from "../lib/recommend-experts";
import { useGamePrices } from "@/shared/hooks/use-game-prices";
import { CLAM_DROP_RATES, CRAFT_RECIPES, BASE_PRICES } from "@/lib/data/fisher_crafts";
import { WHALE_DROPS, WHALE_EXPECTED_VALUE, ROULETTE_EXPECTED_FISH, BABY_FISH_DROPS, BABY_FISH_EXPECTED_VALUE } from "@/lib/data/fisher_engraving";
import { FISHER_INSCRIPTION_ENGRAVING, FISHER_INSCRIPTION_META } from "@/lib/data/inscription";
import { EngravingCard } from "@/shared/components/engraving-card";
import Link from "next/link";
import { useUser } from "@/features/_layouts/hooks/useUser";
import { getJobConfig } from "@/shared/service/job-config-service";
import type { FisherConfig as FullFisherConfig } from "@/features/(fisher)/fisher/setting/service/fisher-simulator-service";

interface FisherConfig {
  deepSea: number;
  clamRefill: number;
  starStar: number;
  craftPrice: number;
  alchemyPrice: number;
  timeReduction: number;
  rodStage: number;
  shipCount: number;
  raiseMe: number;
  noblyRaised: number;
}

const DEFAULT_CONFIG: FisherConfig = {
  deepSea: 0, clamRefill: 0, starStar: 0,
  craftPrice: 0, alchemyPrice: 0, timeReduction: 0,
  rodStage: 0,
  shipCount: 0,
  raiseMe: 0,
  noblyRaised: 0,
};

const STAMINA_POTIONS = [
  { id: 1, label: "스태미나 드링크 I", stamina: 100 },
  { id: 2, label: "스태미나 드링크 II", stamina: 300 },
  { id: 3, label: "스태미나 드링크 III", stamina: 500 },
  { id: 4, label: "스태미나 드링크 IV", stamina: 700 },
  { id: 5, label: "스태미나 드링크 V", stamina: 1000 },
] as const;

const EXPERT_IMG = {
  deepSea: cdn("/img/fisher/expert/skill_ocean_3.png"),
  starStar: cdn("/img/fisher/expert/skill_ocean_11.png"),
  clamRefill: cdn("/img/fisher/expert/skill_ocean_14.png"),
  alchemyPrice: cdn("/img/fisher/expert/skill_ocean_7.png"),
  timeReduction: cdn("/img/fisher/expert/skill_ocean_10.png"),
  craftPrice: cdn("/img/fisher/expert/skill_ocean_6.png"),
  shipCount: cdn("/img/fisher/expert/skill_ocean_22.png"),
  raiseMe: cdn("/img/fisher/expert/skill_ocean_23.png"),
  noblyRaised: cdn("/img/fisher/expert/skill_ocean_25.png"),
} as const;

const ENGRAVING_IMG: Record<string, string> = {
  CLAM_SEARCH: cdn("/img/shared/enchant_icon/engraving/river_master.png"),
  SEAFOOD_LUCK: cdn("/img/shared/enchant_icon/engraving/double_catch.png"),
  SPIRIT_WHALE: cdn("/img/shared/enchant_icon/engraving/aquaman.png"),
  FISHERMAN_ROULETTE: cdn("/img/shared/enchant_icon/engraving/surprise.png"),
  COIN_SEARCH: cdn("/img/shared/enchant_icon/engraving/treasure_hunter.png"),
  COMPANION_FISH_SEARCH: cdn("/img/shared/enchant_icon/engraving/treasure_hunter.png"),
};

const FISHER_ENGRAVING_KEYS: Array<{
  key: keyof typeof FISHER_INSCRIPTION_ENGRAVING;
  simKey: keyof EngravingConfig;
  max: number;
  tab: 'seafood' | 'other';
}> = [
    { key: 'CLAM_SEARCH', simKey: 'clamSearch', max: 3, tab: 'seafood' },
    { key: 'SEAFOOD_LUCK', simKey: 'seafoodLuck', max: 4, tab: 'seafood' },
    { key: 'SPIRIT_WHALE', simKey: 'spiritWhale', max: 5, tab: 'seafood' },
    { key: 'FISHERMAN_ROULETTE', simKey: 'fishermanRoulette', max: 5, tab: 'seafood' },
    { key: 'COIN_SEARCH', simKey: 'coinSearch', max: 3, tab: 'other' },
    { key: 'COMPANION_FISH_SEARCH', simKey: 'companionFishSearch', max: 4, tab: 'other' },
  ];

function getFisherEffectText(key: keyof typeof FISHER_INSCRIPTION_ENGRAVING, value: number): string {
  if (value === 0) return '효과 없음';
  const effect = FISHER_INSCRIPTION_ENGRAVING[key][value - 1]?.effect ?? 0;
  if (key === 'CLAM_SEARCH') return `조개 등장 확률 +${effect}%`;
  if (key === 'SEAFOOD_LUCK') return `추가 어패류 획득 +${effect}%`;
  if (key === 'SPIRIT_WHALE') return `정령 고래 등장 +${effect}%`;
  if (key === 'FISHERMAN_ROULETTE') return `룰렛 주사위 확률 +${effect}%`;
  if (key === 'COIN_SEARCH') return `고대 주화 획득 확률 +${effect}%`;
  if (key === 'COMPANION_FISH_SEARCH') return `반려 물고기 소환 확률 +${effect}%`;
  return `효과 +${effect}%`;
}

const CONFIG_TABS = [
  { key: 'basic', label: '기본 설정' },
  { key: 'stat', label: '전문가' },
  { key: 'engraving', label: '각인' },
];

function ExpertSection({
  title, count, activeCount, open, onToggle, children,
}: {
  title: string;
  count: number;
  activeCount: number;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="rounded-lg bg-muted border border-border overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between px-3 py-2 hover:bg-muted-foreground/5 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-foreground">{title}</span>
          <span className="text-[10px] font-mono text-muted-foreground bg-background/60 border border-border rounded-full px-1.5 py-0.5">
            {activeCount}/{count}
          </span>
        </div>
        <ChevronDown className={cn("w-3.5 h-3.5 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="px-3 pb-3 pt-1 space-y-4">
          {children}
        </div>
      )}
    </div>
  );
}

function ExpertIcon({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      src={src}
      alt={alt}
      width={16}
      height={16}
      className="object-contain [image-rendering:pixelated]"
    />
  );
}

function formatNum(n: number) {
  return Math.round(n).toLocaleString();
}

function formatGold(g: number) {
  if (g >= 10000) return `${Math.floor(g / 10000).toLocaleString()}만`;
  if (g >= 1000) return `${Math.floor(g / 1000).toLocaleString()}천`;
  return g.toLocaleString();
}

const PER_SET = 64;
function formatSets(n: number) {
  const total = Math.round(n);
  const sets = Math.floor(total / PER_SET);
  const rest = total - sets * PER_SET;
  return `${sets}셋/${rest}개`;
}

export function StaminaCalcClient() {
  const [config, setConfig] = useLocalStorage<FisherConfig>(STORAGE_KEYS.FISHER_EXPERT_CONFIG, DEFAULT_CONFIG);
  const { user, isLoading: isUserLoading } = useUser();
  const dbLoadedRef = useRef(false);
  useEffect(() => {
    if (isUserLoading || dbLoadedRef.current) return;
    if (!user) { dbLoadedRef.current = true; return; }
    getJobConfig<FullFisherConfig>(user.id, 'fisher').then((dbConfig) => {
      if (dbConfig && !dbLoadedRef.current) setConfig(prev => ({
        ...prev,
        deepSea: dbConfig.deepSea,
        clamRefill: dbConfig.clamRefill,
        starStar: dbConfig.starStar,
        craftPrice: dbConfig.craftPrice,
        alchemyPrice: dbConfig.alchemyPrice,
        timeReduction: dbConfig.timeReduction,
        // rodStage는 로컬스토리지에서만 관리, DB 값으로 덮어쓰지 않음
        shipCount: dbConfig.shipCount,
        raiseMe: dbConfig.raiseMe,
        noblyRaised: dbConfig.noblyRaised,
      }));
      dbLoadedRef.current = true;
    }).catch(() => { dbLoadedRef.current = true; });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isUserLoading]);

  const [fisherInscription, setFisherInscription] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.FISHER_INSCRIPTION_CONFIG, {});
  const [contractPrice] = useLocalStorage<number>("ddingTown_fisher_inscription_contract_price", 0);
  const [inscriptionStonePrices] = useLocalStorage<Record<string, { rough: number; neat: number; precise: number }>>(
    "ddingTown_fisher_inscription_stone_prices_by_inscription_v2", {}
  );
  const engraving: EngravingConfig = {
    clamSearch: fisherInscription.CLAM_SEARCH ?? 0,
    seafoodLuck: fisherInscription.SEAFOOD_LUCK ?? 0,
    spiritWhale: fisherInscription.SPIRIT_WHALE ?? 0,
    fishermanRoulette: fisherInscription.FISHERMAN_ROULETTE ?? 0,
    coinSearch: fisherInscription.COIN_SEARCH ?? 0,
    companionFishSearch: fisherInscription.COMPANION_FISH_SEARCH ?? 0,
  };
  const [stamina, setStamina] = useLocalStorage<number>(STORAGE_KEYS.FISHER_STAMINA_INPUT, 3000);
  const [seafoodPrices] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.SEAFOOD_PRICES, {});

  const [potionPrices, setPotionPrices] = useLocalStorage<number[]>(
    STORAGE_KEYS.STAMINA_POTION_PRICES,
    [28332, 170902, 406470, 887818, 2085500],
  );

  const gamePrices = useGamePrices();
  const [excludeStoneValue, setExcludeStoneValue] = useLocalStorage<boolean>(STORAGE_KEYS.FISHER_EXCLUDE_STONE_VALUE, false);
  const [excludeSpValue, setExcludeSpValue] = useLocalStorage<boolean>(STORAGE_KEYS.FISHER_EXCLUDE_SP_VALUE, false);

  const [potionX5, setPotionX5] = useState(false);

  const [activeConfigTab, setActiveConfigTab] = useState('basic');
  const [openExpertSections, setOpenExpertSections] = useState<Record<string, boolean>>({
    alchemy: true, craft: true, ship: true, serenity: true,
  });
  const toggleExpertSection = (key: string) =>
    setOpenExpertSections(prev => ({ ...prev, [key]: !prev[key] }));
  const [activeEngravingTab, setActiveEngravingTab] = useState<'seafood' | 'other'>('seafood');
  const [revenueMode, setRevenueMode] = useState<"all" | "alchemy" | "seafood">("all");
  const [whaleTableOpen, setWhaleTableOpen] = useState(false);
  const [babyFishTableOpen, setBabyFishTableOpen] = useState(false);
  const [rawSalePrice, setRawSalePrice] = useLocalStorage<{ star1: number; star2: number; star3: number }>(
    STORAGE_KEYS.FISHER_SEAFOOD_SALE_PRICES, { star1: 0, star2: 0, star3: 0 }
  );

  const updateConfig = <K extends keyof FisherConfig>(key: K, value: FisherConfig[K]) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const updateEngraving = (key: string, value: number) => {
    setFisherInscription(prev => ({ ...prev, [key]: value }));
  };

  const craftPriceBonus = config.craftPrice > 0
    ? (FISHER_SKILL_DATA.CRAFT_PRICE[config.craftPrice - 1]?.effect ?? 0) / 100
    : 0;

  const forward = useMemo(() => simulateStamina({
    stamina,
    rodStage: config.rodStage,
    deepSea: config.deepSea,
    starStar: config.starStar,
    clamRefill: config.clamRefill,
    raiseMe: config.raiseMe,
    noblyRaised: config.noblyRaised,
    craftPriceBonus,
    ...engraving,
  }), [stamina, config, engraving, craftPriceBonus]);

  const perTypeSim = useMemo(() => simulateStamina({
    stamina: stamina / 5,
    rodStage: config.rodStage,
    deepSea: config.deepSea,
    starStar: config.starStar,
    clamRefill: config.clamRefill,
    raiseMe: config.raiseMe,
    noblyRaised: config.noblyRaised,
    craftPriceBonus,
    ...engraving,
  }), [stamina, config, engraving, craftPriceBonus]);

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

  const craftRevenue = useMemo(() => {
    const { clams } = forward;
    if (clams <= 0) return 0;
    let revenue = 0;
    for (const recipe of CRAFT_RECIPES) {
      const dropRate = CLAM_DROP_RATES[recipe.pearl] ?? 0;
      const salePrice = BASE_PRICES[recipe.name] ?? 0;
      revenue += clams * dropRate * salePrice * (1 + craftPriceBonus);
    }
    return Math.floor(revenue * 0.95);
  }, [forward.clams, craftPriceBonus]);

  const seafoodSaleRevenue = useMemo(() =>
    Math.floor((
      Math.floor(forward.star1) * rawSalePrice.star1 +
      Math.floor(forward.star2) * rawSalePrice.star2 +
      Math.floor(forward.star3) * rawSalePrice.star3
    ) * 0.95)
    , [forward.star1, forward.star2, forward.star3, rawSalePrice]);

  const whaleRevenue95 = Math.floor(forward.whaleRevenue * 0.95);
  const babyFishRevenue = Math.floor(forward.babyFishRevenue);

  const totalRevenue =
    revenueMode === "alchemy" ? (profit?.totalRevenue ?? 0) :
      revenueMode === "seafood" ? seafoodSaleRevenue + whaleRevenue95 + craftRevenue + babyFishRevenue :
        (profit?.totalRevenue ?? 0) + whaleRevenue95 + craftRevenue + babyFishRevenue;

  const revenuePerStamina = stamina > 0 ? totalRevenue / stamina : 0;

  const engravingCost: EngravingCostConfig = { contractPrice, stonePrices: inscriptionStonePrices };

  const recommendation = useMemo(
    () => recommendExperts(config, stamina, seafoodPrices, revenueMode === "alchemy", gamePrices, excludeStoneValue, excludeSpValue, engraving, engravingCost),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config, stamina, seafoodPrices, revenueMode, excludeStoneValue, excludeSpValue,
      gamePrices.skillPointPrice, gamePrices.abilityStonePrice,
      gamePrices.lifestoneLow, gamePrices.lifestoneMid, gamePrices.lifestoneHigh,
      engraving.clamSearch, engraving.seafoodLuck, engraving.spiritWhale, engraving.fishermanRoulette, engraving.coinSearch, engraving.companionFishSearch,
      contractPrice, inscriptionStonePrices],
  );

  const rodUnequipped = config.rodStage === 0;

  return (
    <div className="text-foreground font-sans">
      <div className="max-w-7xl mx-auto space-y-6">

        <StaminaHeader />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          <div className="lg:col-span-5 space-y-4">

            <div className="lg:sticky lg:top-20 space-y-4">

              <section className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden">

                <ConfigTabBar tabs={CONFIG_TABS} activeTab={activeConfigTab} onTabChange={setActiveConfigTab} />

                {/* Tab: 스태미나 */}
                {activeConfigTab === 'basic' && (
                  <div className="p-6 space-y-5">
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">세이지 낚싯대 강화 단계</Label>
                      <Select
                        value={String(config.rodStage)}
                        onValueChange={(v) => updateConfig("rodStage", Number(v))}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">장착 안함</SelectItem>
                          {ALL_DATA.fishing.map((t: any) => (
                            <SelectItem key={t.lv} value={String(t.lv)}>
                              {t.lv}강 (어패류 {t.shellDrop}개 · 조개 {t.clam}%)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs text-muted-foreground">오늘 소모할 스태미나</Label>
                        <span className="text-xs font-bold font-mono bg-muted text-foreground px-2 py-0.5 rounded-md">
                          {stamina.toLocaleString()} / {STAMINA_MAX.toLocaleString()}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={STAMINA_MIN}
                        max={STAMINA_MAX}
                        step={STAMINA_STEP}
                        value={stamina}
                        onChange={(e) => setStamina(Number(e.target.value))}
                        className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-blue-600 bg-muted"
                      />
                      <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
                        <span>최소 {STAMINA_MIN.toLocaleString()}</span>
                        <span>Max {STAMINA_MAX.toLocaleString()}</span>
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
                  </div>
                )}

                {/* Tab: 스탯 & 장비 */}
                {activeConfigTab === 'stat' && (
                  <div className="p-6 space-y-5">
                    <div>
                      <div className="flex items-center justify-between">
                        <label className="text-xs text-muted-foreground">현재 전문가 레벨</label>
                        <Link
                          href="/fisher/setting"
                          prefetch={false}
                          className="flex items-center gap-1 text-[10px] text-primary hover:underline font-medium"
                        >
                          <ExternalLink className="w-2.5 h-2.5" />
                          전문가 세팅에서 변경
                        </Link>
                      </div>
                      <div className="mt-3 space-y-2">
                        <ExpertSection
                          title="연금"
                          count={4}
                          activeCount={[config.deepSea, config.starStar, config.alchemyPrice, config.timeReduction].filter(v => v > 0).length}
                          open={openExpertSections.alchemy}
                          onToggle={() => toggleExpertSection('alchemy')}
                        >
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
                        </ExpertSection>

                        <ExpertSection
                          title="공예"
                          count={2}
                          activeCount={[config.clamRefill, config.craftPrice].filter(v => v > 0).length}
                          open={openExpertSections.craft}
                          onToggle={() => toggleExpertSection('craft')}
                        >
                          <SliderInput
                            label="조개 무한리필"
                            value={config.clamRefill}
                            setter={(v) => updateConfig("clamRefill", v)}
                            max={10}
                            icon={<ExpertIcon src={EXPERT_IMG.clamRefill} alt="조개 무한리필" />}
                          />
                          <SliderInput
                            label="조개 좀 사조개"
                            value={config.craftPrice}
                            setter={(v) => updateConfig("craftPrice", v)}
                            max={8}
                            icon={<ExpertIcon src={EXPERT_IMG.craftPrice} alt="조개 좀 사조개" />}
                          />
                        </ExpertSection>

                        <ExpertSection
                          title="탐사"
                          count={1}
                          activeCount={(config.shipCount ?? 0) > 0 ? 1 : 0}
                          open={openExpertSections.ship}
                          onToggle={() => toggleExpertSection('ship')}
                        >
                          <SliderInput
                            label='다다익 "선"'
                            value={config.shipCount ?? 0}
                            setter={(v) => updateConfig("shipCount", v)}
                            max={3}
                            icon={<ExpertIcon src={EXPERT_IMG.shipCount} alt='다다익 "선"' />}
                          />
                        </ExpertSection>

                        <ExpertSection
                          title="반려어"
                          count={2}
                          activeCount={[config.raiseMe ?? 0, config.noblyRaised ?? 0].filter(v => v > 0).length}
                          open={openExpertSections.serenity}
                          onToggle={() => toggleExpertSection('serenity')}
                        >
                          <SliderInput
                            label="나를 키워라"
                            value={config.raiseMe ?? 0}
                            setter={(v) => updateConfig("raiseMe", v)}
                            max={5}
                            icon={<ExpertIcon src={EXPERT_IMG.raiseMe} alt="나를 키워라" />}
                          />
                          <SliderInput
                            label="귀하게 자란 티"
                            value={config.noblyRaised ?? 0}
                            setter={(v) => updateConfig("noblyRaised", v)}
                            max={10}
                            icon={<ExpertIcon src={EXPERT_IMG.noblyRaised} alt="귀하게 자란 티" />}
                          />
                        </ExpertSection>
                      </div>
                      <p className="text-[10px] text-muted-foreground/70 mt-2">
                        스펙은 전문가 세팅 페이지에 저장된 값을 사용합니다.
                      </p>
                    </div>

                    {rodUnequipped && (
                      <div className="bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 rounded-xl p-3 text-xs font-medium">
                        낚싯대를 장착해야 어패류가 드롭됩니다. 강수를 선택해주세요.
                      </div>
                    )}
                  </div>
                )}

                {/* Tab: 각인 */}
                {activeConfigTab === 'engraving' && (
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs text-muted-foreground">현재 각인 레벨</label>
                      <Link href="/fisher/inscription" prefetch={false} className="flex items-center gap-1 text-[10px] text-primary hover:underline font-medium">
                        <ExternalLink className="w-2.5 h-2.5" />
                        각인 페이지
                      </Link>
                    </div>

                    <div className="flex p-0.5 bg-muted/40 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setActiveEngravingTab('seafood')}
                        className={cn(
                          "flex-1 py-1.5 text-xs font-semibold rounded-md transition-all",
                          activeEngravingTab === 'seafood'
                            ? "bg-card text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        어패류 & 조개
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveEngravingTab('other')}
                        className={cn(
                          "flex-1 py-1.5 text-xs font-semibold rounded-md transition-all",
                          activeEngravingTab === 'other'
                            ? "bg-card text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        기타
                      </button>
                    </div>

                    {FISHER_ENGRAVING_KEYS.filter((item) => item.tab === activeEngravingTab).map((item) => (
                      <EngravingCard
                        key={item.key}
                        meta={FISHER_INSCRIPTION_META[item.key]}
                        engravingData={FISHER_INSCRIPTION_ENGRAVING[item.key]}
                        value={engraving[item.simKey]}
                        max={item.max}
                        isActive={forward.engravingActive[item.simKey]}
                        onValueChange={(v) => updateEngraving(item.key, v)}
                        getEffectText={(v) => getFisherEffectText(item.key, v)}
                        toolLabel="낚싯대"
                        customIcon={ENGRAVING_IMG[item.key]}
                      />
                    ))}
                    <p className="text-[10px] text-muted-foreground/70">
                      정령 고래 / 어부 룰렛 / 어패 행운 효과는 평균 기댓값으로 반영됩니다.
                    </p>
                  </div>
                )}

              </section>

              {engraving.spiritWhale > 0 && (
                <section className="bg-card p-6 rounded-2xl border border-cyan-500/40 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-base">🐋</span>
                      <h3 className="text-base font-semibold text-foreground">정령 고래</h3>
                      <span className="text-xs text-cyan-600 dark:text-cyan-400 font-medium bg-cyan-500/10 px-2 py-0.5 rounded-full">
                        {forward.effects.spiritWhale}% 확률
                      </span>
                    </div>
                    {!forward.engravingActive.spiritWhale && (
                      <span className="text-[10px] text-muted-foreground">
                        낚싯대 {FISHER_INSCRIPTION_ENGRAVING.SPIRIT_WHALE[engraving.spiritWhale - 1].minEnhance}강 이상 필요
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setWhaleTableOpen(v => !v)}
                    className="w-full flex items-center justify-between text-[10px] text-muted-foreground mb-2 hover:text-foreground transition-colors"
                  >
                    <span>드롭 테이블 (1회당 기댓값 {formatNum(Math.floor(WHALE_EXPECTED_VALUE * 0.95))}G)</span>
                    <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", whaleTableOpen && "rotate-180")} />
                  </button>
                  {whaleTableOpen && (
                    <div className="space-y-1">
                      {WHALE_DROPS.map((drop, i) => (
                        <div key={i} className="flex items-center justify-between text-xs py-1 border-b border-border/50 last:border-0">
                          <div className="flex items-center gap-2">
                            <span className="w-8 text-right font-mono text-muted-foreground">{(drop.chance * 100).toFixed(0)}%</span>
                            <span className="text-foreground">{drop.name}{drop.qty > 1 ? ` ×${drop.qty}` : ""}</span>
                          </div>
                          <span className="font-mono text-muted-foreground">
                            {drop.price > 0 ? `${(drop.price / 10000).toFixed(0)}만G` : "-"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {engraving.fishermanRoulette > 0 && (
                <section className="bg-card p-6 rounded-2xl border border-violet-500/40 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-base">🎲</span>
                      <h3 className="text-base font-semibold text-foreground">어부 룰렛</h3>
                      <span className="text-xs text-violet-600 dark:text-violet-400 font-medium bg-violet-500/10 px-2 py-0.5 rounded-full">
                        {forward.effects.fishermanRoulette}% 확률
                      </span>
                    </div>
                    {!forward.engravingActive.fishermanRoulette && (
                      <span className="text-[10px] text-muted-foreground">
                        낚싯대 {FISHER_INSCRIPTION_ENGRAVING.FISHERMAN_ROULETTE[engraving.fishermanRoulette - 1].minEnhance}강 이상 필요
                      </span>
                    )}
                  </div>

                  <div className="text-[10px] text-muted-foreground space-y-0.5">
                    <div>주사위 눈 1~6 (평균 3.5)</div>
                    <div>90% ×5 | 10% ×10</div>
                  </div>
                </section>
              )}

              {(config.raiseMe > 0 || engraving.companionFishSearch > 0) && (
                <section className="bg-card p-6 rounded-2xl border border-pink-500/40 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-base">🐠</span>
                      <h3 className="text-base font-semibold text-foreground">반려 물고기</h3>
                      <span className="text-xs text-pink-600 dark:text-pink-400 font-medium bg-pink-500/10 px-2 py-0.5 rounded-full">
                        {(forward.effects.raiseMe + (forward.engravingActive.companionFishSearch ? forward.effects.companionFishSearch : 0)).toFixed(1)}% 확률
                      </span>
                    </div>
                    {engraving.companionFishSearch > 0 && !forward.engravingActive.companionFishSearch && (
                      <span className="text-[10px] text-muted-foreground">
                        낚싯대 {FISHER_INSCRIPTION_ENGRAVING.COMPANION_FISH_SEARCH[engraving.companionFishSearch - 1].minEnhance}강 이상 필요
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setBabyFishTableOpen(v => !v)}
                    className="w-full flex items-center justify-between text-[10px] text-muted-foreground mb-2 hover:text-foreground transition-colors"
                  >
                    <span>
                      드롭 테이블 (1마리당 기댓값 {formatNum(Math.floor(BABY_FISH_EXPECTED_VALUE * (1 + forward.effects.noblyRaised / 100)))}G
                      {forward.effects.noblyRaised > 0})
                    </span>
                    <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", babyFishTableOpen && "rotate-180")} />
                  </button>
                  {babyFishTableOpen && (
                    <div className="space-y-1">
                      {BABY_FISH_DROPS.map((drop, i) => {
                        const adjustedPrice = drop.basePrice * 3 * (1 + forward.effects.noblyRaised / 100);
                        return (
                          <div key={i} className="flex items-center justify-between text-xs py-1 border-b border-border/50 last:border-0">
                            <div className="flex items-center gap-2">
                              <span className="w-10 text-right font-mono text-muted-foreground">{(drop.chance * 100).toFixed(0)}%</span>
                              <span className="text-foreground">{drop.name}</span>
                              <span className="text-[10px] text-muted-foreground">{drop.grade}</span>
                            </div>
                            <span className="font-mono text-muted-foreground">
                              {(adjustedPrice / 10000).toFixed(1)}만G
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">

            <section className="relative overflow-hidden p-6 rounded-3xl shadow-sm border border-indigo-500/30 bg-gradient-to-br from-indigo-300 to-blue-700 text-white">
              <div className="absolute inset-0 bg-black/40" />
              <div className="relative space-y-4">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <h3 className="text-[11px] text-white/50 uppercase tracking-widest font-semibold">총 수익</h3>
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="flex text-[10px] font-semibold rounded-full overflow-hidden border border-white/20">
                        <button
                          onClick={() => setRevenueMode("all")}
                          className={`px-2.5 py-1 transition-colors ${revenueMode === "all" ? "bg-white/20 text-white" : "text-white/50 hover:text-white/80"}`}
                        >전체</button>
                        <button
                          onClick={() => setRevenueMode("alchemy")}
                          className={`px-2.5 py-1 transition-colors ${revenueMode === "alchemy" ? "bg-white/20 text-white" : "text-white/50 hover:text-white/80"}`}
                        >연금만</button>
                        <button
                          onClick={() => setRevenueMode("seafood")}
                          className={`px-2.5 py-1 transition-colors ${revenueMode === "seafood" ? "bg-white/20 text-white" : "text-white/50 hover:text-white/80"}`}
                        >어패류 판매</button>
                      </div>
                      <div className="flex items-center gap-1.5 text-white/50 text-xs">
                        <Fish className="w-3.5 h-3.5" />
                        <span>{forward.catches.toLocaleString()}회 채집</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-black font-mono text-4xl md:text-5xl tracking-tight">
                      {formatNum(totalRevenue)}
                    </span>
                    <CoinIcon size={15} />
                  </div>
                </div>

                {revenueMode !== "seafood" && totalCraftSec > 0 && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="inline-flex items-center gap-1.5 text-[11px] text-white/80 bg-white/10 px-2.5 py-1 rounded-full border border-white/20">
                      <span className="text-white/60">총 연금 시간</span>
                      <span className="font-mono font-semibold">{formatCraftTime(totalCraftSec)}</span>
                      {config.timeReduction > 0 && (
                        <span className="text-cyan-200">
                          (술술 -{FISHER_SKILL_DATA.TIME_REDUCTION[config.timeReduction - 1].effect}%)
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-white/50">* 완성품 제작 시간을 제외한 시간입니다</span>
                  </div>
                )}

                {revenueMode === "seafood" && (
                  <div className="flex gap-3 text-[11px]">
                    {(["star1", "star2", "star3"] as const).map((k, i) => (
                      <label key={k} className="flex flex-col gap-0.5">
                        <span className="text-white/50">{i + 1}성 가격</span>
                        <input
                          type="number"
                          min={0}
                          value={rawSalePrice[k] || ""}
                          placeholder="0"
                          onChange={e => setRawSalePrice(prev => ({ ...prev, [k]: Math.max(0, Number(e.target.value)) }))}
                          className="w-20 bg-white/10 border border-white/20 rounded px-2 py-0.5 font-mono text-white text-[11px] focus:outline-none focus:border-white/50"
                        />
                      </label>
                    ))}
                  </div>
                )}

                {(() => {
                  const pct = (v: number) => totalRevenue > 0 ? `${Math.round((v / totalRevenue) * 100)}%` : '0%';
                  const alchemyRevenue = profit?.totalRevenue ?? 0;

                  const craftAndWhale = craftRevenue + whaleRevenue95;

                  const allRows = [
                    { label: '연금품', img: cdn('/img/fisher/seafood/1star_oyster.png'), revenue: alchemyRevenue, sub: undefined, dim: !profit || alchemyRevenue === 0 },
                    { label: '공예품', img: cdn('/img/fisher/crafts/mystery_shell.png'), revenue: craftAndWhale, sub: undefined, dim: craftAndWhale === 0 },
                    { label: '반려 물고기', img: cdn('/img/fisher/aquarium/aquarium_babyfish_4.png'), revenue: babyFishRevenue, sub: undefined, dim: babyFishRevenue === 0 },
                  ];

                  const alchemyRows = [
                    { label: '연금품', img: cdn('/img/fisher/seafood/1star_oyster.png'), revenue: alchemyRevenue, sub: undefined, dim: !profit || alchemyRevenue === 0 },
                  ];

                  const seafoodRows = [
                    { label: '어패류 판매', img: cdn('/img/fisher/seafood/1star_oyster.png'), revenue: seafoodSaleRevenue, sub: '수수료 5% 차감', dim: seafoodSaleRevenue === 0 },
                    { label: '공예품', img: cdn('/img/fisher/crafts/mystery_shell.png'), revenue: craftAndWhale, sub: undefined, dim: craftAndWhale === 0 },
                    { label: '반려 물고기', img: cdn('/img/fisher/aquarium/aquarium_babyfish_4.png'), revenue: babyFishRevenue, sub: undefined, dim: babyFishRevenue === 0 },
                  ];

                  const rows = revenueMode === 'alchemy' ? alchemyRows : revenueMode === 'seafood' ? seafoodRows : allRows;

                  return (
                    <div className="pt-3 border-t border-white/20 space-y-1.5">
                      {rows.map(({ label, img, revenue, sub, dim }) => (
                        <div key={label} className={`flex items-center justify-between text-[11px] ${dim ? 'opacity-40' : ''}`}>
                          <span className="flex items-center gap-1.5 text-white/70">
                            <img src={img} alt={label} width={14} height={14} className="object-contain [image-rendering:pixelated]" />
                            {label}
                          </span>
                          <span className="flex items-center gap-1.5 font-mono text-white">
                            {sub && <span className="text-[9px] text-white/40 mr-1">{sub}</span>}
                            {formatNum(revenue)}
                            <CoinIcon size={9} />
                            <span className="text-white/40 text-[10px] w-8 text-right">{pct(revenue)}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  );
                })()}


                <p className="text-[10px] text-white/50">
                  * 연금품(희석액 포함, 부재료 비용 제외) * 반려물고기(애정도 100 기준)
                </p>
              </div>
            </section>
            <Link
              href="/home/calculator/seafood-sales"
              prefetch={false}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-muted/50 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <Fish className="h-3.5 w-3.5" />
              어패류 판매 계산기로 이동
            </Link>
            <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-foreground">예상 획득 아이템</h3>
                <div className="text-right text-xs text-muted-foreground">
                  총 채집: <span className="font-bold text-foreground">{forward.catches.toLocaleString()}회</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img src={cdn("/img/fisher/seafood/1star_oyster.png")} alt="1성 어패류" width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                    <div className="text-left flex flex-col gap-0.5">
                      <div className="text-[10px] text-muted-foreground">1성 어패류</div>
                      <div className="font-bold text-foreground font-mono text-sm leading-tight">
                        {formatSets(forward.star1)}
                      </div>
                      <div className="text-[9px] text-muted-foreground">
                        ({formatNum(forward.star1)}개)
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img src={cdn("/img/fisher/seafood/2star_oyster.png")} alt="2성 어패류" width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                    <div className="text-left flex flex-col gap-0.5">
                      <div className="text-[10px] text-muted-foreground">2성 어패류</div>
                      <div className="font-bold text-foreground font-mono text-sm leading-tight">
                        {formatSets(forward.star2)}
                      </div>
                      <div className="text-[9px] text-muted-foreground">
                        ({formatNum(forward.star2)}개)
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl border flex items-center justify-between bg-amber-500/10 border-amber-500/30">
                  <div className="flex items-center gap-2">
                    <img src={cdn("/img/fisher/seafood/3star_oyster.png")} alt="3성 어패류" width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                    <div className="text-left flex flex-col gap-0.5">
                      <div className="text-[10px] text-amber-700 dark:text-amber-300">3성 어패류</div>
                      <div className="font-bold font-mono text-sm leading-tight text-amber-700 dark:text-amber-300">
                        {formatSets(forward.star3)}
                      </div>
                      <div className="text-[9px] text-amber-600/80 dark:text-amber-400/80 whitespace-nowrap">
                        ({formatNum(forward.star3)}개{forward.effects.starStar > 0 ? ` · 별별별 +${forward.effects.starStar}%` : ""})
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img src={cdn("/img/fisher/crafts/mystery_shell.png")} alt="조개" width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                    <div className="text-left flex flex-col gap-0.5">
                      <div className="text-[10px] text-muted-foreground">조개</div>
                      <div className="font-bold text-foreground font-mono text-sm leading-tight">
                        {formatNum(forward.clams)}개
                      </div>
                      <div className="text-[9px] text-muted-foreground whitespace-nowrap">
                        (1회당 {(forward.clamRate * 100).toFixed(0)}%)
                      </div>
                    </div>
                  </div>
                </div>

                {engraving.spiritWhale > 0 && (
                  <div className="bg-cyan-500/10 p-3 rounded-xl border border-cyan-500/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img src={cdn("/img/shared/enchant_icon/engraving/aquaman.png")} alt="정령 고래" width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                      <div className="text-left flex flex-col gap-0.5">
                        <div className="text-[10px] text-cyan-700 dark:text-cyan-300">정령 고래</div>
                        <div className="font-bold text-cyan-700 dark:text-cyan-300 font-mono text-sm leading-tight">
                          {forward.engravingActive.spiritWhale
                            ? (forward.catches * forward.effects.spiritWhale / 100).toFixed(1)
                            : "0"}회
                        </div>
                        <div className="text-[9px] text-cyan-600/70 dark:text-cyan-400/70">
                          {forward.effects.spiritWhale}% 확률
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-cyan-700 dark:text-cyan-300 font-mono text-sm">
                        +{formatNum(whaleRevenue95)}
                      </div>
                    </div>
                  </div>
                )}

                {engraving.fishermanRoulette > 0 && (
                  <div className="bg-violet-500/10 p-3 rounded-xl border border-violet-500/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img src={cdn("/img/shared/enchant_icon/engraving/surprise.png")} alt="어부 룰렛" width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                      <div className="text-left flex flex-col gap-0.5">
                        <div className="text-[10px] text-violet-700 dark:text-violet-300">어부 룰렛</div>
                        <div className="font-bold text-violet-700 dark:text-violet-300 font-mono text-sm leading-tight">
                          {(forward.catches * forward.effects.fishermanRoulette / 100).toFixed(1)}회
                        </div>
                        <div className="text-[9px] text-violet-600/70 dark:text-violet-400/70">
                          어패류 {formatNum(forward.catches * forward.effects.fishermanRoulette / 100 * ROULETTE_EXPECTED_FISH)}개
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-violet-700 dark:text-violet-300 font-mono text-sm">
                        {forward.effects.fishermanRoulette}%
                      </div>
                    </div>
                  </div>
                )}

                {(config.raiseMe > 0 || engraving.companionFishSearch > 0) && (
                  <div className="bg-pink-500/10 p-3 rounded-xl border border-pink-500/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img src={cdn("/img/fisher/aquarium/aquarium_babyfish_4.png")} alt="반려 물고기" width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                      <div className="text-left flex flex-col gap-0.5">
                        <div className="text-[10px] text-pink-700 dark:text-pink-300">반려 물고기</div>
                        <div className="font-bold text-pink-700 dark:text-pink-300 font-mono text-sm leading-tight">
                          {forward.babyFish.toFixed(1)}마리
                        </div>
                        <div className="text-[9px] text-pink-600/70 dark:text-pink-400/70">
                          나를 키워라 {forward.effects.raiseMe}%
                          {engraving.companionFishSearch > 0 && forward.engravingActive.companionFishSearch && ` + 반려어 탐색 ${forward.effects.companionFishSearch}%`}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-pink-700 dark:text-pink-300 font-mono text-sm">
                        +{formatNum(babyFishRevenue)}
                      </div>
                    </div>
                  </div>
                )}

                <div className={cn(
                  "p-3 rounded-xl border flex items-center justify-between transition-all",
                  (config.shipCount ?? 0) > 0
                    ? "bg-blue-500/5 border-blue-500/20"
                    : "bg-muted/40 border-dashed border-border opacity-70"
                )}>
                  <div className="flex items-center gap-2">
                    <div className="relative shrink-0">
                      <img
                        src={cdn("/img/fisher/ancient_coin.png")}
                        alt="고대 주화"
                        width={28}
                        height={28}
                        className={cn(
                          "object-contain [image-rendering:pixelated]",
                          (config.shipCount ?? 0) === 0 && "grayscale opacity-40"
                        )}
                      />
                      {(config.shipCount ?? 0) === 0 && (
                        <span className="absolute -bottom-1 -right-1 text-[8px] bg-background border border-border rounded-full w-4 h-4 flex items-center justify-center">🔒</span>
                      )}
                    </div>
                    <div className="text-left flex flex-col gap-0.5">
                      <div className={cn(
                        "text-[10px] font-medium",
                        (config.shipCount ?? 0) > 0 ? "text-blue-600 dark:text-blue-400" : "text-muted-foreground"
                      )}>고대 주화</div>
                      <div className={cn(
                        "font-bold font-mono text-sm leading-tight",
                        (config.shipCount ?? 0) > 0 ? "text-blue-600 dark:text-blue-400" : "text-muted-foreground"
                      )}>
                        {(config.shipCount ?? 0) > 0
                          ? `${(forward.catches * (0.05 + (forward.engravingActive.coinSearch ? forward.effects.coinSearch / 100 : 0))).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 1 })}개`
                          : "0개"
                        }
                      </div>
                      <div className="text-[9px] text-muted-foreground">({5 + (forward.engravingActive.coinSearch ? forward.effects.coinSearch : 0)}%)</div>
                    </div>
                  </div>
                </div>
              </div>

            </section>

            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 text-xs text-amber-700 dark:text-amber-300 space-y-1">
              <div className="font-semibold">안내</div>
              <ul className="space-y-0.5 text-amber-700/80 dark:text-amber-300/80 list-disc list-inside">
                <li>공예품 수익은 최고가 기준에서 <strong>95% 보정</strong>된 값이며, 실제 거래가와 차이가 있을 수 있습니다.</li>
                <li>공예품은 판매까지 시간이 걸릴 수 있으므로(공예 시세 변동), 안정적인 연금 수익과 비교해 판단해주세요.</li>
                <li>추가로 공예품 제작시 필요한 부재료 비용의 차감 전 금액임을 알려드립니다.</li>
                <li>본 계산기의 결과는 실제 인게임 수치와 오차가 발생할 수 있으니, 참고용으로 활용해 주세요</li>
              </ul>
            </div>

            <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <div className="flex justify-between items-center mb-4 gap-3 flex-wrap">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <h3 className="text-base font-semibold text-foreground">추천 전문가 & 각인</h3>
                </div>
                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setExcludeStoneValue(!excludeStoneValue)}
                    className={cn(
                      "inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border transition-colors",
                      excludeStoneValue
                        ? "bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300"
                        : "bg-muted border-border text-muted-foreground hover:border-muted-foreground"
                    )}
                  >
                    <span className={cn("w-2 h-2 rounded-full", excludeStoneValue ? "bg-blue-500" : "bg-muted-foreground/40")} />
                    어빌 값 제외
                  </button>
                  <button
                    type="button"
                    onClick={() => setExcludeSpValue(!excludeSpValue)}
                    className={cn(
                      "inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border transition-colors",
                      excludeSpValue
                        ? "bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300"
                        : "bg-muted border-border text-muted-foreground hover:border-muted-foreground"
                    )}
                  >
                    <span className={cn("w-2 h-2 rounded-full", excludeSpValue ? "bg-blue-500" : "bg-muted-foreground/40")} />
                    스킬포인트 값 제외
                  </button>
                </div>
                <span className="text-[10px] text-muted-foreground">
                  * 각인은 각인 페이지에서 영혼 계약서 가격 입력 시 표시됩니다. 도구 최소 레벨은 고려되지 않습니다.
                  * 각인석 값도 추가해야합니다!!!

                </span>
              </div>

              {recommendation.candidates.length > 0 ? (
                <div className="space-y-3">
                  {recommendation.candidates.slice(0, 5).map((item, index) => {
                    const isRod = item.category === "rod";
                    const displayName = item.name.replace(/\s\d+(레벨|강)$/, "");
                    const levelText = isRod ? `${item.targetLevel}강` : `Lv.${item.targetLevel}`;
                    const isFirst = index === 0;

                    return (
                      <div
                        key={`${item.category}-${item.engravingKey ?? item.skillKey}-${item.targetLevel}`}
                        className={cn(
                          "relative flex flex-col md:flex-row md:items-center justify-between p-4 rounded-2xl border transition-all duration-300 gap-4",
                          isFirst
                            ? "bg-amber-500/[0.03] dark:bg-amber-500/[0.015] border-amber-500/30 hover:border-amber-500/50 shadow-sm hover:shadow shadow-amber-500/5 hover:-translate-y-0.5"
                            : "bg-muted/30 dark:bg-muted/10 border-border hover:border-border-hover hover:bg-muted/50 hover:-translate-y-0.5"
                        )}
                      >
                        {/* 왼쪽 영역: 순위 + 아이콘 + 명칭/레벨 */}
                        <div className="flex items-center ">
                          {/* 순위 배지 */}
                          <span className={cn(
                            "flex items-center justify-center w-6 h-6 rounded-lg text-xs font-bold shrink-0",
                            isFirst
                              ? "bg-amber-500 text-white"
                              : "bg-secondary text-muted-foreground border border-border/50"
                          )}>
                            {index + 1}
                          </span>

                          {/* 아이콘 */}
                          <div className="p-1.5 flex items-center justify-center w-9 h-9">
                            {item.category === "skill" && item.skillKey && EXPERT_IMG[item.skillKey as keyof typeof EXPERT_IMG] ? (
                              <img
                                src={EXPERT_IMG[item.skillKey as keyof typeof EXPERT_IMG]}
                                alt={item.name}
                                width={22}
                                height={22}
                                className="object-contain [image-rendering:pixelated]"
                              />
                            ) : item.category === "engraving" && item.engravingKey && ENGRAVING_IMG[item.engravingKey] ? (
                              <img
                                src={ENGRAVING_IMG[item.engravingKey]}
                                alt={item.name}
                                width={22}
                                height={22}
                                className="object-contain [image-rendering:pixelated]"
                              />
                            ) : (
                              <Fish className="w-5 h-5 text-blue-500" />
                            )}
                          </div>

                          {/* 명칭 및 레벨 */}
                          <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-1.5 whitespace-nowrap">
                              <span className="font-bold text-sm text-foreground">{displayName}</span>
                              <span className={cn(
                                "text-[10px] font-extrabold px-1.5 py-0.5 rounded-md shrink-0",
                                isFirst
                                  ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                                  : "bg-primary/10 text-primary"
                              )}>
                                {levelText}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* 오른쪽 영역: 투자 수치 분석 Grid */}
                        <div className="grid grid-cols-3 gap-2 md:flex md:items-center md:gap-x-6 md:justify-end border-t md:border-t-0 pt-3 md:pt-0 border-border/50">
                          {/* 투자 비용 */}
                          <div className="flex flex-col md:items-end gap-0.5">
                            <span className="text-[10px] text-muted-foreground">투자 비용</span>
                            <div className="flex items-center gap-2 text-[11px] font-mono text-foreground font-bold">
                              <span className="flex items-center gap-0.5">
                                {formatGold(item.goldCost)}
                              </span>
                              {item.stoneCost > 0 && (
                                <span className="flex items-center gap-0.5">
                                  {item.stoneCost.toLocaleString()}
                                  <img src={cdn("/img/shared/ability_stone.png")} alt="" className="w-3 h-3 object-contain [image-rendering:pixelated]" />
                                </span>
                              )}
                              {item.pointCost > 0 && (
                                <span className="flex items-center gap-0.5">
                                  {item.pointCost.toLocaleString()}
                                  <img src={cdn("/img/shared/skill_arc.png")} alt="" className="w-3 h-3 object-contain [image-rendering:pixelated]" />
                                </span>
                              )}
                            </div>
                          </div>

                          {/* 일일 추가 수익 */}
                          <div className="flex flex-col md:items-end gap-0.5">
                            <span className="text-[10px] text-muted-foreground font-medium">일일 추가 수익</span>
                            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono flex items-center gap-0.5">
                              +{Math.round(item.profitIncr).toLocaleString()}
                            </span>
                          </div>

                          {/* 본전 회수 */}
                          <div className="flex flex-col md:items-end gap-0.5">
                            <span className="text-[10px] text-muted-foreground font-medium">본전 회수</span>
                            <span className="text-xs font-bold text-foreground font-mono">
                              {Math.ceil(item.cost / item.profitIncr)}일
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 text-center text-sm text-muted-foreground bg-muted rounded-xl border border-border">
                  {rodUnequipped
                    ? "낚싯대를 장착하면 추천 전문가가 표시됩니다."
                    : "모든 핵심 전문가와 종결 낚싯대를 달성했습니다."}
                </div>
              )}

              {(() => {
                const excluded: { name: string; icon: string; currentLevel: number; maxLevel: number }[] = [];
                if (revenueMode === "alchemy") {
                  const maxCraftPrice = FISHER_SKILL_DATA.CRAFT_PRICE.length;
                  const maxTimeReduction = FISHER_SKILL_DATA.TIME_REDUCTION.length;
                  const maxClamSearch = FISHER_INSCRIPTION_ENGRAVING.CLAM_SEARCH.length;
                  const maxSpiritWhale = FISHER_INSCRIPTION_ENGRAVING.SPIRIT_WHALE.length;
                  if (config.craftPrice < maxCraftPrice)
                    excluded.push({ name: "조개 좀 사조개", icon: EXPERT_IMG.craftPrice, currentLevel: config.craftPrice, maxLevel: maxCraftPrice });
                  if (config.timeReduction < maxTimeReduction)
                    excluded.push({ name: "물 흐르듯 술술", icon: EXPERT_IMG.timeReduction, currentLevel: config.timeReduction, maxLevel: maxTimeReduction });
                  if (engraving.clamSearch < maxClamSearch)
                    excluded.push({ name: "조개 탐색", icon: ENGRAVING_IMG.CLAM_SEARCH, currentLevel: engraving.clamSearch, maxLevel: maxClamSearch });
                  if (engraving.spiritWhale < maxSpiritWhale)
                    excluded.push({ name: "정령 고래", icon: ENGRAVING_IMG.SPIRIT_WHALE, currentLevel: engraving.spiritWhale, maxLevel: maxSpiritWhale });
                }
                const maxCoinSearch = FISHER_INSCRIPTION_ENGRAVING.COIN_SEARCH.length;
                if (engraving.coinSearch < maxCoinSearch)
                  excluded.push({ name: "주화 탐색", icon: ENGRAVING_IMG.COIN_SEARCH, currentLevel: engraving.coinSearch, maxLevel: maxCoinSearch });
                if (excluded.length === 0) return null;
                return (
                  <div className="mt-4 pt-4 border-t border-border/50">
                    <div className="flex items-center gap-1.5 mb-2">
                      <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">순위 미포함</span>
                    </div>
                    <div className="space-y-2">
                      {excluded.map((item, i) => (
                        <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-dashed border-border bg-muted/20">
                          <div className="flex items-center gap-2">
                            <img src={item.icon} alt={item.name} width={20} height={20} className="object-contain [image-rendering:pixelated] opacity-70" />
                            <span className="text-sm font-medium text-foreground">{item.name}</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground border border-border/50">
                              Lv.{item.currentLevel} → {item.maxLevel}
                            </span>
                          </div>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/40 border border-orange-300 dark:border-orange-700 text-orange-700 dark:text-orange-300 font-medium shrink-0">
                            제외됨
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </section>

            <section id="potion-section" className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <FlaskConical className="w-4 h-4 text-emerald-500" />
                <h3 className="text-base font-semibold text-foreground">스태미나 드링크 수익</h3>
                <div className="ml-auto flex text-[10px] font-bold rounded-full overflow-hidden border border-border">
                  <button
                    onClick={() => setPotionX5(false)}
                    className={`px-2.5 py-1 transition-colors ${!potionX5 ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
                  >×1</button>
                  <button
                    onClick={() => setPotionX5(true)}
                    className={`px-2.5 py-1 transition-colors ${potionX5 ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
                  >×5</button>
                </div>
              </div>

              <div className="space-y-2">
                {STAMINA_POTIONS.map((potion, i) => {
                  const price = potionPrices[i] ?? 0;
                  const mult = potionX5 ? 5 : 1;
                  const revenue = Math.round(potion.stamina * revenuePerStamina) * mult;
                  const totalPrice = price * mult;
                  const net = revenue - totalPrice;
                  return (
                    <div key={potion.id} className="grid grid-cols-[80px_1fr_1fr_1fr] sm:grid-cols-[110px_1.4fr_1fr_1fr] items-center gap-2 sm:gap-2.5 px-3 py-2 rounded-xl bg-muted border border-border">
                      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                        <img
                          src={cdn(`/img/shared/stamina/stamina_drink_${potion.id}.png`)}
                          alt={potion.label}
                          width={24}
                          height={24}
                          className="object-contain [image-rendering:pixelated] shrink-0"
                        />
                        <div className="text-xs font-semibold">
                          <span className="text-foreground block whitespace-nowrap">{potion.label}</span>
                          <div className="text-[10px] text-muted-foreground font-mono whitespace-nowrap">{potion.stamina.toLocaleString()} ST</div>
                        </div>
                      </div>
                      <div className="flex flex-col items-center w-full">
                        <span className="text-[10px] text-muted-foreground mb-0.5">가격{potionX5 ? " ×5" : ""}</span>
                        <div className="flex items-center gap-1 w-full max-w-[130px]">
                          <input
                            type="number"
                            min={0}
                            value={price === 0 ? "" : price}
                            placeholder="0"
                            onChange={e => {
                              const next = [...potionPrices];
                              next[i] = Number(e.target.value) || 0;
                              setPotionPrices(next);
                            }}
                            className="w-full h-7 px-2 rounded-md text-xs font-mono bg-card border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-ring text-right"
                          />
                          <span className="text-[10px] text-muted-foreground shrink-0">G</span>
                        </div>
                        {potionX5 && price > 0 && (
                          <span className="text-[10px] text-muted-foreground font-mono mt-0.5 whitespace-nowrap">= {totalPrice.toLocaleString()}G</span>
                        )}
                      </div>
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] text-muted-foreground mb-0.5">예상 매출</span>
                        <span className="font-mono text-xs text-foreground font-semibold">
                          {revenuePerStamina > 0 ? revenue.toLocaleString() : "-"}
                        </span>
                      </div>
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] text-muted-foreground mb-0.5">순이익</span>
                        {price === 0 ? (
                          <span className="text-[10px] text-muted-foreground">가격 입력</span>
                        ) : (
                          <span className={`font-mono text-xs font-bold ${net >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                            {net >= 0 ? "+" : ""}{net.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {revenuePerStamina === 0 && (
                <p className="text-[11px] text-muted-foreground text-center py-2">
                  낚싯대와 어패류 가격을 설정하면 수익이 표시됩니다.
                </p>
              )}
              <p className="text-[10px] text-muted-foreground/70 mt-3">
                * 현재 스탯/가격 설정 기준이며, 연금 + 공예 + 고래 + 반려물고기 수익을 포함합니다.
              </p>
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
          <img
            src={cdn("/img/fisher/seafood/3star_oyster.png")}
            alt="oyster"
            width={36}
            height={36}
            className="object-contain [image-rendering:pixelated]"
          />
          <img
            src={cdn("/img/fisher/seafood/3star_octopus.png")}
            alt="octopus"
            width={36}
            height={36}
            className="object-contain [image-rendering:pixelated]"
          />
          <img
            src={cdn("/img/fisher/seafood/3star_seaweed.png")}
            alt="seaweed"
            width={36}
            height={36}
            className="object-contain [image-rendering:pixelated]"
          />
        </div>
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Fisher Stamina</span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
            일일 수익 계산
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">현재 스펙으로 채집 가능한 어패류와 예상 수익을 계산합니다</p>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <a
              href="https://wiki.ddingtycoon.kr/ko/categories/%ED%95%B4%EC%96%91-0c3114c6"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground border border-border px-2 py-1 rounded-full hover:border-foreground hover:text-foreground transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              공식 문서로 이동
            </a>
            <span className="text-[10px] text-muted-foreground/70 font-mono">최근 반영 2026-10-21</span>
          </div>
        </div>
      </div>
      <div className="flex items-end gap-2">
        <Link
          href="/settings"
          prefetch={false}
          className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1.5 rounded-full border border-border text-muted-foreground hover:border-muted-foreground hover:text-foreground transition-colors"
        >
          <SlidersHorizontal className="w-3 h-3" />
          공통 시세설정
        </Link>
        <div className="hidden md:flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          자동 저장 중
        </div>
      </div>
    </header>
  );
}


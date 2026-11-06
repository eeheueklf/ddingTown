"use client";

import { useState, type ReactNode } from 'react';
import { ExternalLink, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils/format';
import { ConfigTabBar } from '@/shared/components/config-tab-bar';
import { Label } from '@/shared/ui/label';
import { SliderInput } from '@/shared/components/slider-input';
import { useMiningSimulator } from '../hooks/useMiningSimulator';
import { MINER_ENGRAVING } from '@/lib/data/inscription';
import { MINING_TOOL_DATA } from '@/lib/data/miner';
// Import modularized subcomponents
import { TargetOreSelector, TorchConfig } from './components/config-sections';
import { DailyProfitBanner } from './components/DailyProfitBanner';
import { ExpectedItemsCard } from './components/ExpectedItemsCard';
import { RecommendedSpecialists } from './components/RecommendedSpecialists';
import { EngravingCard, ENGRAVING_KEYS } from './components/EngravingCard';
import { MiningGuideHeader } from './components/MiningGuideHeader';
import { GeodePolishCard } from './components/GeodePolishCard';

import { SKILL_IMGS } from './components/skill-imgs';
import { FLUORESCENT_RECIPES, FLUORESCENT_DROP_RATES, GRADE_STYLES } from '@/lib/data/miner_fluorescent';
import { STAMINA_MIN, STAMINA_MAX, STAMINA_STEP } from '@/lib/config/stamina';

const GENERATOR_TIERS = ['하급', '중급', '상급'] as const;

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

const CONFIG_TABS = [
  { key: 'basic' as const, label: '기본' },
  { key: 'price' as const, label: '시세' },
  { key: 'stat' as const, label: '스탯' },
  { key: 'engraving' as const, label: '각인' },
];

export function MiningGuideClient() {
  const {
    targetOre, isTorchSelfMade,
    torchStackPrice,
    sparkle, dazzle, lucky,
    fiery, preciousPrice, gemGod, kobiTime, candyDrop, laborOffice, fluorescentPainting, pickaxeStage,
    stamina,
    ingotPrice, navPointPrice, skillPointPrice,
    gamePrices,
    generatorTier, setGeneratorTier,
    engraving, updateConfig, updateExpertConfig, updateEngraving,
    excludeStoneValue, setExcludeStoneValue,
    excludeSpValue, setExcludeSpValue,
    gemMode, setGemMode,
    enableFluorescent, setEnableFluorescent,
    enableNav, setEnableNav,
    showLifestoneProfit, setShowLifestoneProfit,
    simulationResult,
  } = useMiningSimulator();

  const [fluorescentTableOpen, setFluorescentTableOpen] = useState(false);
  const [activeConfigTab, setActiveConfigTab] = useState<'basic' | 'price' | 'stat' | 'engraving'>('basic');
  const [itemsCollapsed, setItemsCollapsed] = useState(false);
  const [openExpertSections, setOpenExpertSections] = useState<Record<string, boolean>>({
    island: true, gem: true, fluorescent: true,
  });
  const toggleExpertSection = (key: string) =>
    setOpenExpertSections(prev => ({ ...prev, [key]: !prev[key] }));
  const [activeEngravingTab, setActiveEngravingTab] = useState<'revenue' | 'utility'>('revenue');

  const inactiveEngravings = (() => {
    const items: { label: string; minEnhance: number }[] = [];
    if (engraving.mineralLuck > 0 && !simulationResult.engravingActive.mineralLuck)
      items.push({ label: '광물 행운', minEnhance: MINER_ENGRAVING.MINERAL_LUCK[engraving.mineralLuck - 1].minEnhance });
    if (engraving.relicSearch > 0 && !simulationResult.engravingActive.relicSearch)
      items.push({ label: '유물 탐색', minEnhance: MINER_ENGRAVING.RELIC_SEARCH[engraving.relicSearch - 1].minEnhance });
    if (engraving.kobiSearch > 0 && !simulationResult.engravingActive.kobiSearch)
      items.push({ label: '코비 탐색', minEnhance: MINER_ENGRAVING.KOBI_SEARCH[engraving.kobiSearch - 1].minEnhance });
    if (engraving.gemKobi > 0 && !simulationResult.engravingActive.gemKobi)
      items.push({ label: '정동석 코비', minEnhance: MINER_ENGRAVING.GEM_KOBI[engraving.gemKobi - 1].minEnhance });
    if (engraving.mineCart > 0 && !simulationResult.engravingActive.mineCart)
      items.push({ label: '광산 수레', minEnhance: MINER_ENGRAVING.MINE_CART[engraving.mineCart - 1].minEnhance });
    if (engraving.minerRoulette > 0 && !simulationResult.engravingActive.minerRoulette)
      items.push({ label: '광부 룰렛', minEnhance: MINER_ENGRAVING.MINER_ROULETTE[engraving.minerRoulette - 1].minEnhance });
    if (engraving.radianceSearch > 0 && !simulationResult.engravingActive.radianceSearch)
      items.push({ label: '광채 탐색', minEnhance: MINER_ENGRAVING.RADIANCE_SEARCH[engraving.radianceSearch - 1].minEnhance });
    return items;
  })();

  return (
    <div className="text-foreground font-sans">
      <div className="max-w-7xl mx-auto space-y-6">

        <MiningGuideHeader />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left Column: Config Panel (sticky on desktop) */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20 lg:self-start">
            <section className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden">

              <ConfigTabBar tabs={CONFIG_TABS} activeTab={activeConfigTab} onTabChange={(key) => setActiveConfigTab(key as typeof activeConfigTab)} />

              {/* Tab: 기본 세팅 */}
              {activeConfigTab === 'basic' && (
                <div className="p-6 space-y-5">
                  <TargetOreSelector targetOre={targetOre} updateConfig={updateConfig} />

                  <TorchConfig
                    targetOre={targetOre}
                    isTorchSelfMade={isTorchSelfMade}
                    updateConfig={updateConfig}
                  />

                  <div className="pt-4 border-t border-border">
                    <label className="block text-sm font-bold text-foreground mb-2">광채 생성기</label>
                    <div className="grid grid-cols-3 gap-2">
                      {GENERATOR_TIERS.map((tier) => (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => setGeneratorTier(tier)}
                          className={cn(
                            "py-2 px-1 rounded-lg text-sm font-bold transition-all border",
                            generatorTier === tier
                              ? 'bg-foreground text-background border-foreground'
                              : 'bg-card text-muted-foreground border-border hover:border-muted-foreground'
                          )}
                        >
                          {tier}
                        </button>
                      ))}
                    </div>
                    {pickaxeStage < 7 && (
                      <p className="text-[10px] text-muted-foreground/70 mt-1.5">7강 이상 필요 (현재 미적용)</p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-border">
                    <label className="block text-sm font-bold text-foreground mb-2">수익원 활성화</label>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setGemMode(gemMode === 'include' ? 'exclude' : 'include')}
                        className={cn(
                          "text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all",
                          gemMode === 'include'
                            ? "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/30 opacity-100"
                            : "bg-muted/50 text-muted-foreground border-border opacity-60"
                        )}
                      >
                        {gemMode === 'include' ? '✓' : '—'} 세공
                      </button>
                      <button
                        type="button"
                        onClick={() => setEnableNav(!enableNav)}
                        className={cn(
                          "text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all",
                          enableNav
                            ? "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30 opacity-100"
                            : "bg-muted/50 text-muted-foreground border-border opacity-60"
                        )}
                      >
                        {enableNav ? '✓' : '—'} 항해 포인트
                      </button>
                      <button
                        type="button"
                        onClick={() => setEnableFluorescent(!enableFluorescent)}
                        className={cn(
                          "text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all",
                          enableFluorescent
                            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 opacity-100"
                            : "bg-muted/50 text-muted-foreground border-border opacity-60"
                        )}
                      >
                        {enableFluorescent ? '✓' : '—'} 형광품
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowLifestoneProfit(!showLifestoneProfit)}
                        className={cn(
                          "text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all",
                          showLifestoneProfit
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 opacity-100"
                            : "bg-muted/50 text-muted-foreground border-border opacity-60"
                        )}
                      >
                        {showLifestoneProfit ? '✓' : '—'} 라이프스톤
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: 시세 */}
              {activeConfigTab === 'price' && (
                <div className="p-6 space-y-5">
                  <div className="space-y-3">
                    <Label className="text-xs text-muted-foreground font-semibold">기본 시세</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-muted-foreground mb-1">주괴 1개</label>
                        <input
                          type="number"
                          value={ingotPrice}
                          onChange={(e) => updateConfig('ingotPrice', Number(e.target.value))}
                          className="w-full p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-muted-foreground mb-1">항해 100pt</label>
                        <input
                          type="number"
                          value={navPointPrice}
                          onChange={(e) => updateConfig('navPointPrice', Number(e.target.value))}
                          className="w-full p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-[10px] text-muted-foreground mb-1">횃불 한상자</label>
                        <input
                          type="number"
                          value={Math.round(torchStackPrice * 54)}
                          onChange={(e) => updateConfig('torchStackPrice', Number(e.target.value) / 54)}
                          className="w-full p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border space-y-3">
                    <Label className="text-xs text-muted-foreground font-semibold">라이프스톤</Label>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] text-muted-foreground mb-1">하급</label>
                        <input
                          type="number"
                          value={gamePrices.lifestoneLow}
                          onChange={(e) => gamePrices.setLifestoneLow(Number(e.target.value))}
                          className="w-full p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-muted-foreground mb-1">중급</label>
                        <input
                          type="number"
                          value={gamePrices.lifestoneMid}
                          onChange={(e) => gamePrices.setLifestoneMid(Number(e.target.value))}
                          className="w-full p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-muted-foreground mb-1">상급</label>
                        <input
                          type="number"
                          value={gamePrices.lifestoneHigh}
                          onChange={(e) => gamePrices.setLifestoneHigh(Number(e.target.value))}
                          className="w-full p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: 스탯 & 장비 */}
              {activeConfigTab === 'stat' && (
                <div className="p-6 space-y-5">
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">곡괭이 강화 단계</Label>
                      <select
                        value={pickaxeStage}
                        onChange={(e) => updateConfig('pickaxeStage', Number(e.target.value))}
                        className="w-full h-9 px-3 rounded-md text-sm bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      >
                        <option value="0">장착 안함 / 0강 (기본 1강 스탯)</option>
                        {MINING_TOOL_DATA.map((tool) => (
                          <option key={tool.lv} value={tool.lv}>{tool.lv}강 (기본드롭 {tool.drop}개)</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs text-muted-foreground">오늘 소모할 총 스태미너</Label>
                        <span className="text-xs font-bold font-mono bg-muted text-foreground px-2 py-0.5 rounded-md">
                          {stamina.toLocaleString()}
                        </span>
                      </div>
                      <input
                        type="range" min={STAMINA_MIN} max={STAMINA_MAX} step={STAMINA_STEP} value={stamina}
                        onChange={(e) => updateConfig('stamina', Number(e.target.value))}
                        className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-blue-600 bg-muted"
                      />
                      <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
                        <span>기본 {STAMINA_MIN.toLocaleString()}</span>
                        <span>Max {STAMINA_MAX.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-1 border-t border-border space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs text-muted-foreground">현재 전문가 레벨</label>
                      <Link
                        href="/miner/setting"
                        className="flex items-center gap-1 text-[10px] text-primary hover:underline font-medium"
                      >
                        <ExternalLink className="w-2.5 h-2.5" />
                        전문가 세팅에서 변경
                      </Link>
                    </div>
                    <div className="mt-3 space-y-2">
                      <ExpertSection
                        title="아일랜드"
                        count={5}
                        activeCount={[sparkle, dazzle, lucky, fiery, kobiTime].filter(v => v > 0).length}
                        open={openExpertSections.island}
                        onToggle={() => toggleExpertSection('island')}
                      >
                        <SliderInput label="반짝임의 시작" value={sparkle} setter={(v) => updateExpertConfig('sparkle', v)} max={3}
                          icon={<img src={SKILL_IMGS['반짝임의 시작']} alt="sparkle" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                        />
                        <SliderInput label="반짝반짝 눈이부셔" value={dazzle} setter={(v) => updateExpertConfig('dazzle', v)} max={6}
                          icon={<img src={SKILL_IMGS['반짝반짝 눈이부셔']} alt="dazzle" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                        />
                        <SliderInput label="럭키히트" value={lucky} setter={(v) => updateExpertConfig('luckyHit', v)} max={10}
                          icon={<img src={SKILL_IMGS['럭키히트']} alt="lucky" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                        />
                        <SliderInput label="불붙은 곡괭이" value={fiery} setter={(v) => updateExpertConfig('fiery', v)} max={10}
                          icon={<img src={SKILL_IMGS['불붙은 곡괭이']} alt="fiery" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                        />
                        <SliderInput label="코비 타임" value={kobiTime} setter={(v) => updateExpertConfig('kobiTime', v)} max={7}
                          icon={<img src={SKILL_IMGS['코비 타임']} alt="코비 타임" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                        />
                      </ExpertSection>

                      <ExpertSection
                        title="세공"
                        count={2}
                        activeCount={[preciousPrice, gemGod].filter(v => v > 0).length}
                        open={openExpertSections.gem}
                        onToggle={() => toggleExpertSection('gem')}
                      >
                        <SliderInput label="귀하신 몸값" value={preciousPrice} setter={(v) => updateExpertConfig('preciousPrice', v)} max={6}
                          icon={<img src={SKILL_IMGS['귀하신 몸값']} alt="귀하신 몸값" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                        />
                        <SliderInput label="세공의 신" value={gemGod} setter={(v) => updateExpertConfig('gemGod', v)} max={4}
                          icon={<img src={SKILL_IMGS['세공의 신']} alt="세공의 신" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                        />
                      </ExpertSection>

                      <ExpertSection
                        title="형광"
                        count={3}
                        activeCount={[candyDrop, laborOffice, fluorescentPainting].filter(v => v > 0).length}
                        open={openExpertSections.fluorescent}
                        onToggle={() => toggleExpertSection('fluorescent')}
                      >
                        <SliderInput label="아이원츄캔디!" value={candyDrop} setter={(v) => updateExpertConfig('candyDrop', v)} max={7}
                          icon={<img src={SKILL_IMGS['아이원츄캔디!']} alt="아이원츄캔디!" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                        />
                        <SliderInput label="인력사무소" value={laborOffice} setter={(v) => updateExpertConfig('laborOffice', v)} max={6}
                          icon={<img src={SKILL_IMGS['인력사무소']} alt="인력사무소" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                        />
                        <SliderInput label="내가그린형광그림" value={fluorescentPainting} setter={(v) => updateExpertConfig('fluorescentPainting', v)} max={9}
                          icon={<img src={SKILL_IMGS['내가그린형광그림']} alt="내가그린형광그림" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                        />
                      </ExpertSection>
                    </div>
                    <p className="text-[10px] text-muted-foreground/70">
                      스펙은 전문가 세팅 페이지에 저장된 값을 사용합니다.
                    </p>
                  </div>
                </div>
              )}

              {/* Tab: 각인 */}
              {activeConfigTab === 'engraving' && (
                <div className="p-4 space-y-4">
                  <div className="flex items-center justify-between px-1">
                    <label className="text-xs text-muted-foreground">현재 각인 레벨</label>
                    <Link href="/miner/inscription" prefetch={false} className="flex items-center gap-1 text-[10px] text-primary hover:underline font-medium">
                      <ExternalLink className="w-2.5 h-2.5" />
                      각인 페이지
                    </Link>
                  </div>

                  <div className="flex p-0.5 bg-muted/40 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setActiveEngravingTab('revenue')}
                      className={cn(
                        "flex-1 py-1.5 text-xs font-semibold rounded-md transition-all",
                        activeEngravingTab === 'revenue'
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      광석 & 유물
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveEngravingTab('utility')}
                      className={cn(
                        "flex-1 py-1.5 text-xs font-semibold rounded-md transition-all",
                        activeEngravingTab === 'utility'
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      코비 & 특수
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
                    {ENGRAVING_KEYS.filter((item) => {
                      if (activeEngravingTab === 'revenue') {
                        return item.key === 'MINERAL_LUCK' || item.key === 'RELIC_SEARCH' || item.key === 'MINE_CART' || item.key === 'MINER_ROULETTE';
                      } else {
                        return item.key === 'KOBI_SEARCH' || item.key === 'GEM_KOBI' || item.key === 'RADIANCE_SEARCH';
                      }
                    }).map((item) => (
                      <EngravingCard
                        key={item.key}
                        engravingKey={item.key}
                        value={engraving[item.simKey]}
                        max={item.max}
                        pickaxeStage={pickaxeStage}
                        isActive={!!simulationResult.engravingActive[item.simKey]}
                        onValueChange={(v) => updateEngraving(item.key, v)}
                        customIcon={item.customIcon}
                      />
                    ))}
                  </div>

                  <p className="text-[10px] text-muted-foreground/70 px-1">
                    모든 각인 효과가 수익에 반영됩니다. (곡괭이 강화 단계를 달성해야 활성화됩니다.)
                  </p>

                  {inactiveEngravings.length > 0 && (
                    <div className="bg-cyan-500/10 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 rounded-xl p-3 text-xs font-medium space-y-0.5">
                      {inactiveEngravings.map(({ label, minEnhance }) => (
                        <div key={label}>{label}: 곡괭이 {minEnhance}강 이상 필요 (현재 미적용)</div>
                      ))}
                    </div>
                  )}
                </div>
              )}

            </section>

            {(candyDrop > 0 || laborOffice > 0 || fluorescentPainting > 0) && (
              <section className="bg-card p-6 rounded-2xl border border-amber-500/40 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-base">🪨</span>
                  <h3 className="text-base font-semibold text-foreground">형광 제련품</h3>
                  <span className="text-xs text-amber-600 dark:text-amber-400 font-medium bg-amber-500/10 px-2 py-0.5 rounded-full">
                    캔디 {(simulationResult.candyRate * 100).toFixed(0)}%
                  </span>
                  <span className="text-xs text-orange-600 dark:text-orange-400 font-medium bg-orange-500/10 px-2 py-0.5 rounded-full">
                    길들이기 {(simulationResult.tamingRate * 100).toFixed(0)}%
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs mb-3">
                  <div className="flex items-center gap-3">
                    <div>
                      <span className="text-muted-foreground">하루 캔디 </span>
                      <span className="font-mono font-bold text-foreground">{simulationResult.expectedDailyCandy.toFixed(1)}개</span>
                    </div>
                    <span className="text-muted-foreground/40">→</span>
                    <div>
                      <span className="text-muted-foreground">골렘 </span>
                      <span className="font-mono font-bold text-foreground">{simulationResult.expectedDailyGolems.toFixed(2)}마리</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-bold text-amber-600 dark:text-amber-400">
                      +{Math.floor(simulationResult.evFluorescentTotal).toLocaleString()}G
                    </div>
                    <div className="text-[10px] text-muted-foreground">일일 기댓값</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setFluorescentTableOpen(v => !v)}
                  className="w-full flex items-center justify-between text-[10px] text-muted-foreground hover:text-foreground transition-colors mb-1"
                >
                  <span>
                    드롭 테이블 (골렘 1마리당 기댓값{' '}
                    {Math.floor(FLUORESCENT_RECIPES.reduce((sum, r) => sum + FLUORESCENT_DROP_RATES[r.grade] * r.salePrice * (1 + simulationResult.fluorescentPriceBonus), 0)).toLocaleString()}G)
                  </span>
                  <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", fluorescentTableOpen && "rotate-180")} />
                </button>
                {fluorescentTableOpen && (
                  <div className="mt-1">
                    {FLUORESCENT_RECIPES.map((recipe) => {
                      const dropRate = FLUORESCENT_DROP_RATES[recipe.grade];
                      const priceWithBonus = Math.floor(recipe.salePrice * (1 + simulationResult.fluorescentPriceBonus));
                      return (
                        <div key={recipe.id} className="flex items-center justify-between text-xs py-1 border-b border-border/50 last:border-0">
                          <div className="flex items-center gap-2">
                            <span className="w-8 text-right font-mono text-muted-foreground">{(dropRate * 100).toFixed(0)}%</span>
                            <span className="text-foreground">{recipe.name}</span>
                          </div>
                          <span className="font-mono text-muted-foreground">{(priceWithBonus / 10000).toFixed(1)}만G</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>

          {/* Right Column: Output Banner & Details */}
          <div className="lg:col-span-7 space-y-4">

            {/* 1. Daily expected profit banner */}
            <DailyProfitBanner
              targetOre={targetOre}
              isTorchSelfMade={isTorchSelfMade}
              simulationResult={simulationResult}
              gemMode={gemMode}
              enableFluorescent={enableFluorescent}
              enableNav={enableNav}
              showLifestoneProfit={showLifestoneProfit}
            />

            {/* 2 & 3. Expected Items + Geode Polish (collapsible) */}
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setItemsCollapsed(v => !v)}
                className="group relative flex items-center justify-center w-full py-0.5"
              >
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-border" />
                <span className="relative flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-full border bg-card text-muted-foreground border-border transition-all duration-200 group-hover:text-foreground group-hover:border-muted-foreground group-hover:bg-muted">
                  <ChevronDown className={cn("w-3.5 h-3.5 transition-transform duration-200", itemsCollapsed ? "-rotate-90" : "")} />
                  {itemsCollapsed ? '펼치기' : '접기'}
                </span>
              </button>

              {!itemsCollapsed && (
                <div className="space-y-4">
                  <ExpectedItemsCard
                    targetOre={targetOre}
                    isTorchSelfMade={isTorchSelfMade}
                    simulationResult={simulationResult}
                    showLifestoneProfit={showLifestoneProfit}
                  />

                  <GeodePolishCard
                    targetOre={targetOre}
                    simulationResult={simulationResult}
                  />
                </div>
              )}
            </div>

            {/* 4. Recommended Upgrades Card */}
            <RecommendedSpecialists
              simulationResult={simulationResult}
              excludeStoneValue={excludeStoneValue}
              setExcludeStoneValue={setExcludeStoneValue}
              excludeSpValue={excludeSpValue}
              setExcludeSpValue={setExcludeSpValue}
              abilityStonePrice={gamePrices.abilityStonePrice}
              skillPointPrice={skillPointPrice}
              gemMode={gemMode}
              kobiSearch={engraving.kobiSearch}
              kobiTime={kobiTime}
              gemGod={gemGod}
              preciousPrice={preciousPrice}
              radianceSearch={engraving.radianceSearch}
            />

          </div>

        </div>
      </div>
    </div>
  );
}
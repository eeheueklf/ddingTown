"use client";


import { cdn } from '@/lib/utils/cdn'
import Link from 'next/link';
import { useState, useMemo } from 'react';
import { SlidersHorizontal, ExternalLink, Swords, ChevronDown } from 'lucide-react';
import { ConfigTabBar } from '@/shared/components/config-tab-bar';
import { CoinIcon } from '@/shared/components/coin-icon';
import { EngravingCard } from '@/shared/components/engraving-card';
import { useHunterRevenue } from '../hooks/use-hunter-revenue';
import { SWORD_DATA, VARIANT_SOUL_RATES, TRAP_SUCCESS_RATES, PREDATOR_SPAWN_RATES, CAPTURE_PRICE_BONUSES, ENGRAVE_SUCCESS_RATES, WRAITH_PRICE_BONUSES, HUNTER_ROULETTE_RATES, LOOT_LUCK_RATES } from '../lib/calculate-hunter-revenue';
import { Label } from '@/shared/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { HUNTER_ENGRAVING, HUNTER_INSCRIPTION_META } from '@/lib/data/inscription';
import { useGamePrices } from '@/shared/hooks/use-game-prices';
import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { recommendHunterExperts, type HunterEngravingCostConfig } from '../lib/recommend-hunter-experts';
import { cn } from '@/lib/utils/format';

const PER_SET = 64;
function formatSets(n: number) {
  const total = Math.round(n);
  const sets = Math.floor(total / PER_SET);
  const rest = total - sets * PER_SET;
  return `${sets}셋/${rest}개`;
}
function formatNum(n: number) {
  return Math.round(n).toLocaleString();
}

function formatGold(g: number) {
  if (g >= 10000) return `${Math.floor(g / 10000).toLocaleString()}만`;
  if (g >= 1000) return `${Math.floor(g / 1000).toLocaleString()}천`;
  return g.toLocaleString();
}

const EXPERT_IMG: Record<string, string> = {
  predatorSpawnLevel: cdn('/img/hunter/expert/skill_hunting_12.png'),
  capturePriceLevel: cdn('/img/hunter/expert/skill_hunting_14.png'),
  trapSuccessLevel: cdn('/img/hunter/expert/skill_hunting_15.png'),
  variantLevel: cdn('/img/hunter/expert/skill_hunting_10.png'),
  engraveLevel: cdn('/img/hunter/expert/skill_hunting_13.png'),
  wraithLevel: cdn('/img/hunter/expert/skill_hunting_17.png'),
};

const ENGRAVING_IMG: Record<string, string> = {
  TRAIL_TRACK: HUNTER_INSCRIPTION_META.TRAIL_TRACK.image,
  FRAGMENT_SEARCH: HUNTER_INSCRIPTION_META.FRAGMENT_SEARCH.image,
  FRAGMENT_RESONANCE: HUNTER_INSCRIPTION_META.FRAGMENT_RESONANCE.image,
  SAND_SEARCH: HUNTER_INSCRIPTION_META.SAND_SEARCH.image,
  HUNTER_ROULETTE: HUNTER_INSCRIPTION_META.HUNTER_ROULETTE.image,
  LOOT_LUCK: HUNTER_INSCRIPTION_META.LOOT_LUCK.image,
};

const CONFIG_TABS = [
  { key: 'basic', label: '기본 설정' },
  { key: 'stat', label: '스탯' },
  { key: 'engraving', label: '각인' },
];

function NumberInput({
  label, value, onChange, step = 1, min = 0, suffix, placeholder,
}: {
  label: string; value: number; onChange: (v: number) => void;
  step?: number; min?: number; suffix?: string; placeholder?: string;
}) {
  return (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="relative">
        <input
          type="number"
          value={value === 0 ? "" : value}
          placeholder={placeholder}
          min={min}
          step={step}
          onChange={e => onChange(Number(e.target.value) || 0)}
          className="w-full h-9 px-3 rounded-md text-sm font-mono text-right bg-card border border-border text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-2 focus:ring-ring pr-8"
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

function LevelSlider({
  label, value, onChange, max, imgSrc, effectText,
}: {
  label: string; value: number; onChange: (v: number) => void; max: number; imgSrc?: string; effectText?: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-foreground">
          {imgSrc && (
            <img src={imgSrc} alt="" width={14} height={14} className="[image-rendering:pixelated] object-contain" />
          )}
          {label}
        </div>
        <div className="flex items-center gap-2">
          {effectText && (
            <span className="text-[10px] font-mono text-rose-500 dark:text-rose-400">{effectText}</span>
          )}
          <span className="text-xs font-bold bg-muted text-foreground px-2 py-0.5 rounded-md font-mono">Lv.{value}</span>
        </div>
      </div>
      <input
        type="range" min={0} max={max} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-rose-500 bg-border"
      />
      <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
        <span>0</span><span>Max {max}</span>
      </div>
    </div>
  );
}

function SectionToggle({
  label, enabled, onChange, color,
}: { label: string; enabled: boolean; onChange: (v: boolean) => void; color: string }) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all ${enabled
        ? `${color} opacity-100`
        : 'bg-muted/50 text-muted-foreground border-border opacity-60'
        }`}
    >
      {enabled ? '✓' : '—'} {label}
    </button>
  );
}


export function HunterRevenueClient() {
  const { config, update, result, isLoggedIn } = useHunterRevenue();
  const [activeTab, setActiveTab] = useState('basic');
  const [activeEngravingTab, setActiveEngravingTab] = useState<'herbivore' | 'inscription'>('herbivore');
  const [itemsCollapsed, setItemsCollapsed] = useState(false);
  const gamePrices = useGamePrices();
  const [excludeStoneValue, setExcludeStoneValue] = useLocalStorage<boolean>('ddingTown_hunter_recommend_exclude_stone', false);
  const [excludeSpValue, setExcludeSpValue] = useLocalStorage<boolean>('ddingTown_hunter_recommend_exclude_sp', false);
  const [inscriptionContractPrice] = useLocalStorage<number>('ddingTown_hunter_inscription_contract_price', 0);
  const [inscriptionStonePrices] = useLocalStorage<Record<string, { rough: number; neat: number; precise: number }>>(
    'ddingTown_hunter_inscription_stone_prices_by_inscription_v2', {}
  );

  const engravingCost: HunterEngravingCostConfig = { contractPrice: inscriptionContractPrice, stonePrices: inscriptionStonePrices };

  const recommendation = useMemo(
    () => recommendHunterExperts(config, gamePrices, excludeStoneValue, excludeSpValue, engravingCost),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config, excludeStoneValue, excludeSpValue,
      gamePrices.skillPointPrice, gamePrices.abilityStonePrice,
      gamePrices.lifestoneLow, gamePrices.lifestoneMid, gamePrices.lifestoneHigh,
      inscriptionContractPrice, inscriptionStonePrices],
  );

  return (
    <div className="text-foreground">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              <img src={cdn("/img/hunter/expert/skill_hunting_12.png")} alt="" width={36} height={36} className="[image-rendering:pixelated] object-contain" />
              <img src={cdn("/img/hunter/expert/skill_hunting_13.png")} alt="" width={36} height={36} className="[image-rendering:pixelated] object-contain" />
              <img src={cdn("/img/hunter/expert/skill_hunting_17.png")} alt="" width={36} height={36} className="[image-rendering:pixelated] object-contain" />
            </div>
            <div>
              <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Hunter Guide</span>
              <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">일일 수익 계산</h1>
              <p className="text-muted-foreground text-xs mt-0.5">계약서 · 각인석 · 육식동물 · 공룡 수익을 합산합니다</p>
            </div>
          </div>
          <Link
            href="/settings"
            prefetch={false}
            className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1.5 rounded-full border border-border text-muted-foreground hover:border-muted-foreground hover:text-foreground transition-colors"
          >
            <SlidersHorizontal className="w-3 h-3" />
            공통 시세
          </Link>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* ── Left: Config ── */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20 lg:self-start">
            <section className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden">
              <ConfigTabBar tabs={CONFIG_TABS} activeTab={activeTab} onTabChange={setActiveTab} />

              {/* 기본 설정 */}
              {activeTab === 'basic' && (
                <div className="p-5 space-y-5">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">세이지 대검 강화 단계</Label>
                    <Select
                      value={String(config.swordLevel)}
                      onValueChange={v => update('swordLevel', Number(v))}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SWORD_DATA.map(s => (
                          <SelectItem key={s.level} value={String(s.level)}>
                            {s.level}강 — 전리품 {s.lootDrops}개 · 조각 {s.fragmentChance}%
                            {s.sandChance > 0 ? ` · 모래 ${s.sandChance}%` : ''}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2 pt-4 border-t border-border">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs text-muted-foreground">일일 스태미나</Label>
                      <span className="text-xs font-bold font-mono bg-muted px-2 py-0.5 rounded-md">
                        {config.stamina.toLocaleString()}
                      </span>
                    </div>
                    <input
                      type="range" min={3000} max={9000} step={100} value={config.stamina}
                      onChange={e => update('stamina', Number(e.target.value))}
                      className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-rose-500 bg-border"
                    />
                    <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
                      <span>3,000</span>
                      <span>초식 사냥 횟수 {Math.round(config.stamina / 10).toLocaleString()}회</span>
                      <span>9,000</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border space-y-3">
                    <Label className="text-xs text-muted-foreground font-semibold">시세</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <NumberInput label="계약서 1개 가격" value={config.contractPrice} onChange={v => update('contractPrice', v)} step={500} placeholder="19,500" />
                      <NumberInput label="투박한 각인석" value={config.roughStonePrice} onChange={v => update('roughStonePrice', v)} step={1000} placeholder="150,000" />
                      <NumberInput label="단정한 각인석" value={config.neatStonePrice} onChange={v => update('neatStonePrice', v)} step={1000} placeholder="300,000" />
                      <NumberInput label="정교한 각인석" value={config.preciseStonePrice} onChange={v => update('preciseStonePrice', v)} step={1000} placeholder="450,000" />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border space-y-3">
                    <Label className="text-xs text-muted-foreground font-semibold">재료비</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <NumberInput label="영혼불꽃 가격 (64개)" value={config.contractMaterialCost} onChange={v => update('contractMaterialCost', v)} step={1000} placeholder="512,000" />
                      <NumberInput label="덫 가격 (64개)" value={config.trapPrice} onChange={v => update('trapPrice', v)} step={1000} placeholder="352,000" />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border">
                    <div className="flex items-center justify-between mb-3">
                      <Label className="text-xs text-muted-foreground font-semibold">수익원 활성화</Label>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <SectionToggle label="계약서" enabled={config.contractEnabled} onChange={v => update('contractEnabled', v)} color="bg-amber-500/10 text-amber-500 border-amber-500/30" />
                      <SectionToggle label="각인석" enabled={config.inscriptionEnabled} onChange={v => update('inscriptionEnabled', v)} color="bg-purple-500/10 text-purple-500 border-purple-500/30" />
                      <SectionToggle label="육식동물" enabled={config.predatorEnabled} onChange={v => update('predatorEnabled', v)} color="bg-sky-500/10 text-sky-500 border-sky-500/30" />
                      <SectionToggle label="공룡" enabled={config.dinoEnabled} onChange={v => update('dinoEnabled', v)} color="bg-rose-500/10 text-rose-500 border-rose-500/30" />
                    </div>
                  </div>
                </div>
              )}

              {/* 스탯 */}
              {activeTab === 'stat' && (
                <div className="p-6 space-y-5">
                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-xs text-muted-foreground">현재 전문가 레벨</label>
                      <Link
                        href="/hunter/setting"
                        prefetch={false}
                        className="flex items-center gap-1 text-[10px] text-primary hover:underline font-medium"
                      >
                        <ExternalLink className="w-2.5 h-2.5" />
                        전문가 세팅에서 변경
                      </Link>
                    </div>
                    <div className="mt-3 space-y-4 p-3 rounded-lg bg-muted border border-border">
                      <LevelSlider label="피 냄새가 나" value={config.predatorSpawnLevel} onChange={v => update('predatorSpawnLevel', v)} max={3} imgSrc={cdn("/img/hunter/expert/skill_hunting_12.png")}
                        effectText={`등장 ${PREDATOR_SPAWN_RATES[config.predatorSpawnLevel]}%`} />
                      <LevelSlider label="상태 좋네!" value={config.capturePriceLevel} onChange={v => update('capturePriceLevel', v)} max={6} imgSrc={cdn("/img/hunter/expert/skill_hunting_14.png")}
                        effectText={`판매가 +${CAPTURE_PRICE_BONUSES[config.capturePriceLevel]}%`} />
                      <LevelSlider label="넌 내거야!" value={config.trapSuccessLevel} onChange={v => update('trapSuccessLevel', v)} max={6} imgSrc={cdn("/img/hunter/expert/skill_hunting_15.png")}
                        effectText={`포획 ${TRAP_SUCCESS_RATES[config.trapSuccessLevel]}% · 쇠약 ${Math.min(100, TRAP_SUCCESS_RATES[config.trapSuccessLevel] + 60)}%`} />
                      <LevelSlider label="변종 개체" value={config.variantLevel} onChange={v => update('variantLevel', v)} max={10} imgSrc={cdn("/img/hunter/expert/skill_hunting_10.png")}
                        effectText={`영혼 ${VARIANT_SOUL_RATES[config.variantLevel]}%`} />
                      <LevelSlider label="검증된 방식" value={config.engraveLevel} onChange={v => update('engraveLevel', v)} max={4} imgSrc={cdn("/img/hunter/expert/skill_hunting_13.png")}
                        effectText={`조사 성공 ${ENGRAVE_SUCCESS_RATES[config.engraveLevel]}%`} />
                      <LevelSlider label="원혼 사냥꾼" value={config.wraithLevel} onChange={v => update('wraithLevel', v)} max={10} imgSrc={cdn("/img/hunter/expert/skill_hunting_17.png")}
                        effectText={`공룡 판매 +${WRAITH_PRICE_BONUSES[config.wraithLevel]}%`} />
                    </div>
                    <p className="text-[10px] text-muted-foreground/70 mt-2">
                      스펙은 전문가 세팅 페이지에 저장된 값을 사용합니다.
                    </p>
                  </div>

                  {SWORD_DATA[config.swordLevel - 1].sandChance === 0 && (
                    <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-2.5 text-[11px] text-orange-600 dark:text-orange-400">
                      공룡 모래는 9강 이상 세이지 대검에서 획득 가능합니다.
                    </div>
                  )}

                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={config.bargainingEnabled}
                      onChange={e => update('bargainingEnabled', e.target.checked)}
                      className="w-4 h-4 rounded accent-sky-500"
                    />
                    <span className="text-xs text-foreground">🪙 흥정 반영 <span className="text-muted-foreground">(호감도 90+)</span></span>
                  </label>
                </div>
              )}

              {/* 각인 */}
              {activeTab === 'engraving' && (
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-muted-foreground">현재 각인 레벨</label>
                    <Link href="/hunter/inscription" prefetch={false} className="flex items-center gap-1 text-[10px] text-primary hover:underline font-medium">
                      <ExternalLink className="w-2.5 h-2.5" />
                      각인 페이지
                    </Link>
                  </div>

                  <div className="flex p-0.5 bg-muted/40 rounded-lg">
                    {([
                      { key: 'herbivore', label: '초식&육식' },
                      { key: 'inscription', label: '각인석&공룡' },
                    ] as const).map(({ key, label }) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setActiveEngravingTab(key)}
                        className={cn(
                          "flex-1 py-1.5 text-xs font-semibold rounded-md transition-all",
                          activeEngravingTab === key
                            ? "bg-card text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {activeEngravingTab === 'herbivore' && (
                    <>
                      <EngravingCard
                        meta={HUNTER_INSCRIPTION_META.LOOT_LUCK}
                        engravingData={HUNTER_ENGRAVING.LOOT_LUCK}
                        value={config.lootLuckLevel}
                        max={HUNTER_ENGRAVING.LOOT_LUCK.length}
                        isActive={config.lootLuckLevel > 0 && config.swordLevel >= HUNTER_ENGRAVING.LOOT_LUCK[config.lootLuckLevel - 1].minEnhance}
                        onValueChange={v => update('lootLuckLevel', v)}
                        getEffectText={v => v === 0 ? '효과 없음' : `${LOOT_LUCK_RATES[v]}% 확률로 전리품 +1개`}
                        toolLabel="대검"
                      />
                      <EngravingCard
                        meta={HUNTER_INSCRIPTION_META.TRAIL_TRACK}
                        engravingData={HUNTER_ENGRAVING.TRAIL_TRACK}
                        value={config.trailTrackLevel}
                        max={HUNTER_ENGRAVING.TRAIL_TRACK.length}
                        isActive={config.trailTrackLevel > 0 && config.swordLevel >= HUNTER_ENGRAVING.TRAIL_TRACK[config.trailTrackLevel - 1].minEnhance}
                        onValueChange={v => update('trailTrackLevel', v)}
                        getEffectText={v => v === 0 ? '효과 없음' : `흔적 추적 확률 +${HUNTER_ENGRAVING.TRAIL_TRACK[v - 1].effect}%`}
                        toolLabel="대검"
                      />
                      <EngravingCard
                        meta={HUNTER_INSCRIPTION_META.HUNTER_ROULETTE}
                        engravingData={HUNTER_ENGRAVING.HUNTER_ROULETTE}
                        value={config.hunterRouletteLevel}
                        max={HUNTER_ENGRAVING.HUNTER_ROULETTE.length}
                        isActive={config.hunterRouletteLevel > 0 && config.swordLevel >= HUNTER_ENGRAVING.HUNTER_ROULETTE[config.hunterRouletteLevel - 1].minEnhance}
                        onValueChange={v => update('hunterRouletteLevel', v)}
                        getEffectText={v => v === 0 ? '효과 없음' : `주사위 등장 ${HUNTER_ROULETTE_RATES[v]}% · 기대 전리품 +${(HUNTER_ROULETTE_RATES[v] / 100 * 19.25).toFixed(2)}개`}
                        toolLabel="대검"
                      />
                    </>
                  )}

                  {activeEngravingTab === 'inscription' && (
                    <>
                      <EngravingCard
                        meta={HUNTER_INSCRIPTION_META.FRAGMENT_SEARCH}
                        engravingData={HUNTER_ENGRAVING.FRAGMENT_SEARCH}
                        value={config.fragmentSearchLevel}
                        max={HUNTER_ENGRAVING.FRAGMENT_SEARCH.length}
                        isActive={config.fragmentSearchLevel > 0 && config.swordLevel >= HUNTER_ENGRAVING.FRAGMENT_SEARCH[config.fragmentSearchLevel - 1].minEnhance}
                        onValueChange={v => update('fragmentSearchLevel', v)}
                        getEffectText={v => v === 0 ? '효과 없음' : `조각 획득 확률 +${HUNTER_ENGRAVING.FRAGMENT_SEARCH[v - 1].effect}%`}
                        toolLabel="대검"
                      />
                      <EngravingCard
                        meta={HUNTER_INSCRIPTION_META.FRAGMENT_RESONANCE}
                        engravingData={HUNTER_ENGRAVING.FRAGMENT_RESONANCE}
                        value={config.fragmentResonanceLevel}
                        max={HUNTER_ENGRAVING.FRAGMENT_RESONANCE.length}
                        isActive={config.fragmentResonanceLevel > 0 && config.swordLevel >= HUNTER_ENGRAVING.FRAGMENT_RESONANCE[config.fragmentResonanceLevel - 1].minEnhance}
                        onValueChange={v => update('fragmentResonanceLevel', v)}
                        getEffectText={v => v === 0 ? '효과 없음' : `각인석 공명 확률 ${HUNTER_ENGRAVING.FRAGMENT_RESONANCE[v - 1].effect * 0.1}%`}
                        toolLabel="대검"
                      />
                      <EngravingCard
                        meta={HUNTER_INSCRIPTION_META.SAND_SEARCH}
                        engravingData={HUNTER_ENGRAVING.SAND_SEARCH}
                        value={config.sandSearchLevel}
                        max={HUNTER_ENGRAVING.SAND_SEARCH.length}
                        isActive={config.sandSearchLevel > 0 && config.swordLevel >= HUNTER_ENGRAVING.SAND_SEARCH[config.sandSearchLevel - 1].minEnhance}
                        onValueChange={v => update('sandSearchLevel', v)}
                        getEffectText={v => v === 0 ? '효과 없음' : `모래 획득 확률 +${HUNTER_ENGRAVING.SAND_SEARCH[v - 1].effect}%`}
                        toolLabel="대검"
                      />
                    </>
                  )}

                  <p className="text-[10px] text-muted-foreground/70">
                    각인 효과는 평균 기대값으로 반영됩니다.
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* ── Right: Results ── */}
          <div className="lg:col-span-7 space-y-4">

            {/* Total banner */}
            <section className="relative overflow-hidden p-6 rounded-3xl shadow-sm border border-[#F15C5C]/30 bg-gradient-to-br from-[#F9945A] to-[#F15C5C] text-white">
              <div className="absolute inset-0 bg-black/40" />
              <div className="relative space-y-2">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="text-[11px] text-white/50 uppercase tracking-widest font-semibold">하루 예상 총수익</div>
                  <div className="flex items-center gap-1.5 text-white/50 text-xs">
                    <Swords className="w-3.5 h-3.5" />
                    <span>{Math.round(result.kills).toLocaleString()}회 사냥</span>
                  </div>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-black font-mono text-4xl md:text-5xl tracking-tight">
                    {Math.round(result.totalRevenue).toLocaleString()}
                  </span>
                  <CoinIcon size={14} className="mb-0.5" />
                </div>
                <p className="text-[9px] text-white/30">* 육식동물 최저 체력 포획 · 각인석 조사비용 ·  공룡 계약서 비용 반영 · 비용 차감 후 금액입니다</p>
                <div className="pt-3 border-t border-white/20 space-y-1.5">
                  {[
                    { label: '계약서', img: cdn('/img/hunter/island/soul_contract_blue.png'), revenue: result.contractRevenue, enabled: config.contractEnabled, sub: config.contractEnabled && result.contractMaterialCostPerDay > 0 ? `영혼불꽃 ${Math.round(result.contractMaterialCostPerDay).toLocaleString()}` : undefined },
                    { label: '각인석', img: cdn('/img/hunter/island/suspicious_engraving_stone.png'), revenue: result.inscriptionRevenue, enabled: config.inscriptionEnabled, sub: config.inscriptionEnabled && result.investigationCostPerDay > 0 ? `조사 비용 ${Math.round(result.investigationCostPerDay).toLocaleString()}` : undefined },
                    { label: '육식동물', img: cdn('/img/hunter/island/leopard_egg.png'), revenue: result.predatorRevenue, enabled: config.predatorEnabled, sub: config.predatorEnabled && result.trapCostPerDay > 0 ? `덫 비용 ${Math.round(result.trapCostPerDay).toLocaleString()}` : undefined },
                    { label: '공룡', img: cdn('/img/hunter/island/fossil_sand_1.png'), revenue: result.dinoRevenue, enabled: config.dinoEnabled, sub: config.dinoEnabled && result.dinoContractCost > 0 ? `계약서 ${Math.round(result.dinoContractCost).toLocaleString()}` : undefined },
                  ].map(({ label, img, revenue, enabled, sub }) => (
                    <div key={label} className={`flex items-center justify-between text-[11px] ${enabled ? '' : 'opacity-40'}`}>
                      <span className="flex items-center gap-1.5 text-white/70">
                        <img src={img} alt={label} width={14} height={14} className="object-contain [image-rendering:pixelated]" />
                        {label}
                      </span>
                      <span className="flex items-center gap-1.5 font-mono text-white">
                        {sub && <span className="text-[9px] text-white/40 mr-2">{sub}</span>}
                        {Math.round(revenue).toLocaleString()}
                        <CoinIcon size={9} />
                        <span className="text-white/40 text-[10px] w-8 text-right">
                          {result.totalRevenue > 0 ? `${Math.round((revenue / result.totalRevenue) * 100)}%` : '0%'}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>


            {/* Expected items + Processed items (collapsible) */}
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
                  <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-foreground">예상 획득 아이템</h3>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-muted p-3 rounded-xl border border-border flex items-center gap-2">
                        <img src={cdn("/img/hunter/island/item_deer.png")} alt="전리품" width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                        <div className="flex flex-col gap-0.5">
                          <div className="text-[10px] text-muted-foreground">전리품</div>
                          <div className="font-bold text-foreground font-mono text-sm leading-tight">
                            {formatSets(result.kills * SWORD_DATA[config.swordLevel - 1].lootDrops + result.lootLuckPerDay + result.rouletteLootPerDay)}
                          </div>
                          <div className="text-[9px] text-muted-foreground">
                            ({formatNum(result.kills * SWORD_DATA[config.swordLevel - 1].lootDrops + result.lootLuckPerDay + result.rouletteLootPerDay)}개)
                          </div>
                        </div>
                      </div>

                      <div className={`p-3 rounded-xl border flex items-center gap-2 transition-all ${config.predatorEnabled ? 'bg-sky-500/10 border-sky-500/30' : 'bg-muted/40 border-dashed border-border opacity-60'}`}>
                        <img src={cdn("/img/hunter/island/leopard_egg.png")} alt="육식동물" width={28} height={28} className={`object-contain [image-rendering:pixelated] shrink-0 ${!config.predatorEnabled ? 'grayscale' : ''}`} />
                        <div className="flex flex-col gap-0.5">
                          <div className={`text-[10px] ${config.predatorEnabled ? 'text-sky-700 dark:text-sky-300' : 'text-muted-foreground'}`}>육식동물</div>
                          <div className={`font-bold font-mono text-sm leading-tight ${config.predatorEnabled ? 'text-sky-700 dark:text-sky-300' : 'text-muted-foreground'}`}>
                            {result.capturedPredatorsPerDay.toFixed(1)}마리
                          </div>
                          <div className={`text-[9px] ${config.predatorEnabled ? 'text-sky-600/70 dark:text-sky-400/70' : 'text-muted-foreground'}`}>
                            등장 {result.predatorsPerDay.toFixed(1)} · 덫 평균 {(1 / result.captureRate).toFixed(1)}회
                          </div>
                        </div>
                      </div>

                      <div className="bg-muted p-3 rounded-xl border border-border flex items-center gap-2">
                        <img src={cdn("/img/hunter/island/suspicious_engraving_piece.png")} alt="각인석 조각" width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                        <div className="flex flex-col gap-0.5">
                          <div className="text-[10px] text-muted-foreground">각인석 조각</div>
                          <div className="font-bold text-foreground font-mono text-sm leading-tight">
                            {formatSets(result.fragmentsPerDay)}
                          </div>
                          <div className="text-[9px] text-muted-foreground">
                            ({formatNum(result.fragmentsPerDay)}개)
                          </div>
                        </div>
                      </div>

                      <div className={`p-3 rounded-xl border flex items-center gap-2 transition-all ${config.dinoEnabled && SWORD_DATA[config.swordLevel - 1].sandChance > 0 ? 'bg-rose-500/10 border-rose-500/30' : 'bg-muted/40 border-dashed border-border opacity-60'}`}>
                        <div className="relative shrink-0">
                          <img src={cdn("/img/hunter/island/fossil_sand_1.png")} alt="공룡 모래" width={28} height={28} className={`object-contain [image-rendering:pixelated] ${(!config.dinoEnabled || SWORD_DATA[config.swordLevel - 1].sandChance === 0) ? 'grayscale opacity-40' : ''}`} />
                          {SWORD_DATA[config.swordLevel - 1].sandChance === 0 && (
                            <span className="absolute -bottom-1 -right-1 text-[8px] bg-background border border-border rounded-full w-4 h-4 flex items-center justify-center">🔒</span>
                          )}
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <div className={`text-[10px] ${config.dinoEnabled && SWORD_DATA[config.swordLevel - 1].sandChance > 0 ? 'text-rose-700 dark:text-rose-300' : 'text-muted-foreground'}`}>공룡 모래</div>
                          <div className={`font-bold font-mono text-sm leading-tight ${config.dinoEnabled && SWORD_DATA[config.swordLevel - 1].sandChance > 0 ? 'text-rose-700 dark:text-rose-300' : 'text-muted-foreground'}`}>
                            {result.sandPerDay.toFixed(1)}개
                          </div>
                          <div className={`text-[9px] ${config.dinoEnabled && SWORD_DATA[config.swordLevel - 1].sandChance > 0 ? 'text-rose-600/70 dark:text-rose-400/70' : 'text-muted-foreground'}`}>
                            ({result.sandPerDay.toFixed(1)}개)
                          </div>
                        </div>
                      </div>

                      <div className={`p-3 rounded-xl border flex items-center gap-2 transition-all ${config.variantLevel > 0 ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-muted/40 border-dashed border-border opacity-60'}`}>
                        <img src={cdn("/img/hunter/island/soul_flamingo.png")} alt="영혼" width={28} height={28} className={`object-contain [image-rendering:pixelated] shrink-0 ${config.variantLevel === 0 ? 'grayscale opacity-40' : ''}`} />
                        <div className="flex flex-col gap-0.5">
                          <div className={`text-[10px] ${config.variantLevel > 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-muted-foreground'}`}>영혼</div>
                          <div className={`font-bold font-mono text-sm leading-tight ${config.variantLevel > 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-muted-foreground'}`}>
                            {result.soulsPerDay.toFixed(1)}개
                          </div>
                          <div className={`text-[9px] ${config.variantLevel > 0 ? 'text-emerald-600/70 dark:text-emerald-400/70' : 'text-muted-foreground'}`}>
                            ({VARIANT_SOUL_RATES[config.variantLevel]}% 확률)
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Processed items */}
                  <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-foreground">예상 가공 아이템</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className={`p-3 rounded-xl border flex items-center gap-2 transition-all ${config.contractEnabled ? 'bg-amber-500/10 border-amber-500/30' : 'bg-muted/40 border-dashed border-border opacity-60'}`}>
                        <img src={cdn("/img/hunter/island/soul_contract_blue.png")} alt="계약서" width={28} height={28} className={`object-contain [image-rendering:pixelated] shrink-0 ${!config.contractEnabled ? 'grayscale' : ''}`} />
                        <div className="flex flex-col gap-0.5">
                          <div className={`text-[10px] ${config.contractEnabled ? 'text-amber-700 dark:text-amber-300' : 'text-muted-foreground'}`}>계약서</div>
                          <div className={`font-bold font-mono text-sm leading-tight ${config.contractEnabled ? 'text-amber-700 dark:text-amber-300' : 'text-muted-foreground'}`}>
                            {result.contractsPerDay}장
                          </div>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl border bg-purple-500/10 border-purple-500/30 flex items-center gap-2">
                        <img src={cdn("/img/hunter/island/suspicious_engraving_stone.png")} alt="수상한 각인석" width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                        <div className="flex flex-col gap-0.5">
                          <div className="text-[10px] text-purple-700 dark:text-purple-300">수상한 각인석</div>
                          <div className="font-bold font-mono text-sm leading-tight text-purple-700 dark:text-purple-300">
                            {result.investigationsPerDay.toFixed(1)}개
                          </div>
                        </div>
                      </div>

                      <div className={`col-span-2 p-3 rounded-xl border transition-all ${config.predatorEnabled ? 'bg-sky-500/10 border-sky-500/30' : 'bg-muted/40 border-dashed border-border opacity-60'}`}>
                        <div className={`text-[10px] mb-2 ${config.predatorEnabled ? 'text-sky-700 dark:text-sky-300' : 'text-muted-foreground'}`}>육식동물 등급별</div>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { img: cdn('/img/hunter/island/crocodile_1.png'), label: '쇠약한', value: result.capturedPredatorWeakPerDay, pct: '60%' },
                            { img: cdn('/img/hunter/island/crocodile_2.png'), label: '평범한', value: result.capturedPredatorNormalPerDay, pct: '30%' },
                            { img: cdn('/img/hunter/island/crocodile_3.png'), label: '건강한', value: result.capturedPredatorHealthyPerDay, pct: '10%' },
                          ].map(({ img, label, value, pct }) => (
                            <div key={label} className="flex flex-col items-center gap-1 text-center">
                              <img src={img} alt={label} width={24} height={24} className={`object-contain [image-rendering:pixelated] ${!config.predatorEnabled ? 'grayscale' : ''}`} />
                              <div className={`font-bold font-mono text-sm leading-tight ${config.predatorEnabled ? 'text-sky-700 dark:text-sky-300' : 'text-muted-foreground'}`}>{value.toFixed(1)}<span className="text-[10px] font-normal ml-0.5">마리</span></div>
                              <div className={`text-[9px] ${config.predatorEnabled ? 'text-sky-600/70 dark:text-sky-400/70' : 'text-muted-foreground'}`}>{label} · {pct}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="col-span-2 p-3 rounded-xl border bg-purple-500/10 border-purple-500/30">
                        <div className="text-[10px] text-purple-700 dark:text-purple-300 mb-2">각인석 등급별</div>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { img: cdn('/img/hunter/engraving_stone/low_blue_engraving_stone.png'), label: '투박', value: result.roughStonesPerDay, pct: '70%' },
                            { img: cdn('/img/hunter/engraving_stone/medium_blue_engraving_stone.png'), label: '단정', value: result.neatStonesPerDay, pct: '20%' },
                            { img: cdn('/img/hunter/engraving_stone/high_blue_engraving_stone.png'), label: '정교', value: result.preciseStonesPerDay, pct: '10%' },
                          ].map(({ img, label, value, pct }) => (
                            <div key={label} className="flex flex-col items-center gap-1 text-center">
                              <img src={img} alt={label} width={24} height={24} className="object-contain [image-rendering:pixelated]" />
                              <div className="font-bold font-mono text-sm text-purple-700 dark:text-purple-300">{value.toFixed(1)}<span className="text-[10px] font-normal ml-0.5">개</span></div>
                              <div className="text-[9px] text-purple-600/70 dark:text-purple-400/70">{label} · {pct}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className={`col-span-2 p-3 rounded-xl border transition-all ${config.dinoEnabled && SWORD_DATA[config.swordLevel - 1].sandChance > 0 ? 'bg-rose-500/10 border-rose-500/30' : 'bg-muted/40 border-dashed border-border opacity-60'}`}>
                        <div className={`text-[10px] mb-2 ${config.dinoEnabled && SWORD_DATA[config.swordLevel - 1].sandChance > 0 ? 'text-rose-700 dark:text-rose-300' : 'text-muted-foreground'}`}>공룡 종류별 <span className="opacity-60">(복원 {result.restorationsPerDay.toFixed(1)}회)</span></div>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { img: cdn('/img/hunter/island/assembled_fossil_5_1.png'), label: '일반종', value: result.dinoNormalPerDay, pct: '70%' },
                            { img: cdn('/img/hunter/island/assembled_fossil_5_2.png'), label: '희귀종', value: result.dinoRarePerDay, pct: '25%' },
                            { img: cdn('/img/hunter/island/assembled_fossil_5_3.png'), label: '환상종', value: result.dinoLegendaryPerDay, pct: '5%' },
                          ].map(({ img, label, value, pct }) => (
                            <div key={label} className="flex flex-col items-center gap-1 text-center">
                              <img src={img} alt={label} width={24} height={24} className={`object-contain [image-rendering:pixelated] ${(!config.dinoEnabled || SWORD_DATA[config.swordLevel - 1].sandChance === 0) ? 'grayscale' : ''}`} />
                              <div className={`font-bold font-mono text-sm leading-tight ${config.dinoEnabled && SWORD_DATA[config.swordLevel - 1].sandChance > 0 ? 'text-rose-700 dark:text-rose-300' : 'text-muted-foreground'}`}>{value.toFixed(2)}<span className="text-[10px] font-normal ml-0.5">마리</span></div>
                              <div className={`text-[9px] ${config.dinoEnabled && SWORD_DATA[config.swordLevel - 1].sandChance > 0 ? 'text-rose-600/70 dark:text-rose-400/70' : 'text-muted-foreground'}`}>{label} · {pct}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>
                </div>)}
            </div>

            {/* 추천 전문가 & 각인 */}
            <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <div className="flex justify-between items-center mb-4 gap-3 flex-wrap">
                <h3 className="text-base font-semibold text-foreground">추천 전문가 &amp; 각인</h3>
                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setExcludeStoneValue(!excludeStoneValue)}
                    className={cn(
                      "inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border transition-colors",
                      excludeStoneValue
                        ? "bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300"
                        : "bg-muted border-border text-muted-foreground hover:border-muted-foreground"
                    )}
                  >
                    <span className={cn("w-2 h-2 rounded-full", excludeStoneValue ? "bg-rose-500" : "bg-muted-foreground/40")} />
                    어빌 값 제외
                  </button>
                  <button
                    type="button"
                    onClick={() => setExcludeSpValue(!excludeSpValue)}
                    className={cn(
                      "inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border transition-colors",
                      excludeSpValue
                        ? "bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300"
                        : "bg-muted border-border text-muted-foreground hover:border-muted-foreground"
                    )}
                  >
                    <span className={cn("w-2 h-2 rounded-full", excludeSpValue ? "bg-rose-500" : "bg-muted-foreground/40")} />
                    스킬포인트 값 제외
                  </button>
                </div>
                <span className="text-[10px] text-muted-foreground w-full">
                  * 각인 페이지에서 각인 및 계약서 가격 입력 필요합니다!!. * 도구 최소 레벨은 고려되지 않습니다.
                </span>
              </div>

              {recommendation.candidates.length > 0 ? (
                <div className="space-y-3">
                  {recommendation.candidates.slice(0, 5).map((item, index) => {
                    const isSword = item.category === 'sword';
                    const displayName = item.name.replace(/\s\d+(레벨|강)$/, '');
                    const levelText = isSword ? `${item.targetLevel}강` : `Lv.${item.targetLevel}`;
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
                        <div className="flex items-center">
                          <span className={cn(
                            "flex items-center justify-center w-6 h-6 rounded-lg text-xs font-bold shrink-0",
                            isFirst ? "bg-amber-500 text-white" : "bg-secondary text-muted-foreground border border-border/50"
                          )}>
                            {index + 1}
                          </span>

                          <div className="p-1.5 flex items-center justify-center w-9 h-9">
                            {item.category === 'skill' && item.skillKey && EXPERT_IMG[item.skillKey] ? (
                              <img src={EXPERT_IMG[item.skillKey]} alt={item.name} width={22} height={22} className="object-contain [image-rendering:pixelated]" />
                            ) : item.category === 'engraving' && item.engravingKey && ENGRAVING_IMG[item.engravingKey] ? (
                              <img src={ENGRAVING_IMG[item.engravingKey]} alt={item.name} width={22} height={22} className="object-contain [image-rendering:pixelated]" />
                            ) : (
                              <Swords className="w-5 h-5 text-rose-500" />
                            )}
                          </div>

                          <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-1.5 whitespace-nowrap">
                              <span className="font-bold text-sm text-foreground">{displayName}</span>
                              <span className={cn(
                                "text-[10px] font-extrabold px-1.5 py-0.5 rounded-md shrink-0",
                                isFirst ? "bg-amber-500/10 text-amber-600 dark:text-amber-400" : "bg-primary/10 text-primary"
                              )}>
                                {levelText}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 md:flex md:items-center md:gap-x-6 md:justify-end border-t md:border-t-0 pt-3 md:pt-0 border-border/50">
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

                          <div className="flex flex-col md:items-end gap-0.5">
                            <span className="text-[10px] text-muted-foreground font-medium">일일 추가 수익</span>
                            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono flex items-center gap-0.5">
                              +{Math.round(item.profitIncr).toLocaleString()}
                            </span>
                          </div>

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
                  모든 핵심 전문가와 종결 대검을 달성했습니다.
                </div>
              )}
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from 'react';
import { Sparkles, PickaxeIcon, SlidersHorizontal, ExternalLink, Gem } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils/format';
import { Accordion } from '@/shared/components/accordion';
import { Label } from '@/shared/ui/label';
import { SliderInput } from '@/shared/components/slider-input';
import { useMiningSimulator } from '../hooks/useMiningSimulator';
import { MINER_ENGRAVING, MINER_INSCRIPTION_META } from '@/lib/data/inscription';
import { CoinIcon } from '@/shared/components/coin-icon';
import { MINING_TOOL_DATA, ORE_TYPES, OreType } from '@/lib/data/miner';
import Image from 'next/image';

// ============================================================================
// STATIC CONSTANTS & HELPERS
// ============================================================================

const SKILL_IMGS: Record<string, string> = {
  '반짝임의 시작': '/img/miner/m6.png',
  '반짝반짝 눈이부셔': '/img/miner/m13.png',
  '럭키히트': '/img/miner/m5.png',
  '불붙은 곡괭이': '/img/miner/m8.png',
  '귀하신 몸값': '/img/miner/expert/skill_mining_13.png',
  '세공의 신': '/img/miner/expert/skill_mining_18.png',
};

const getSkillImg = (name: string) => {
  const key = Object.keys(SKILL_IMGS).find((k) => name.startsWith(k));
  if (key) return SKILL_IMGS[key];

  const engMeta = Object.values(MINER_INSCRIPTION_META).find((meta) => name.startsWith(meta.name));
  if (engMeta) return engMeta.image;

  return null;
};

const ORE_COLORS: Record<
  OreType,
  {
    selected: string;
    unselected: string;
    hex: string;
    img: string;
    oreImg: string;
    gemImg: string;
    luxuryImg: string;
    gradientClass: string;
  }
> = {
  corum: {
    selected: 'bg-[#DE9C4F] text-white border-[#DE9C4F] shadow-md',
    unselected: 'hover:border-[#DE9C4F]',
    hex: '#DE9C4F',
    img: '/img/miner/island/corum_ingot.png',
    oreImg: '/img/miner/island/corum.png',
    gemImg: '/img/miner/island/geode_colom.png',
    luxuryImg: '/img/miner/luxury/luxury1_3.png',
    gradientClass: 'bg-gradient-to-br from-amber-300 to-orange-600 border-amber-400/30',
  },
  leaftone: {
    selected: 'bg-[#58CE69] text-white border-[#58CE69] shadow-md',
    unselected: 'hover:border-[#58CE69]',
    hex: '#58CE69',
    img: '/img/miner/island/leaftone_ingot.png',
    oreImg: '/img/miner/island/leaftone.png',
    gemImg: '/img/miner/island/geode_leafton.png',
    luxuryImg: '/img/miner/luxury/luxury4_3.png',
    gradientClass: 'bg-gradient-to-br from-green-300 to-emerald-600 border-green-400/30',
  },
  serent: {
    selected: 'bg-[#6B9FD4] text-white border-[#6B9FD4] shadow-md',
    unselected: 'hover:border-[#6B9FD4]',
    hex: '#6B9FD4',
    img: '/img/miner/island/serent_ingot.png',
    oreImg: '/img/miner/island/serent.png',
    gemImg: '/img/miner/island/geode_serent.png',
    luxuryImg: '/img/miner/luxury/luxury7_3.png',
    gradientClass: 'bg-gradient-to-br from-blue-300 to-indigo-600 border-blue-400/30',
  },
};

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

// 1. Target Ore Selector
interface TargetOreSelectorProps {
  targetOre: OreType;
  updateConfig: any;
}

function TargetOreSelector({ targetOre, updateConfig }: TargetOreSelectorProps) {
  return (
    <div>
      <label className="block text-sm font-bold mb-2">목표 광석 선택</label>
      <div className="grid grid-cols-3 gap-2">
        {(['corum', 'leaftone', 'serent'] as const).map((oreKey) => (
          <button
            key={oreKey}
            type="button"
            onClick={() => updateConfig('targetOre', oreKey)}
            className={cn(
              "py-2 px-1 rounded-lg text-sm font-bold transition-all border flex flex-col items-center",
              targetOre === oreKey
                ? ORE_COLORS[oreKey].selected
                : `bg-card text-muted-foreground border-border ${ORE_COLORS[oreKey].unselected}`
            )}
          >
            <Image
              src={ORE_COLORS[oreKey].img}
              alt={ORE_TYPES[oreKey].name}
              width={24}
              height={24}
              unoptimized
              className="mb-1 object-contain"
            />
            {ORE_TYPES[oreKey].name}
            <div
              className="text-[10px] mt-0.5 font-normal"
              style={{ color: targetOre === oreKey ? 'white' : 'var(--muted-foreground)' }}
            >
              횃불 {ORE_TYPES[oreKey].torches}개 필요
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// 2. Torch Config
interface TorchConfigProps {
  targetOre: OreType;
  isTorchSelfMade: boolean;
  torchStackPrice: number;
  updateConfig: any;
}

function TorchConfig({ targetOre, isTorchSelfMade, torchStackPrice, updateConfig }: TorchConfigProps) {
  return (
    <div className="pt-4 border-t border-border">
      <label className="block text-sm text-foreground font-bold mb-2">횃불 조달</label>
      <div className="grid grid-cols-2 gap-2 mb-3">
        <button
          type="button"
          onClick={() => updateConfig('isTorchSelfMade', false)}
          className={cn(
            "py-2 px-2 rounded-lg text-sm font-medium transition-all border",
            !isTorchSelfMade
              ? 'bg-foreground text-background border-foreground'
              : 'bg-card text-muted-foreground border-border hover:border-muted-foreground'
          )}
        >
          구입
        </button>
        <button
          type="button"
          onClick={() => updateConfig('isTorchSelfMade', true)}
          className={cn(
            "py-2 px-2 rounded-lg text-sm font-medium transition-all border",
            isTorchSelfMade
              ? ORE_COLORS[targetOre].selected
              : `bg-card text-muted-foreground border-border ${ORE_COLORS[targetOre].unselected}`
          )}
        >
          자체 제작
        </button>
      </div>
      {!isTorchSelfMade && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-muted-foreground w-20 shrink-0">1세트(64개):</span>
            <input
              type="number"
              value={torchStackPrice}
              onChange={(e) => updateConfig('torchStackPrice', Number(e.target.value))}
              className="flex-1 p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-muted-foreground w-20 shrink-0">한상자 가격:</span>
            <input
              type="number"
              value={torchStackPrice * 54}
              onChange={(e) => updateConfig('torchStackPrice', Number(e.target.value) / 54)}
              className="flex-1 p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
            />
          </div>
        </div>
      )}
    </div>
  );
}

// 3. Market Price Config
interface MarketPriceConfigProps {
  ingotPrice: number;
  navPointPrice: number;
  updateConfig: any;
}

function MarketPriceConfig({ ingotPrice, navPointPrice, updateConfig }: MarketPriceConfigProps) {
  return (
    <div className="pt-4 border-t border-border">
      <label className="block text-sm font-bold text-foreground mb-2">시세</label>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] text-muted-foreground mb-1">주괴 1개 가격</label>
          <input
            type="number"
            value={ingotPrice}
            onChange={(e) => updateConfig('ingotPrice', Number(e.target.value))}
            className="w-full p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
          />
        </div>
        <div>
          <label className="block text-[10px] text-muted-foreground mb-1">항해 100pt 가격</label>
          <input
            type="number"
            value={navPointPrice}
            onChange={(e) => updateConfig('navPointPrice', Number(e.target.value))}
            className="w-full p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
          />
        </div>
      </div>
    </div>
  );
}

// 4. Daily Profit Banner
interface DailyProfitBannerProps {
  targetOre: OreType;
  isTorchSelfMade: boolean;
  simulationResult: any;
  gemMode: 'include' | 'exclude';
  setGemMode: (v: 'include' | 'exclude') => void;
}

function DailyProfitBanner({ targetOre, isTorchSelfMade, simulationResult, gemMode, setGemMode }: DailyProfitBannerProps) {

  const displayTotal = gemMode === 'include'
    ? simulationResult.dailyExpectedGold
    : Math.floor(simulationResult.dailyExpectedGold - simulationResult.evPolishedTotal - simulationResult.evRawGeodeTotal + simulationResult.evAllGeodeRaw);

  return (
    <section
      className="relative overflow-hidden p-6 rounded-3xl shadow-sm border text-white"
      style={{ backgroundColor: ORE_COLORS[targetOre].hex, borderColor: ORE_COLORS[targetOre].hex }}
    >
      <div className="absolute inset-0 bg-black/40" />
      <div className="relative space-y-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h3 className="text-[11px] text-white/50 uppercase tracking-widest font-semibold">하루 예상 총수익</h3>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex text-[10px] font-semibold rounded-full overflow-hidden border border-white/20">
                <button
                  type="button"
                  onClick={() => setGemMode('include')}
                  className={`px-2.5 py-1 transition-colors ${gemMode === 'include' ? 'bg-white/20 text-white' : 'text-white/50 hover:text-white/80'}`}
                >세공 포함</button>
                <button
                  type="button"
                  onClick={() => setGemMode('exclude')}
                  className={`px-2.5 py-1 transition-colors ${gemMode === 'exclude' ? 'bg-white/20 text-white' : 'text-white/50 hover:text-white/80'}`}
                >세공 미포함</button>
              </div>
              <div className="flex items-center gap-1.5 text-white/50 text-xs">
                <Image src={ORE_COLORS[targetOre].img} alt="ore icon" width={20} height={20} unoptimized className="object-contain opacity-80 [image-rendering:pixelated]" />
                <span>{ORE_TYPES[targetOre].name} 기준</span>
              </div>
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-black font-mono text-4xl md:text-5xl tracking-tight">
              {Math.floor(displayTotal).toLocaleString('ko-KR')}
            </span>
            <CoinIcon size={15} />
          </div>
        </div>
        {gemMode === 'include' ? (
          <div className="pt-4 border-t border-white/20 grid grid-cols-5 gap-2 text-center">
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">가공 주괴 수익</div>
              <div className="font-mono text-sm font-bold">{(simulationResult.evOreTotal + simulationResult.evRouletteTotal).toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">정동석 가치</div>
              <div className="font-mono text-sm font-bold">{simulationResult.evRawGeodeTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">세공품 가치</div>
              <div className="font-mono text-sm font-bold">{simulationResult.evPolishedTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">추가 주괴</div>
              <div className="font-mono text-sm font-bold">{simulationResult.evFieryTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">항해 포인트</div>
              <div className="font-mono text-sm font-bold">{(simulationResult.evNavTotal + simulationResult.evMineCartTotal).toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
            </div>
          </div>
        ) : (
          <div className="pt-4 border-t border-white/20 grid grid-cols-4 gap-2 text-center">
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">가공 주괴 수익</div>
              <div className="font-mono text-sm font-bold">{(simulationResult.evOreTotal + simulationResult.evRouletteTotal).toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">정동석 가치</div>
              <div className="font-mono text-sm font-bold">{simulationResult.evAllGeodeRaw.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">추가 주괴</div>
              <div className="font-mono text-sm font-bold">{simulationResult.evFieryTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">항해 포인트</div>
              <div className="font-mono text-sm font-bold">{(simulationResult.evNavTotal + simulationResult.evMineCartTotal).toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
            </div>
          </div>
        )}
        <p className="text-[10px] text-white/50">
          * 횃불 소모값이 이미 차감된 순수익입니다.{' '}
          <span className="font-bold">
            {isTorchSelfMade ? '(자체 제작 0G 적용됨)' : '(상점 구입가 적용됨)'}
          </span>
          * 세공품은 부재료 비용 차감 전 금액입니다.
        </p>
      </div>
    </section>
  );
}

// 6. Expected Items Card
interface ExpectedItemsCardProps {
  targetOre: OreType;
  isTorchSelfMade: boolean;
  simulationResult: any;
  gemMode: 'include' | 'exclude';
}

function ExpectedItemsCard({ targetOre, isTorchSelfMade, simulationResult, gemMode }: ExpectedItemsCardProps) {
  return (
    <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-foreground">예상 획득 아이템</h3>
        <div className="text-right text-xs text-muted-foreground">
          총 예상 주괴: <span className="font-bold text-foreground">{Math.floor(simulationResult.totalExpectedIngots).toLocaleString()}개</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* 1. Ores */}
        <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image src={ORE_COLORS[targetOre].oreImg} alt={simulationResult.currentOre.name} width={28} height={28} unoptimized className="object-contain [image-rendering:pixelated] shrink-0" />
            <div className="text-left flex flex-col gap-0.5">
              <div className="text-[10px] text-muted-foreground">{simulationResult.currentOre.name} 광석</div>
              <div className="font-bold text-foreground font-mono text-sm leading-tight">
                {simulationResult.expectedDailyOres.toLocaleString(undefined, { maximumFractionDigits: 0 })}개
              </div>
              {simulationResult.bonusDailyOres > 0 && (
                <div className="text-[9px] text-muted-foreground whitespace-nowrap">
                  (럭키히트 +{simulationResult.bonusDailyOres.toLocaleString(undefined, { maximumFractionDigits: 0 })})
                </div>
              )}
              {simulationResult.mineralLuckBonusOres > 0 && (
                <div className="text-[9px] text-muted-foreground whitespace-nowrap">
                  (광물 행운 +{simulationResult.mineralLuckBonusOres.toLocaleString(undefined, { maximumFractionDigits: 0 })}개)
                </div>
              )}
              {simulationResult.rouletteMinerals > 0 && (
                <div className="text-[9px] text-violet-600 dark:text-violet-400 whitespace-nowrap">
                  (광부 룰렛 +{simulationResult.rouletteMinerals.toLocaleString(undefined, { maximumFractionDigits: 0 })}개)
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 2. Ingots */}
        <div
          className="p-3 rounded-xl border flex items-center justify-between transition-colors"
          style={{ backgroundColor: `${ORE_COLORS[targetOre].hex}18`, borderColor: `${ORE_COLORS[targetOre].hex}40` }}
        >
          <div className="flex items-center gap-2">
            <Image src={ORE_COLORS[targetOre].img} alt={simulationResult.currentOre.name} width={28} height={28} unoptimized className="object-contain [image-rendering:pixelated] shrink-0" />
            <div className="text-left flex flex-col gap-0.5">
              <div className="text-[10px]" style={{ color: ORE_COLORS[targetOre].hex }}>{simulationResult.currentOre.name} 주괴</div>
              <div className="font-bold font-mono text-sm leading-tight" style={{ color: ORE_COLORS[targetOre].hex }}>
                {simulationResult.expectedDailyFieryIngots.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
              </div>
              {simulationResult.expectedDailyFieryIngots > 0 && (
                <div className="text-[9px] whitespace-nowrap" style={{ color: `${ORE_COLORS[targetOre].hex}99` }}>
                  (불곡 +{simulationResult.expectedDailyFieryIngots.toLocaleString(undefined, { maximumFractionDigits: 1 })})
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 3. Gems */}
        <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image src={ORE_COLORS[targetOre].gemImg} alt={simulationResult.currentOre.gemName} width={28} height={28} unoptimized className="object-contain [image-rendering:pixelated] shrink-0" />
            <div className="text-left flex flex-col gap-0.5">
              <div className="text-[10px] text-muted-foreground">{simulationResult.currentOre.gemName}</div>
              <div className="font-bold text-foreground font-mono text-sm leading-tight">
                {(gemMode === 'include'
                  ? simulationResult.rawGeodeCount
                  : simulationResult.rawGeodeCount + simulationResult.refinedGeodeCount
                ).toLocaleString(undefined, { maximumFractionDigits: 1 })}개
              </div>
              {simulationResult.expectedDailyGemKobis > 0 && (
                <div className="text-[9px] text-amber-600 dark:text-amber-400 whitespace-nowrap">
                  (보석 코비 +{simulationResult.expectedDailyGemKobis.toLocaleString(undefined, { maximumFractionDigits: 1 })}개)
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4. Torches */}
        <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image src='/img/miner/reinforced_torch.png' alt="torch" width={28} height={28} unoptimized className="object-contain [image-rendering:pixelated] shrink-0" />
            <div className="text-left flex flex-col gap-0.5">
              <div className="text-[10px] text-muted-foreground">필요 횃불</div>
              <div className={`${isTorchSelfMade ? 'text-muted-foreground line-through' : 'text-destructive'} font-bold font-mono text-sm leading-tight`}>
                {Math.ceil(simulationResult.expectedDailyTorches).toLocaleString()}개
              </div>
            </div>
          </div>
        </div>

        {/* 5. Polished Gems (세공품) */}
        {gemMode === 'include' && simulationResult.refinedGeodeCount > 0 && (
          <div className="bg-muted p-3 rounded-xl border border-violet-300/40 dark:border-violet-700/40 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Image src={ORE_COLORS[targetOre].luxuryImg} alt="세공품" width={28} height={28} unoptimized className="object-contain [image-rendering:pixelated] shrink-0" />
              <div className="text-left flex flex-col gap-0.5">
                <div className="text-[10px] text-muted-foreground">세공품</div>
                <div className="font-bold text-violet-600 dark:text-violet-400 font-mono text-sm leading-tight">
                  {simulationResult.refinedGeodeCount.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
                </div>
                {simulationResult.rawGeodeCount > 0 && (
                  <div className="text-[9px] text-muted-foreground whitespace-nowrap">
                    미세공 {simulationResult.rawGeodeCount.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 6. Nav Points */}
        {(simulationResult.navDropRate > 0 || simulationResult.mineCartRate > 0) && (
          <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Image src="/img/miner/mining_relic/mining_relic3.png" alt="nav relic" width={28} height={28} unoptimized className="object-contain [image-rendering:pixelated] shrink-0" />
              <div className="text-left flex flex-col gap-0.5">
                <div className="text-[10px] text-muted-foreground">항해 수하물 포인트</div>
                <div className="font-bold text-foreground font-mono text-sm leading-tight">
                  {Math.floor(simulationResult.expectedDailyNavPoints + simulationResult.mineCartNavPoints).toLocaleString()} pt
                </div>
                {simulationResult.navDropRate > 0 && (
                  <div className="text-[9px] text-muted-foreground whitespace-nowrap">
                    (드롭 확률 {(simulationResult.navDropRate * 100).toFixed(0)}%)
                  </div>
                )}
                {simulationResult.mineCartNavPoints > 0 && (
                  <div className="text-[9px] text-orange-600 dark:text-orange-400 whitespace-nowrap">
                    (광산 수레 +{Math.floor(simulationResult.mineCartNavPoints).toLocaleString()} pt)
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 7. Skill Pulse (Kobi) */}
        {simulationResult.kobiSpawnRate > 0 && (
          <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Image src="/img/miner/mining_relic/skill_pulse.png" alt="skill pulse" width={28} height={28} unoptimized className="object-contain [image-rendering:pixelated] shrink-0" />
              <div className="text-left flex flex-col gap-0.5">
                <div className="text-[10px] text-muted-foreground">스킬 펄스</div>
                <div className="font-bold text-foreground font-mono text-sm leading-tight">
                  {simulationResult.expectedDailySkillPulses.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
                </div>
                <div className="text-[9px] text-muted-foreground whitespace-nowrap">
                  (코비 소환 확률 {(simulationResult.kobiSpawnRate * 100).toFixed(1)}%)
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}

// 7. Recommended Specialists
interface RecommendedSpecialistsProps {
  simulationResult: any;
  excludeStoneValue: boolean;
  setExcludeStoneValue: (v: boolean) => void;
  excludeSpValue: boolean;
  setExcludeSpValue: (v: boolean) => void;
  abilityStonePrice: number;
  skillPointPrice: number;
}

function formatGold(g: number) {
  if (g >= 10000) return `${Math.floor(g / 10000).toLocaleString()}만`;
  if (g >= 1000) return `${Math.floor(g / 1000).toLocaleString()}천`;
  return g.toLocaleString();
}

function RecommendedSpecialists({
  simulationResult,
  excludeStoneValue, setExcludeStoneValue,
  excludeSpValue, setExcludeSpValue,
  abilityStonePrice, skillPointPrice,
}: RecommendedSpecialistsProps) {
  return (
    <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
      <div className="flex justify-between items-center mb-4 gap-3 flex-wrap">
        <div className="flex items-baseline gap-2 flex-wrap">
          <h3 className="text-base font-semibold text-foreground">추천 전문가 & 각인</h3>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={() => setExcludeStoneValue(!excludeStoneValue)}
            title={`어빌리티 스톤 1개 = ${abilityStonePrice.toLocaleString()}G`}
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
            title={`스킬포인트 1개 = ${skillPointPrice.toLocaleString()}G`}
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

      {simulationResult.futureCandidates.length > 0 ? (
        <div className="space-y-3">
          {simulationResult.futureCandidates.slice(0, 5).map((item: any, index: number) => {
            const isFirst = index === 0;
            const displayName = item.name.replace(/\s\d+(레벨|강)$/, '');
            const levelMatch = item.name.match(/(\d+)(레벨|강)$/);
            const levelText = levelMatch
              ? (levelMatch[2] === '강' ? `${levelMatch[1]}강` : `Lv.${levelMatch[1]}`)
              : '';
            const skillImg = getSkillImg(item.name);

            return (
              <div
                key={index}
                className={cn(
                  "flex flex-col md:flex-row md:items-center justify-between p-4 rounded-2xl border transition-all duration-300 gap-4",
                  isFirst
                    ? "bg-amber-500/[0.03] dark:bg-amber-500/[0.015] border-amber-500/30 hover:border-amber-500/50 shadow-sm hover:shadow shadow-amber-500/5 hover:-translate-y-0.5"
                    : "bg-muted/30 dark:bg-muted/10 border-border hover:bg-muted/50 hover:-translate-y-0.5"
                )}
              >
                {/* Left: Rank + Icon + Name / Level */}
                <div className="flex items-center">
                  <span className={cn(
                    "flex items-center justify-center w-6 h-6 rounded-lg text-xs font-bold shrink-0",
                    isFirst ? "bg-amber-500 text-white" : "bg-secondary text-muted-foreground border border-border/50"
                  )}>
                    {index + 1}
                  </span>
                  <div className="p-1.5 flex items-center justify-center w-9 h-9">
                    {skillImg ? (
                      <Image src={skillImg} alt={displayName} width={22} height={22} unoptimized className="object-contain [image-rendering:pixelated]" />
                    ) : (
                      <PickaxeIcon className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-sm text-foreground">{displayName}</span>
                      {levelText && (
                        <span className={cn(
                          "text-[10px] font-extrabold px-1.5 py-0.5 rounded-md",
                          isFirst ? "bg-amber-500/10 text-amber-600 dark:text-amber-400" : "bg-primary/10 text-primary"
                        )}>
                          {levelText}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Numbers & Costs */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0 border-border/50">
                  <div className="flex flex-col md:items-end gap-0.5">
                    <span className="text-[10px] text-muted-foreground">투자 비용</span>
                    <div className="flex items-center gap-2 text-[11px] font-mono text-foreground font-bold">
                      <span className="flex items-center gap-0.5">
                        {formatGold(item.goldCost)}
                        <CoinIcon size={11} className="shrink-0" />
                      </span>
                      {item.stoneCost > 0 && (
                        <span className="flex items-center gap-0.5">
                          {item.stoneCost.toLocaleString()}
                          <img src="/img/shared/ability_stone.png" alt="" className="w-3 h-3 object-contain [image-rendering:pixelated]" />
                        </span>
                      )}
                      {item.skillPointCost > 0 && (
                        <span className="flex items-center gap-0.5">
                          {item.skillPointCost.toLocaleString()}
                          <img src="/img/shared/skill_arc.png" alt="" className="w-3 h-3 object-contain [image-rendering:pixelated]" />
                        </span>
                      )}
                      {item.contractCount != null && item.contractCount > 0 && (
                        <span className="flex items-center gap-0.5 text-purple-600 dark:text-purple-400">
                          계약서 {item.contractCount}개
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col md:items-end gap-0.5 min-w-[100px]">
                    <span className="text-[10px] text-muted-foreground font-medium">일일 추가 수익</span>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono flex items-center gap-0.5">
                      +{Math.round(item.profitIncr).toLocaleString()}
                      <CoinIcon size={12} className="inline-block" />
                    </span>
                  </div>
                  <div className="flex flex-col md:items-end gap-0.5">
                    <span className="text-[10px] text-muted-foreground font-medium">본전 회수</span>
                    <span className="text-xs font-bold text-foreground font-mono">
                      {Math.ceil(item.daysToRecover)}일
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-8 text-center text-sm text-muted-foreground bg-muted rounded-xl border border-border">
          모든 핵심 내실과 종결 장비를 달성했습니다.
        </div>
      )}
    </section>
  );
}

// ============================================================================
// MAIN COMPONENT EXPORTS
// ============================================================================

const GENERATOR_TIERS = ['하급', '중급', '상급'] as const;

export function MiningGuideClient() {
  const {
    targetOre, isTorchSelfMade,
    torchStackPrice,
    sparkle, dazzle, lucky,
    fiery, preciousPrice, gemGod, pickaxeStage,
    stamina,
    ingotPrice, navPointPrice, skillPointPrice,
    gamePrices,
    generatorTier, setGeneratorTier,
    engraving, updateConfig, updateExpertConfig, updateEngraving,
    excludeStoneValue, setExcludeStoneValue,
    excludeSpValue, setExcludeSpValue,
    isEnvExpanded, setIsEnvExpanded,
    isStatExpanded, setIsStatExpanded,
    simulationResult,
  } = useMiningSimulator();

  const [isEngravingExpanded, setIsEngravingExpanded] = useState(true);
  const [gemMode, setGemMode] = useState<'include' | 'exclude'>('include');

  const inactiveEngravings = (() => {
    const items: { label: string; minEnhance: number }[] = [];
    if (engraving.mineralLuck > 0 && !simulationResult.engravingActive.mineralLuck)
      items.push({ label: '광물 행운', minEnhance: MINER_ENGRAVING.MINERAL_LUCK[engraving.mineralLuck - 1].minEnhance });
    if (engraving.relicSearch > 0 && !simulationResult.engravingActive.relicSearch)
      items.push({ label: '유물 탐색', minEnhance: MINER_ENGRAVING.RELIC_SEARCH[engraving.relicSearch - 1].minEnhance });
    if (engraving.kobiSearch > 0 && !simulationResult.engravingActive.kobiSearch)
      items.push({ label: '코비 탐색', minEnhance: MINER_ENGRAVING.KOBI_SEARCH[engraving.kobiSearch - 1].minEnhance });
    if (engraving.gemKobi > 0 && !simulationResult.engravingActive.gemKobi)
      items.push({ label: '보석 코비', minEnhance: MINER_ENGRAVING.GEM_KOBI[engraving.gemKobi - 1].minEnhance });
    if (engraving.mineCart > 0 && !simulationResult.engravingActive.mineCart)
      items.push({ label: '광산 수레', minEnhance: MINER_ENGRAVING.MINE_CART[engraving.mineCart - 1].minEnhance });
    if (engraving.minerRoulette > 0 && !simulationResult.engravingActive.minerRoulette)
      items.push({ label: '광부 룰렛', minEnhance: MINER_ENGRAVING.MINER_ROULETTE[engraving.minerRoulette - 1].minEnhance });
    return items;
  })();

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">

        <MiningGuideHeader />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left Column: Config Panel */}
          <div className="lg:col-span-5 space-y-4">
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <h2 className="text-lg font-bold text-foreground mb-5">개인 설정</h2>

              <div className="space-y-4">
                {/* 1. Basic Settings Accordion */}
                <Accordion
                  title="기본 세팅"
                  isExpanded={isEnvExpanded}
                  onToggle={() => setIsEnvExpanded(!isEnvExpanded)}
                  contentClassName="py-4 px-6 space-y-5 border-t border-border"
                >
                  <TargetOreSelector
                    targetOre={targetOre}
                    updateConfig={updateConfig}
                  />

                  <TorchConfig
                    targetOre={targetOre}
                    isTorchSelfMade={isTorchSelfMade}
                    torchStackPrice={torchStackPrice}
                    updateConfig={updateConfig}
                  />

                  <MarketPriceConfig
                    ingotPrice={ingotPrice}
                    navPointPrice={navPointPrice}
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
                </Accordion>

                {/* 3. Stats & Equipment Accordion */}
                <Accordion
                  title={<><Sparkles className="h-4 w-4 text-muted-foreground" />내 스탯 & 장비 세팅</>}
                  isExpanded={isStatExpanded}
                  onToggle={() => setIsStatExpanded(!isStatExpanded)}
                  headerClassName="bg-muted/50"
                  contentClassName="py-4 px-6 space-y-5"
                >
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
                  <div className="mt-3 space-y-4 p-3 rounded-lg bg-muted border border-border">
                    <SliderInput label="반짝임의 시작" value={sparkle} setter={(v) => updateExpertConfig('sparkle', v)} max={3}
                      icon={<Image src={SKILL_IMGS['반짝임의 시작']} alt="sparkle" width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput label="반짝반짝 눈이부셔" value={dazzle} setter={(v) => updateExpertConfig('dazzle', v)} max={6}
                      icon={<Image src={SKILL_IMGS['반짝반짝 눈이부셔']} alt="dazzle" width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput label="럭키히트" value={lucky} setter={(v) => updateExpertConfig('luckyHit', v)} max={10}
                      icon={<Image src={SKILL_IMGS['럭키히트']} alt="lucky" width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput label="불붙은 곡괭이" value={fiery} setter={(v) => updateExpertConfig('fiery', v)} max={10}
                      icon={<Image src={SKILL_IMGS['불붙은 곡괭이']} alt="fiery" width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput label="귀하신 몸값" value={preciousPrice} setter={(v) => updateExpertConfig('preciousPrice', v)} max={6}
                      icon={<Image src={SKILL_IMGS['귀하신 몸값']} alt="귀하신 몸값" width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput label="세공의 신" value={gemGod} setter={(v) => updateExpertConfig('gemGod', v)} max={4}
                      icon={<Image src={SKILL_IMGS['세공의 신']} alt="세공의 신" width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />}
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground/70 mt-2">
                    스펙은 전문가 세팅 페이지에 저장된 값을 사용합니다.
                  </p>

                  <div className="space-y-4 pt-1">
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
                        type="range" min="3000" max="8000" step="100" value={stamina}
                        onChange={(e) => updateConfig('stamina', Number(e.target.value))}
                        className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-blue-600 bg-muted"
                      />
                      <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
                        <span>기본 3,000</span>
                        <span>Max 8,000</span>
                      </div>
                    </div>
                  </div>
                </Accordion>

                {/* 2. Engraving Accordion */}
                <Accordion
                  title={<><Gem className="h-4 w-4 text-muted-foreground" />각인</>}
                  isExpanded={isEngravingExpanded}
                  onToggle={() => setIsEngravingExpanded(!isEngravingExpanded)}
                  headerClassName="bg-muted/50"
                  contentClassName="py-4 px-6 space-y-5"
                >
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-muted-foreground">현재 각인 레벨</label>
                    <Link href="/miner/inscription" className="flex items-center gap-1 text-[10px] text-primary hover:underline font-medium">
                      <ExternalLink className="w-2.5 h-2.5" />
                      각인 페이지
                    </Link>
                  </div>
                  <div className="space-y-4 p-3 rounded-lg bg-muted border border-border">
                    <SliderInput
                      label="광물 행운"
                      value={engraving.mineralLuck}
                      setter={(v) => updateEngraving('MINERAL_LUCK', v)}
                      max={4}
                      icon={<Image src="/img/shared/enchant_icon/engraving/lucky_miner.png" alt="광물 행운" width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput
                      label="광산 수레"
                      value={engraving.mineCart}
                      setter={(v) => updateEngraving('MINE_CART', v)}
                      max={5}
                      icon={<Image src="/img/shared/enchant_icon/engraving/tunnel.png" alt="광산 수레" width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput
                      label="광부 룰렛"
                      value={engraving.minerRoulette}
                      setter={(v) => updateEngraving('MINER_ROULETTE', v)}
                      max={5}
                      icon={<Image src="/img/shared/enchant_icon/engraving/surprise.png" alt="광부 룰렛" width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput
                      label="보석 코비"
                      value={engraving.gemKobi}
                      setter={(v) => updateEngraving('GEM_KOBI', v)}
                      max={5}
                      icon={<Image src="/img/shared/enchant_icon/engraving/flare.png" alt="보석 코비" width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput
                      label="코비 탐색"
                      value={engraving.kobiSearch}
                      setter={(v) => updateEngraving('KOBI_SEARCH', v)}
                      max={3}
                      icon={<Image src="/img/shared/enchant_icon/engraving/scavenger.png" alt="코비 탐색" width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput
                      label="유물 탐색"
                      value={engraving.relicSearch}
                      setter={(v) => updateEngraving('RELIC_SEARCH', v)}
                      max={3}
                      icon={<Image src="/img/shared/enchant_icon/engraving/treasure_hunter.png" alt="유물 탐색" width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />}
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground/70">
                    모든 각인 효과가 수익에 반영됩니다.
                  </p>
                </Accordion>

                {inactiveEngravings.length > 0 && (
                  <div className="bg-cyan-500/10 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 rounded-xl p-3 text-xs font-medium space-y-0.5">
                    {inactiveEngravings.map(({ label, minEnhance }) => (
                      <div key={label}>{label}: 곡괭이 {minEnhance}강 이상 필요 (현재 미적용)</div>
                    ))}
                  </div>
                )}

              </div>
            </section>


          </div>

          {/* Right Column: Output Banner & Details */}
          <div className="lg:col-span-7 space-y-4">

            {/* 1. Daily expected profit banner */}
            <DailyProfitBanner
              targetOre={targetOre}
              isTorchSelfMade={isTorchSelfMade}
              simulationResult={simulationResult}
              gemMode={gemMode}
              setGemMode={setGemMode}
            />

            {/* 2. Expected Items Card */}
            <ExpectedItemsCard
              targetOre={targetOre}
              isTorchSelfMade={isTorchSelfMade}
              simulationResult={simulationResult}
              gemMode={gemMode}
            />

            {/* 3. Recommended Upgrades Card */}
            <RecommendedSpecialists
              simulationResult={simulationResult}
              excludeStoneValue={excludeStoneValue}
              setExcludeStoneValue={setExcludeStoneValue}
              excludeSpValue={excludeSpValue}
              setExcludeSpValue={setExcludeSpValue}
              abilityStonePrice={gamePrices.abilityStonePrice}
              skillPointPrice={skillPointPrice}
            />

          </div>

        </div>
      </div>
    </div>
  );
}

export function MiningGuideHeader() {
  return (
    <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="flex -space-x-2">
          <Image
            src="/img/miner/island/corum_ingot.png"
            alt="corum"
            width={36}
            height={36}
            unoptimized
            className="object-contain [image-rendering:pixelated]"
          />
          <Image
            src="/img/miner/island/leaftone_ingot.png"
            alt="leaftone"
            width={36}
            height={36}
            unoptimized
            className="object-contain [image-rendering:pixelated]"
          />
          <Image
            src="/img/miner/island/serent_ingot.png"
            alt="serent"
            width={36}
            height={36}
            unoptimized
            className="object-contain [image-rendering:pixelated]"
          />
        </div>
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Mining Guide</span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
            세곡 11강 가장 빠르게 도달하는 방법
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">현재 자산과 스태미너를 바탕으로 계산한 최적의 강화 경로</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Link
          href="/settings"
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
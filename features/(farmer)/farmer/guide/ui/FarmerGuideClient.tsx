"use client";


import { cdn } from '@/lib/utils/cdn'
import Link from 'next/link';
import { useState } from 'react';
import { SlidersHorizontal, ExternalLink } from 'lucide-react';
import { ConfigTabBar } from '@/shared/components/config-tab-bar';
import { Label } from '@/shared/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { SliderInput } from '@/shared/components/slider-input';
import { CoinIcon } from '@/shared/components/coin-icon';
import { useFarmerGuide } from '../hooks/useFarmerGuide';
import { ALL_DATA } from '@/lib/data/sageInfo';
import { FARMER_ENGRAVING, FARMER_INSCRIPTION_META } from '@/lib/data/inscription';

const HOE_DATA = ALL_DATA.hoe;

const CONFIG_TABS = [
  { key: 'basic', label: '기본 세팅' },
  { key: 'stat', label: '스탯 세팅' },
  { key: 'engraving', label: '각인' },
];

export function FarmerGuideClient() {
  const {
    hoeStage, stamina, seedPrice,
    natureGift, baseDrop,
    seedLuck, beanLuck, cropBox, farmerRoulette, goldDustSearch,
    updateConfig, updateExpertConfig, updateEngraving,
    simulationResult,
  } = useFarmerGuide();

  const [activeConfigTab, setActiveConfigTab] = useState('basic');

  const inactiveEngravings: { label: string; minEnhance: number }[] = [];
  if (seedLuck > 0 && !simulationResult.inscriptionActive.seedLuck)
    inactiveEngravings.push({ label: '씨앗 행운', minEnhance: FARMER_ENGRAVING.SEED_LUCK[seedLuck - 1].minEnhance });
  if (beanLuck > 0 && !simulationResult.inscriptionActive.beanLuck)
    inactiveEngravings.push({ label: '원두 행운', minEnhance: FARMER_ENGRAVING.BEAN_LUCK[beanLuck - 1].minEnhance });
  if (cropBox > 0 && !simulationResult.inscriptionActive.cropBox)
    inactiveEngravings.push({ label: '작물 상자', minEnhance: FARMER_ENGRAVING.CROP_BOX[cropBox - 1].minEnhance });
  if (farmerRoulette > 0 && !simulationResult.inscriptionActive.farmerRoulette)
    inactiveEngravings.push({ label: '농부 룰렛', minEnhance: FARMER_ENGRAVING.FARMER_ROULETTE[farmerRoulette - 1].minEnhance });
  if (goldDustSearch > 0 && !simulationResult.inscriptionActive.goldDustSearch)
    inactiveEngravings.push({ label: '금 가루 탐색', minEnhance: FARMER_ENGRAVING.GOLD_DUST_SEARCH[goldDustSearch - 1].minEnhance });

  return (
    <div className="text-foreground font-sans">
      <div className="max-w-7xl mx-auto space-y-6">

        <FarmerGuideHeader />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* ── Left: Config (sticky) ── */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20 lg:self-start">
            <section className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden">

              <ConfigTabBar tabs={CONFIG_TABS} activeTab={activeConfigTab} onTabChange={setActiveConfigTab} />

              {/* Tab: 기본 세팅 */}
              {activeConfigTab === 'basic' && (
                <div className="p-6 space-y-5">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">세이지 괭이 강화 단계</Label>
                    <Select
                      value={String(hoeStage)}
                      onValueChange={v => updateConfig('hoeStage', Number(v))}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">장착 안함</SelectItem>
                        {HOE_DATA.map(h => (
                          <SelectItem key={h.lv} value={String(h.lv)}>
                            {h.lv}강 (씨앗 {h.drop}개{h.mole > 0 ? ` · 두더지 ${h.mole}%` : ''}{h.gold > 0 ? ` · 금 가루 ${h.gold}%` : ''})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2 pt-4 border-t border-border">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs text-muted-foreground">오늘 소모할 총 스태미너</Label>
                      <span className="text-xs font-bold font-mono bg-muted text-foreground px-2 py-0.5 rounded-md">
                        {stamina.toLocaleString()}
                      </span>
                    </div>
                    <input
                      type="range" min="3000" max="8000" step="100" value={stamina}
                      onChange={e => updateConfig('stamina', Number(e.target.value))}
                      className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-green-600 bg-muted"
                    />
                    <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
                      <span>기본 3,000</span>
                      <span>Max 8,000</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border space-y-3">
                    <label className="block text-sm font-bold text-foreground">시세</label>
                    <div>
                      <label className="block text-[10px] text-muted-foreground mb-1">씨앗 64개 가격</label>
                      <input type="number" value={seedPrice}
                        onChange={e => updateConfig('seedPrice', Number(e.target.value))}
                        className="w-full p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: 스탯 세팅 */}
              {activeConfigTab === 'stat' && (
                <div className="p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-muted-foreground">현재 전문가 레벨</label>
                    <Link href="/farmer/setting" prefetch={false} className="flex items-center gap-1 text-[10px] text-primary hover:underline font-medium">
                      <ExternalLink className="w-2.5 h-2.5" />전문가 세팅에서 변경
                    </Link>
                  </div>
                  <div className="space-y-4 p-3 rounded-lg bg-muted border border-border">
                    <SliderInput
                      label="자연이 주는 선물"
                      value={natureGift}
                      setter={v => updateExpertConfig('natureGift', v)}
                      max={10}
                      icon={<img src={cdn("/img/farmer/expert/skill_cultivation_5.png")} alt="" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput
                      label="불붙은 괭이"
                      value={baseDrop}
                      setter={v => updateExpertConfig('baseDrop', v)}
                      max={10}
                      icon={<img src={cdn("/img/farmer/expert/skill_cultivation_13.png")} alt="" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground/70">
                    스펙은 전문가 세팅 페이지에 저장된 값을 사용합니다.
                  </p>
                </div>
              )}

              {/* Tab: 각인 */}
              {activeConfigTab === 'engraving' && (
                <div className="p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-muted-foreground">현재 각인 레벨</label>
                    <Link href="/farmer/inscription" prefetch={false} className="flex items-center gap-1 text-[10px] text-primary hover:underline font-medium">
                      <ExternalLink className="w-2.5 h-2.5" />
                      각인 페이지
                    </Link>
                  </div>
                  <div className="space-y-4 p-3 rounded-lg bg-muted border border-border">
                    <SliderInput
                      label="씨앗 행운"
                      value={seedLuck}
                      setter={v => updateEngraving('SEED_LUCK', v)}
                      max={4}
                      icon={<img src={FARMER_INSCRIPTION_META.SEED_LUCK.image} alt="씨앗 행운" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput
                      label="원두 행운"
                      value={beanLuck}
                      setter={v => updateEngraving('BEAN_LUCK', v)}
                      max={4}
                      icon={<img src={FARMER_INSCRIPTION_META.BEAN_LUCK.image} alt="원두 행운" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput
                      label="작물 상자"
                      value={cropBox}
                      setter={v => updateEngraving('CROP_BOX', v)}
                      max={5}
                      icon={<img src={FARMER_INSCRIPTION_META.CROP_BOX.image} alt="작물 상자" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput
                      label="농부 룰렛"
                      value={farmerRoulette}
                      setter={v => updateEngraving('FARMER_ROULETTE', v)}
                      max={5}
                      icon={<img src={FARMER_INSCRIPTION_META.FARMER_ROULETTE.image} alt="농부 룰렛" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput
                      label="금 가루 탐색"
                      value={goldDustSearch}
                      setter={v => updateEngraving('GOLD_DUST_SEARCH', v)}
                      max={4}
                      icon={<img src={FARMER_INSCRIPTION_META.GOLD_DUST_SEARCH.image} alt="금 가루 탐색" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground/70">
                    씨앗 행운 · 원두 행운 · 작물 상자 · 농부 룰렛 효과는 모두 수익에 반영됩니다. 금 가루 탐색은 금 가루 획득량에 반영됩니다.
                  </p>
                  {inactiveEngravings.length > 0 && (
                    <div className="bg-cyan-500/10 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 rounded-xl p-3 text-xs font-medium space-y-0.5">
                      {inactiveEngravings.map(({ label, minEnhance }) => (
                        <div key={label}>{label}: 괭이 {minEnhance}강 이상 필요 (현재 미적용)</div>
                      ))}
                    </div>
                  )}
                </div>
              )}

            </section>
          </div>

          {/* ── Right: Results ── */}
          <div className="lg:col-span-7 space-y-4">

            {/* 수익 배너 */}
            <section className="relative overflow-hidden p-6 rounded-2xl shadow-sm border text-white" style={{ backgroundColor: '#22c55e', borderColor: '#22c55e' }}>
              <div className="absolute inset-0 bg-black/40" />
              <div className="relative">
                <h3 className="text-white/70 text-sm font-medium mb-1">하루 예상 총수익</h3>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="inline-flex font-medium font-mono items-baseline gap-2 text-4xl md:text-5xl tracking-tight">
                    {simulationResult.totalDailyRevenue.toLocaleString('ko-KR')}
                    <CoinIcon size={12} className="inline-block mb-0.5" />
                  </span>
                </div>
                <div className="mt-4 pt-4 border-t border-white/20 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-[10px] text-white/60 mb-1">자연이 주는 선물</div>
                    <div className="font-mono text-sm">
                      {(simulationResult.natureGiftEffect * 100).toFixed(0)}%
                      {simulationResult.natureGiftAmt > 0 && (
                        <span className="text-[10px] text-white/60"> · {simulationResult.natureGiftAmt}개</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-white/60 mb-1">불붙은 괭이</div>
                    <div className="font-mono text-sm">
                      {(simulationResult.baseDropEffect * 100).toFixed(0)}%
                      {simulationResult.baseDropAmt > 0 && (
                        <span className="text-[10px] text-white/60"> · {simulationResult.baseDropAmt}개</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-white/60 mb-1">씨앗 행운</div>
                    <div className="font-mono text-sm">
                      {(simulationResult.seedLuckEffect * 100).toFixed(0)}%
                      {simulationResult.seedLuckEffect > 0 && (
                        <span className="text-[10px] text-white/60"> · 2개</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-white/60 mb-1">원두 추가 드롭</div>
                    <div className="font-mono text-sm">
                      {(simulationResult.beanLuckEffect * 100).toFixed(0)}%
                      {simulationResult.beanLuckEffect > 0 && (
                        <span className="text-[10px] text-white/60"> · 2개</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-white/60 mb-1">작물 상자</div>
                    <div className="font-mono text-sm">{(simulationResult.cropBoxEffect * 100).toFixed(0)}%</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-white/60 mb-1">농부 룰렛</div>
                    <div className="font-mono text-sm">{(simulationResult.farmerRouletteEffect * 100).toFixed(0)}%</div>
                  </div>
                </div>
                <p className="text-[10px] text-white/50 mt-2">
                  * 두더지 처치 시 원두 1개 기본 드롭 가정. 작물 상자 씨앗 평균 25.5개 적용.
                </p>
              </div>
            </section>

            {/* 예상 획득 아이템 */}
            <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-foreground">예상 획득 아이템</h3>
                <div className="text-right text-xs text-muted-foreground">
                  총 수확 횟수: <span className="font-bold text-foreground">{simulationResult.totalHarvests.toLocaleString()}회</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">

                {/* 씨앗 */}
                <div className="bg-green-500/10 p-3 rounded-xl border border-green-500/30 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img src={cdn("/img/farmer/island/tomato_seed.png")} alt="씨앗" width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                    <div className="text-left flex flex-col gap-0.5">
                      <div className="text-[10px] text-green-700 dark:text-green-300">씨앗</div>
                      <div className="font-bold text-green-700 dark:text-green-300 font-mono text-sm leading-tight">
                        {Math.floor(simulationResult.totalSeeds / 64)}셋/{Math.floor(simulationResult.totalSeeds % 64)}개
                        <span className="text-[9px] font-normal opacity-70"> ({simulationResult.totalSeeds})</span>
                      </div>
                      <div className="text-[9px] text-green-600/70 dark:text-green-400/70 space-y-0.5">
                        {simulationResult.bonusSeeds > 0 && <div>풍년 +{Math.floor(simulationResult.bonusSeeds).toLocaleString()}개</div>}
                        {simulationResult.natureGiftSeeds > 0 && <div>선물 +{simulationResult.natureGiftSeeds.toFixed(1)}개</div>}
                        {simulationResult.seedLuckSeeds > 0 && <div>씨앗행운 +{simulationResult.seedLuckSeeds.toFixed(1)}개</div>}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 원두 */}
                <div className="bg-amber-500/10 p-3 rounded-xl border border-amber-500/30 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img src={cdn("/img/farmer/island/coffee_beans.png")} alt="원두" width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                    <div className="text-left flex flex-col gap-0.5">
                      <div className="text-[10px] text-amber-700 dark:text-amber-300">원두</div>
                      <div className="font-bold text-amber-700 dark:text-amber-300 font-mono text-sm leading-tight">
                        {simulationResult.totalBeans.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
                      </div>
                      {simulationResult.beanLuckBeans > 0 && (
                        <div className="text-[9px] text-amber-600/70 dark:text-amber-400/70">(원두행운 +{simulationResult.beanLuckBeans.toFixed(1)})</div>
                      )}
                    </div>
                  </div>
                  <div className="text-[9px] text-amber-700 dark:text-amber-300">수익 미반영</div>
                </div>

                {/* 금 가루 */}
                {simulationResult.dailyGoldDust > 0 && (
                  <div className="bg-yellow-500/10 p-3 rounded-xl border border-yellow-500/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img src={cdn("/img/farmer/cook_item/golden_dust.png")} alt="금 가루" width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                      <div className="text-left flex flex-col gap-0.5">
                        <div className="text-[10px] text-yellow-700 dark:text-yellow-300">금 가루</div>
                        <div className="font-bold text-yellow-700 dark:text-yellow-300 font-mono text-sm leading-tight">
                          {simulationResult.dailyGoldDust.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
                        </div>
                        <div className="text-[9px] text-yellow-600/70 dark:text-yellow-400/70">
                          확률 {(simulationResult.goldDustRate * 100).toFixed(0)}%
                        </div>
                      </div>
                    </div>
                    <div className="text-[9px] text-yellow-700 dark:text-yellow-300">수익 미반영</div>
                  </div>
                )}

                {/* 베이스 */}
                {simulationResult.baseDailyBases > 0 && (
                  <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img src={cdn("/img/farmer/island/tomato_base.png")} alt="베이스" width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                      <div className="text-left flex flex-col gap-0.5">
                        <div className="text-[10px] text-muted-foreground">베이스</div>
                        <div className="font-bold text-foreground font-mono text-sm leading-tight">
                          {simulationResult.baseDailyBases.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
                        </div>
                      </div>
                    </div>
                    <div className="text-[9px] text-muted-foreground">수익 미반영</div>
                  </div>
                )}

                {/* 작물 상자 */}
                {simulationResult.dailyCropBoxes > 0 && (
                  <div className="bg-lime-500/10 p-3 rounded-xl border border-lime-500/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img src={FARMER_INSCRIPTION_META.CROP_BOX.image} alt="작물 상자" width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                      <div className="text-left flex flex-col gap-0.5">
                        <div className="text-[10px] text-lime-700 dark:text-lime-300">작물 상자</div>
                        <div className="font-bold text-lime-700 dark:text-lime-300 font-mono text-sm leading-tight">
                          {simulationResult.dailyCropBoxes.toLocaleString(undefined, { maximumFractionDigits: 1 })}회
                        </div>
                        <div className="text-[9px] text-lime-600/70 dark:text-lime-400/70">
                          씨앗 {simulationResult.cropBoxSeeds.toFixed(1)}개
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-lime-700 dark:text-lime-300 font-mono text-sm">
                        +{Math.floor(simulationResult.cropBoxRevenue).toLocaleString()}
                      </div>
                    </div>
                  </div>
                )}

                {/* 농부 룰렛 */}
                {simulationResult.dailyRoulettes > 0 && (
                  <div className="bg-violet-500/10 p-3 rounded-xl border border-violet-500/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img src={FARMER_INSCRIPTION_META.FARMER_ROULETTE.image} alt="농부 룰렛" width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                      <div className="text-left flex flex-col gap-0.5">
                        <div className="text-[10px] text-violet-700 dark:text-violet-300">농부 룰렛</div>
                        <div className="font-bold text-violet-700 dark:text-violet-300 font-mono text-sm leading-tight">
                          {simulationResult.dailyRoulettes.toLocaleString(undefined, { maximumFractionDigits: 1 })}회
                        </div>
                        <div className="text-[9px] text-violet-600/70 dark:text-violet-400/70">
                          씨앗 {simulationResult.rouletteSeeds.toFixed(1)}개
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-violet-700 dark:text-violet-300 font-mono text-sm">
                        +{Math.floor(simulationResult.rouletteRevenue).toLocaleString()}
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}

function FarmerGuideHeader() {
  return (
    <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="flex -space-x-2">
          <img src={cdn("/img/farmer/expert/skill_cultivation_6.png")} alt="" width={36} height={36} className="object-contain [image-rendering:pixelated]" />
          <img src={cdn("/img/farmer/expert/skill_cultivation_5.png")} alt="" width={36} height={36} className="object-contain [image-rendering:pixelated]" />
          <img src={cdn("/img/farmer/expert/skill_cultivation_13.png")} alt="" width={36} height={36} className="object-contain [image-rendering:pixelated]" />
        </div>
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Farmer Guide</span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
            일일 수익 계산
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">현재 스펙으로 수확 가능한 씨앗과 예상 수익을 계산합니다</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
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

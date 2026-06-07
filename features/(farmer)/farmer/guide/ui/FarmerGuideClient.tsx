"use client";

import Image from 'next/image';
import Link from 'next/link';
import { Sparkles, SlidersHorizontal, ExternalLink, Gem } from 'lucide-react';
import { Accordion } from '@/shared/components/accordion';
import { Label } from '@/shared/ui/label';
import { SliderInput } from '@/shared/components/slider-input';
import { CoinIcon } from '@/shared/components/coin-icon';
import { useFarmerGuide } from '../hooks/useFarmerGuide';
import { ALL_DATA } from '@/lib/data/sageInfo';
import { FARMER_ENGRAVING } from '@/lib/data/inscription';

const HOE_DATA = ALL_DATA.hoe;

export function FarmerGuideClient() {
  const {
    hoeStage, stamina, cropPrice, seedPrice, beanPrice,
    harvestBonus, natureGift, baseDrop,
    seedLuck, beanLuck, cropBox, farmerRoulette, meteorFall,
    updateConfig, updateExpertConfig,
    isBasicExpanded, setIsBasicExpanded,
    isStatExpanded,  setIsStatExpanded,
    simulationResult,
  } = useFarmerGuide();

  const inactiveEngravings: { label: string; minEnhance: number }[] = [];
  if (seedLuck > 0 && !simulationResult.inscriptionActive.seedLuck)
    inactiveEngravings.push({ label: '씨앗 행운', minEnhance: FARMER_ENGRAVING.SEED_LUCK[seedLuck - 1].minEnhance });
  if (beanLuck > 0 && !simulationResult.inscriptionActive.beanLuck)
    inactiveEngravings.push({ label: '원두 행운', minEnhance: FARMER_ENGRAVING.BEAN_LUCK[beanLuck - 1].minEnhance });
  if (cropBox > 0 && !simulationResult.inscriptionActive.cropBox)
    inactiveEngravings.push({ label: '작물 상자', minEnhance: FARMER_ENGRAVING.CROP_BOX[cropBox - 1].minEnhance });
  if (farmerRoulette > 0 && !simulationResult.inscriptionActive.farmerRoulette)
    inactiveEngravings.push({ label: '농부 룰렛', minEnhance: FARMER_ENGRAVING.FARMER_ROULETTE[farmerRoulette - 1].minEnhance });
  if (meteorFall > 0 && !simulationResult.inscriptionActive.meteorFall)
    inactiveEngravings.push({ label: '유성 낙하', minEnhance: FARMER_ENGRAVING.METEOR_FALL[meteorFall - 1].minEnhance });

  const hasActiveInscriptions = seedLuck > 0 || beanLuck > 0 || cropBox > 0 || farmerRoulette > 0 || meteorFall > 0;

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">

        <FarmerGuideHeader />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* ── Left: Config ── */}
          <div className="lg:col-span-5 space-y-4">
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <h2 className="text-lg font-bold text-foreground mb-5">개인 설정</h2>

              <div className="space-y-4">

                {/* 기본 세팅 */}
                <Accordion
                  title="기본 세팅"
                  isExpanded={isBasicExpanded}
                  onToggle={() => setIsBasicExpanded(!isBasicExpanded)}
                  contentClassName="py-4 px-6 space-y-5 border-t border-border"
                >
                  {/* 낫 단계 */}
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">세이지 낫 강화 단계</Label>
                    <select
                      value={hoeStage}
                      onChange={e => updateConfig('hoeStage', Number(e.target.value))}
                      className="w-full h-9 px-3 rounded-md text-sm bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option value={0}>장착 안함</option>
                      {HOE_DATA.map(h => (
                        <option key={h.lv} value={h.lv}>
                          {h.lv}강 (기본드롭 {h.drop}개{h.mole > 0 ? ` · 두더지 ${h.mole}%` : ''})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 스태미너 */}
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

                  {/* 시세 */}
                  <div className="pt-4 border-t border-border space-y-3">
                    <label className="block text-sm font-bold text-foreground">시세</label>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-muted-foreground mb-1">작물 1개 가격</label>
                        <input type="number" value={cropPrice}
                          onChange={e => updateConfig('cropPrice', Number(e.target.value))}
                          className="w-full p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-muted-foreground mb-1">씨앗 1개 가격</label>
                        <input type="number" value={seedPrice}
                          onChange={e => updateConfig('seedPrice', Number(e.target.value))}
                          className="w-full p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] text-muted-foreground mb-1">원두 1개 가격 (두더지 드롭)</label>
                      <input type="number" value={beanPrice}
                        onChange={e => updateConfig('beanPrice', Number(e.target.value))}
                        className="w-full p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
                      />
                    </div>
                  </div>
                </Accordion>

                {/* 스탯 세팅 */}
                <Accordion
                  title={<><Sparkles className="h-4 w-4 text-muted-foreground" />내 스탯 세팅</>}
                  isExpanded={isStatExpanded}
                  onToggle={() => setIsStatExpanded(!isStatExpanded)}
                  headerClassName="bg-muted/50"
                  contentClassName="py-4 px-6 space-y-5"
                >
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-muted-foreground">현재 전문가 레벨</label>
                    <Link href="/farmer/setting" className="flex items-center gap-1 text-[10px] text-primary hover:underline font-medium">
                      <ExternalLink className="w-2.5 h-2.5" />전문가 세팅에서 변경
                    </Link>
                  </div>
                  <div className="mt-3 space-y-4 p-3 rounded-lg bg-muted border border-border">
                    <SliderInput
                      label="오늘도 풍년이다!"
                      value={harvestBonus}
                      setter={v => updateExpertConfig('harvestBonus', v)}
                      max={7}
                      icon={<Image src="/img/farmer/expert/skill_cultivation_6.png" alt="" width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput
                      label="자연이 주는 선물"
                      value={natureGift}
                      setter={v => updateExpertConfig('natureGift', v)}
                      max={10}
                      icon={<Image src="/img/farmer/expert/skill_cultivation_5.png" alt="" width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput
                      label="불붙은 괭이"
                      value={baseDrop}
                      setter={v => updateExpertConfig('baseDrop', v)}
                      max={10}
                      icon={<Image src="/img/farmer/expert/skill_cultivation_13.png" alt="" width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />}
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground/70 mt-2">
                    스펙은 전문가 세팅 페이지에 저장된 값을 사용합니다.
                  </p>
                </Accordion>

                {/* 각인 상태 표시 */}
                {hasActiveInscriptions && (
                  <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 text-xs space-y-1.5">
                    <div className="font-semibold text-green-700 dark:text-green-300 flex items-center gap-1.5">
                      <Gem className="w-3.5 h-3.5" />각인 적용 중
                    </div>
                    {seedLuck > 0 && <div className="text-muted-foreground">씨앗 행운 Lv.{seedLuck} — 씨앗 2개 추가 {FARMER_ENGRAVING.SEED_LUCK[seedLuck - 1].effect}%</div>}
                    {beanLuck > 0 && <div className="text-muted-foreground">원두 행운 Lv.{beanLuck} — 원두 2개 추가 {FARMER_ENGRAVING.BEAN_LUCK[beanLuck - 1].effect}%</div>}
                    {cropBox > 0 && <div className="text-muted-foreground">작물 상자 Lv.{cropBox} — 상자 등장 {FARMER_ENGRAVING.CROP_BOX[cropBox - 1].effect}%</div>}
                    {farmerRoulette > 0 && <div className="text-muted-foreground">농부 룰렛 Lv.{farmerRoulette} — 주사위 등장 {FARMER_ENGRAVING.FARMER_ROULETTE[farmerRoulette - 1].effect}%</div>}
                    {meteorFall > 0 && <div className="text-muted-foreground">유성 낙하 Lv.{meteorFall} — 유성 등장 {FARMER_ENGRAVING.METEOR_FALL[meteorFall - 1].effect}%</div>}
                    <Link href="/farmer/inscription" className="flex items-center gap-1 text-[10px] text-primary hover:underline font-medium mt-1">
                      <ExternalLink className="w-2.5 h-2.5" />각인 세팅에서 변경
                    </Link>
                  </div>
                )}

                {inactiveEngravings.length > 0 && (
                  <div className="bg-cyan-500/10 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 rounded-xl p-3 text-xs font-medium space-y-0.5">
                    {inactiveEngravings.map(({ label, minEnhance }) => (
                      <div key={label}>{label}: 낫 {minEnhance}강 이상 필요 (현재 미적용)</div>
                    ))}
                  </div>
                )}

              </div>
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
                    <div className="text-[10px] text-white/60 mb-1">작물 수익</div>
                    <div className="font-mono text-sm">{Math.floor(simulationResult.cropRevenue).toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-white/60 mb-1">씨앗 수익</div>
                    <div className="font-mono text-sm">{Math.floor(simulationResult.seedRevenue).toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-white/60 mb-1">원두 수익</div>
                    <div className="font-mono text-sm">{Math.floor(simulationResult.beanRevenue).toLocaleString()}</div>
                  </div>
                </div>
                <p className="text-[10px] text-white/50 mt-2">
                  * 수확 1회 = 스태미너 10 소모 기준 · 두더지 처치 시 원두 1개 기본 드롭 가정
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

                {/* 작물 */}
                <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
                  <div className="text-left flex flex-col gap-0.5">
                    <div className="text-[10px] text-muted-foreground">작물</div>
                    <div className="font-bold text-foreground font-mono text-sm leading-tight">
                      {Math.floor(simulationResult.totalCrops).toLocaleString()}개
                    </div>
                    {simulationResult.bonusCrops > 0 && (
                      <div className="text-[9px] text-muted-foreground">(풍년 +{Math.floor(simulationResult.bonusCrops).toLocaleString()})</div>
                    )}
                  </div>
                  <div className="font-mono text-xs text-green-600 dark:text-green-400">
                    {Math.floor(simulationResult.cropRevenue).toLocaleString()}G
                  </div>
                </div>

                {/* 씨앗 */}
                <div className="bg-green-500/10 p-3 rounded-xl border border-green-500/30 flex items-center justify-between">
                  <div className="text-left flex flex-col gap-0.5">
                    <div className="text-[10px] text-green-700 dark:text-green-300">씨앗</div>
                    <div className="font-bold text-green-700 dark:text-green-300 font-mono text-sm leading-tight">
                      {simulationResult.totalSeeds.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
                    </div>
                    {simulationResult.seedLuckSeeds > 0 && (
                      <div className="text-[9px] text-green-600/70 dark:text-green-400/70">(씨앗행운 +{simulationResult.seedLuckSeeds.toFixed(1)})</div>
                    )}
                  </div>
                  <div className="font-mono text-xs text-green-600 dark:text-green-400">
                    {Math.floor(simulationResult.seedRevenue).toLocaleString()}G
                  </div>
                </div>

                {/* 두더지 */}
                {simulationResult.moleSpawnRate > 0 && (
                  <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
                    <div className="text-left flex flex-col gap-0.5">
                      <div className="text-[10px] text-muted-foreground">두더지</div>
                      <div className="font-bold text-foreground font-mono text-sm leading-tight">
                        {simulationResult.dailyMoles.toLocaleString(undefined, { maximumFractionDigits: 1 })}마리
                      </div>
                      <div className="text-[9px] text-muted-foreground">({(simulationResult.moleSpawnRate * 100).toFixed(0)}% 확률)</div>
                    </div>
                  </div>
                )}

                {/* 원두 */}
                {simulationResult.moleSpawnRate > 0 && (
                  <div className="bg-amber-500/10 p-3 rounded-xl border border-amber-500/30 flex items-center justify-between">
                    <div className="text-left flex flex-col gap-0.5">
                      <div className="text-[10px] text-amber-700 dark:text-amber-300">원두</div>
                      <div className="font-bold text-amber-700 dark:text-amber-300 font-mono text-sm leading-tight">
                        {simulationResult.totalBeans.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
                      </div>
                      {simulationResult.beanLuckBeans > 0 && (
                        <div className="text-[9px] text-amber-600/70 dark:text-amber-400/70">(원두행운 +{simulationResult.beanLuckBeans.toFixed(1)})</div>
                      )}
                    </div>
                    <div className="font-mono text-xs text-amber-600 dark:text-amber-400">
                      {Math.floor(simulationResult.beanRevenue).toLocaleString()}G
                    </div>
                  </div>
                )}

                {/* 베이스 */}
                {simulationResult.baseDailyBases > 0 && (
                  <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
                    <div className="text-left flex flex-col gap-0.5">
                      <div className="text-[10px] text-muted-foreground">베이스</div>
                      <div className="font-bold text-foreground font-mono text-sm leading-tight">
                        {simulationResult.baseDailyBases.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
                      </div>
                    </div>
                    <div className="text-[9px] text-muted-foreground">수익 미반영</div>
                  </div>
                )}

                {/* 작물 상자 */}
                {simulationResult.dailyCropBoxes > 0 && (
                  <div className="bg-lime-500/10 p-3 rounded-xl border border-lime-500/30 flex items-center justify-between">
                    <div className="text-left flex flex-col gap-0.5">
                      <div className="text-[10px] text-lime-700 dark:text-lime-300">작물 상자</div>
                      <div className="font-bold text-lime-700 dark:text-lime-300 font-mono text-sm leading-tight">
                        {simulationResult.dailyCropBoxes.toLocaleString(undefined, { maximumFractionDigits: 1 })}회
                      </div>
                    </div>
                    <div className="text-[9px] text-lime-600/70 dark:text-lime-400/70">수익 반영 예정</div>
                  </div>
                )}

                {/* 농부 룰렛 */}
                {simulationResult.dailyRoulettes > 0 && (
                  <div className="bg-violet-500/10 p-3 rounded-xl border border-violet-500/30 flex items-center justify-between">
                    <div className="text-left flex flex-col gap-0.5">
                      <div className="text-[10px] text-violet-700 dark:text-violet-300">농부 룰렛</div>
                      <div className="font-bold text-violet-700 dark:text-violet-300 font-mono text-sm leading-tight">
                        {simulationResult.dailyRoulettes.toLocaleString(undefined, { maximumFractionDigits: 1 })}회
                      </div>
                    </div>
                    <div className="text-[9px] text-violet-600/70 dark:text-violet-400/70">수익 반영 예정</div>
                  </div>
                )}

                {/* 유성 낙하 */}
                {simulationResult.dailyMeteors > 0 && (
                  <div className="bg-sky-500/10 p-3 rounded-xl border border-sky-500/30 flex items-center justify-between">
                    <div className="text-left flex flex-col gap-0.5">
                      <div className="text-[10px] text-sky-700 dark:text-sky-300">유성 낙하</div>
                      <div className="font-bold text-sky-700 dark:text-sky-300 font-mono text-sm leading-tight">
                        {simulationResult.dailyMeteors.toLocaleString(undefined, { maximumFractionDigits: 1 })}회
                      </div>
                    </div>
                    <div className="text-[9px] text-sky-600/70 dark:text-sky-400/70">수익 반영 예정</div>
                  </div>
                )}

              </div>
            </section>

            <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-3 text-xs text-green-700 dark:text-green-300 space-y-1">
              <div className="font-semibold">안내</div>
              <ul className="space-y-0.5 text-green-700/80 dark:text-green-300/80 list-disc list-inside">
                <li>수확 1회 = 스태미너 10 소모로 가정합니다.</li>
                <li>씨앗은 '자연이 주는 선물' 전문가 스킬 추가 드롭 기준입니다.</li>
                <li>두더지 처치 시 원두 1개 기본 드롭으로 가정합니다.</li>
                <li>베이스·작물 상자·룰렛·유성 수익은 추후 반영 예정입니다.</li>
              </ul>
            </div>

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
          <Image src="/img/farmer/expert/skill_cultivation_6.png" alt="" width={36} height={36} unoptimized className="object-contain [image-rendering:pixelated]" />
          <Image src="/img/farmer/expert/skill_cultivation_5.png" alt="" width={36} height={36} unoptimized className="object-contain [image-rendering:pixelated]" />
          <Image src="/img/farmer/expert/skill_cultivation_13.png" alt="" width={36} height={36} unoptimized className="object-contain [image-rendering:pixelated]" />
        </div>
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Farmer Guide</span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
            일일 수익 계산
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">현재 스펙으로 수확 가능한 작물과 예상 수익을 계산합니다</p>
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

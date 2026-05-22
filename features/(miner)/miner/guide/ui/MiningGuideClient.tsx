"use client";

import { Sparkles, TrendingUp, PickaxeIcon } from 'lucide-react';
import { Accordion } from '@/shared/components/accordion';
import { Label } from '@/shared/ui/label';
import { SliderInput } from '@/shared/components/slider-input';
import { useMiningSimulator } from '../hooks/useMiningSimulator';
import { CoinIcon } from '@/shared/components/coin-icon';
import { MINING_TOOL_DATA, ORE_TYPES, OreType } from '@/lib/data/miner';
import { STONE_PRICE_ABILITY } from '@/lib/data/skillInfo';
import Image from 'next/image';

export function MiningGuideClient() {
  const {
    targetOre, isTorchSelfMade,
    torchStackPrice,
    sparkle, dazzle, lucky,
    fiery, pickaxeStage,
    stamina,
    ownedGold, ownedStones,
    ingotPrice, navPointPrice,
    updateConfig,
    isSimulated, setIsSimulated,
    excludeStoneValue, setExcludeStoneValue,
    isEnvExpanded, setIsEnvExpanded,
    isStatExpanded, setIsStatExpanded,
    simulationResult,
  } = useMiningSimulator();

  const SKILL_IMGS: Record<string, string> = {
    '반짝임의 시작': '/img/miner/m6.png',
    '반짝반짝 눈이부셔': '/img/miner/m13.png',
    '럭키히트': '/img/miner/m5.png',
    '불붙은 곡괭이': '/img/miner/m8.png',
  };
  const getSkillImg = (name: string) => {
    const key = Object.keys(SKILL_IMGS).find((k) => name.startsWith(k));
    return key ? SKILL_IMGS[key] : null;
  };

  const ORE_COLORS: Record<OreType, { selected: string; unselected: string; hex: string; img: string; oreImg: string; gemImg: string }> = {
    corum: { selected: 'bg-[#DE9C4F] text-white border-[#DE9C4F] shadow-md', unselected: 'hover:border-[#DE9C4F]', hex: '#DE9C4F', img: '/img/miner/corum_ingot.png', oreImg: '/img/miner/corum.png', gemImg: '/img/miner/gramit.png' },
    leaftone: { selected: 'bg-[#58CE69] text-white border-[#58CE69] shadow-md', unselected: 'hover:border-[#58CE69]', hex: '#58CE69', img: '/img/miner/leaftone_ingot.png', oreImg: '/img/miner/leaftone.png', gemImg: '/img/miner/emerio.png' },
    serent: { selected: 'bg-[#DF7B5F] text-white border-[#DF7B5F] shadow-md', unselected: 'hover:border-[#DF7B5F]', hex: '#DF7B5F', img: '/img/miner/serent_ingot.png', oreImg: '/img/miner/serent.png', gemImg: '/img/miner/shineflare.png' },
  };

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">

        <MiningGuideHeader />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          <div className="lg:col-span-5 space-y-4">

            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <h2 className="text-lg font-bold text-foreground mb-5">개인 설정</h2>

              <div className="space-y-4">

                <Accordion
                  title="기본 세팅"
                  isExpanded={isEnvExpanded}
                  onToggle={() => setIsEnvExpanded(!isEnvExpanded)}
                  contentClassName="py-4 px-6 space-y-5 border-t border-border"
                >
                  <div>
                    <label className="block text-sm font-bold mb-2">목표 광석 선택</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['corum', 'leaftone', 'serent'] as const).map((oreKey) => (
                        <button
                          key={oreKey}
                          onClick={() => updateConfig('targetOre', oreKey)}
                          className={`py-2 px-1 rounded-lg text-sm font-bold transition-all border-1 flex flex-col items-center
                            ${targetOre === oreKey
                              ? ORE_COLORS[oreKey].selected
                              : `bg-card text-muted-foreground border-border ${ORE_COLORS[oreKey].unselected}`
                            }`}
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
                          <div className="text-[10px] mt-0.5 font-normal" style={{ color: targetOre === oreKey ? 'white' : 'var(--muted-foreground)' }}>
                            횃불 {ORE_TYPES[oreKey].torches}개 필요
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border">
                    <label className="block text-sm text-foreground font-bold mb-2">횃불 조달</label>
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <button
                        onClick={() => updateConfig('isTorchSelfMade', false)}
                        className={`py-2 px-2 rounded-lg text-sm font-medium transition-all border
                          ${!isTorchSelfMade
                            ? 'bg-foreground text-background border-foreground'
                            : 'bg-card text-muted-foreground border-border hover:border-muted-foreground'
                          }`}
                      >
                        구입
                      </button>
                      <button
                        onClick={() => updateConfig('isTorchSelfMade', true)}
                        className={`py-2 px-2 rounded-lg text-sm font-medium transition-all border
                          ${isTorchSelfMade
                            ? ORE_COLORS[targetOre].selected
                            : `bg-card text-muted-foreground border-border ${ORE_COLORS[targetOre].unselected}`
                          }`}
                      >
                        자체 제작
                      </button>
                    </div>
                    {!isTorchSelfMade && (
                      <>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-muted-foreground">1세트(64개) 가격:</span>
                          <input
                            type="number"
                            value={torchStackPrice}
                            onChange={(e) => updateConfig('torchStackPrice', Number(e.target.value))}
                            className="flex-1 p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-muted-foreground">한상자 가격:</span>
                          <input
                            type="number"
                            value={torchStackPrice * 54}
                            onChange={(e) => updateConfig('torchStackPrice', Number(e.target.value) / 54)}
                            className="flex-1 p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
                          />
                        </div>
                      </>
                    )}
                  </div>

                  <div className="pt-4 border-t border-border">
                    <label className="block text-sm font-bold text-foreground mb-2">내 지갑</label>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-muted-foreground mb-1">보유 골드</label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            value={ownedGold === 0 ? '' : ownedGold}
                            placeholder="골드 입력"
                            onChange={(e) => updateConfig('ownedGold', Number(e.target.value))}
                            className="w-full p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] text-muted-foreground mb-1">어빌리티 스톤</label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            value={ownedStones === 0 ? '' : ownedStones}
                            placeholder="스톤 개수"
                            onChange={(e) => updateConfig('ownedStones', Number(e.target.value))}
                            className="w-full p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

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
                        <label className="block text-[10px] text-muted-foreground mb-1">항해 포인트 100pt 가격</label>
                        <input
                          type="number"
                          value={navPointPrice}
                          onChange={(e) => updateConfig('navPointPrice', Number(e.target.value))}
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
                  <label className="text-xs text-muted-foreground">현재 전문가 레벨</label>
                  <div className="mt-3 space-y-4 p-3 rounded-lg bg-muted border border-border">
                    <SliderInput
                      label="반짝임의 시작"
                      value={sparkle}
                      setter={(v) => updateConfig('sparkle', v)}
                      max={3}
                      icon={<Image src={SKILL_IMGS['반짝임의 시작']} alt="sparkle" width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput
                      label="반짝반짝 눈이부셔"
                      value={dazzle}
                      setter={(v) => updateConfig('dazzle', v)}
                      max={6}
                      icon={<Image src={SKILL_IMGS['반짝반짝 눈이부셔']} alt="dazzle" width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput
                      label="럭키히트"
                      value={lucky}
                      setter={(v) => updateConfig('lucky', v)}
                      max={10}
                      icon={<Image src={SKILL_IMGS['럭키히트']} alt="lucky" width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />}
                    />
                    <SliderInput
                      label="불붙은 곡괭이"
                      value={fiery}
                      setter={(v) => updateConfig('fiery', v)}
                      max={10}
                      icon={<Image src={SKILL_IMGS['불붙은 곡괭이']} alt="fiery" width={16} height={16} unoptimized className="object-contain [image-rendering:pixelated]" />}
                    />
                  </div>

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

                <button
                  onClick={() => {
                    setIsSimulated(true);
                  }}
                  className="w-full mt-4 bg-foreground hover:bg-foreground/90 text-background font-medium py-3.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  <TrendingUp className="h-4 w-4" />
                  결과 확인하기
                </button>
              </div>
            </section>

            {isSimulated && (
              <section className="bg-card p-5 rounded-2xl border border-border animate-fade-in">
                <h4 className="text-xs font-semibold text-muted-foreground mb-3">현재 내실 투자 비용</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">골드</span>
                    <span className="font-mono font-medium text-foreground">{simulationResult.totalInvestedGold.toLocaleString()} G</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">어빌리티 스톤</span>
                    <span className="font-mono font-medium text-foreground">{simulationResult.totalInvestedStone.toLocaleString()} 개</span>
                  </div>
                </div>
              </section>
            )}
          </div>

          <div className="lg:col-span-7">
            {isSimulated ? (
              <div className="space-y-4 animate-fade-in">

                <section className="relative overflow-hidden p-6 rounded-2xl shadow-sm border text-white" style={{ backgroundColor: ORE_COLORS[targetOre].hex, borderColor: ORE_COLORS[targetOre].hex }}>
                  <div className="absolute inset-0 bg-black/40" />
                  <div className="relative">
                    <div className="flex justify-between items-center mb-1">
                      <h3 className="text-white/70 text-sm font-medium">하루 예상 총수익</h3>
                      <div className="flex items-center gap-1.5">
                        <Image
                          src={ORE_COLORS[targetOre].img}
                          alt="ore icon"
                          width={20}
                          height={20}
                          unoptimized
                          className="object-contain opacity-80 [image-rendering:pixelated]"
                        />
                        <span className="text-white/60 text-xs">{ORE_TYPES[targetOre].name} 기준</span>
                      </div>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="inline-flex font-medium font-mono items-baseline gap-2 text-4xl md:text-5xl tracking-tight">
                        {Math.floor(simulationResult.dailyExpectedGold).toLocaleString('ko-KR')}
                        <CoinIcon size={12} className="inline-block mb-0.5" />
                      </span>
                    </div>
                    <div className="mt-4 pt-4 border-t border-white/20 grid grid-cols-4 gap-2 text-center">
                      <div>
                        <div className="text-[10px] text-white/60 mb-1">가공 주괴 수익</div>
                        <div className="font-mono text-sm">{simulationResult.evOreTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-white/60 mb-1">{simulationResult.currentOre.gemName} 가치</div>
                        <div className="font-mono text-sm">{simulationResult.evGemTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-white/60 mb-1">추가 주괴</div>
                        <div className="font-mono text-sm">{simulationResult.evFieryTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-white/60 mb-1">항해 포인트</div>
                        <div className="font-mono text-sm">{simulationResult.evNavTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                      </div>
                    </div>
                    <p className="text-[10px] text-white/50 mt-2">
                      * 횃불 소모값이 이미 차감된 순수익입니다.{' '}
                      <span className="font-bold">
                        {isTorchSelfMade ? '(자체 제작 0G 적용됨)' : '(상점 구입가 적용됨)'}
                      </span>
                    </p>
                  </div>
                </section>

                <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-semibold text-foreground">예상 획득 아이템</h3>
                    <div className="text-right text-xs text-muted-foreground">
                      총 예상 주괴: <span className="font-bold text-foreground">{Math.floor(simulationResult.totalExpectedIngots).toLocaleString()}개</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
                      <Image
                        src={ORE_COLORS[targetOre].oreImg}
                        alt={simulationResult.currentOre.name}
                        width={28}
                        height={28}
                        unoptimized
                        className="object-contain [image-rendering:pixelated]"
                      />
                      <div className="text-right">
                        <div className="text-[10px] text-muted-foreground">{simulationResult.currentOre.name} 광석</div>
                        <div className="font-bold text-foreground font-mono text-sm leading-tight">
                          {simulationResult.expectedDailyOres.toLocaleString(undefined, { maximumFractionDigits: 0 })}개
                        </div>
                        {simulationResult.bonusDailyOres > 0 && (
                          <div className="text-[9px] text-muted-foreground mt-0.5 whitespace-nowrap">
                            (럭키히트 +{simulationResult.bonusDailyOres.toLocaleString(undefined, { maximumFractionDigits: 0 })})
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl border flex items-center justify-between" style={{ backgroundColor: `${ORE_COLORS[targetOre].hex}18`, borderColor: `${ORE_COLORS[targetOre].hex}40` }}>
                      <Image
                        src={ORE_COLORS[targetOre].img}
                        alt={simulationResult.currentOre.name}
                        width={28}
                        height={28}
                        unoptimized
                        className="object-contain [image-rendering:pixelated]"
                      />
                      <div className="text-right">
                        <div className="text-[10px] font-normal" style={{ color: ORE_COLORS[targetOre].hex }}>{simulationResult.currentOre.name} 주괴</div>
                        <div className="font-bold font-mono text-sm leading-tight" style={{ color: ORE_COLORS[targetOre].hex }}>
                          {simulationResult.expectedDailyFieryIngots.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
                        </div>
                        {simulationResult.expectedDailyFieryIngots > 0 && (
                          <div className="text-[9px] mt-0.5 whitespace-nowrap" style={{ color: `${ORE_COLORS[targetOre].hex}99` }}>
                            (불곡 +{simulationResult.expectedDailyFieryIngots.toLocaleString(undefined, { maximumFractionDigits: 1 })})
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
                      <Image
                        src={ORE_COLORS[targetOre].gemImg}
                        alt={simulationResult.currentOre.gemName}
                        width={28}
                        height={28}
                        unoptimized
                        className="object-contain [image-rendering:pixelated]"
                      />
                      <div className="text-right">
                        <div className="text-[10px] text-muted-foreground">{simulationResult.currentOre.gemName}</div>
                        <div className="font-bold text-foreground font-mono text-sm leading-tight">
                          {simulationResult.expectedDailyGems.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
                        </div>
                      </div>
                    </div>

                    <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
                      <Image
                        src='/img/miner/reinforced_torch.png'
                        alt="torch"
                        width={28}
                        height={28}
                        unoptimized
                        className="object-contain [image-rendering:pixelated]"
                      />
                      <div className="text-right">
                        <div className="text-[10px] text-muted-foreground">필요 횃불</div>
                        <div className={`${isTorchSelfMade ? 'text-muted-foreground line-through' : 'text-destructive'} font-bold font-mono text-sm leading-tight`}>
                          {Math.ceil(simulationResult.expectedDailyTorches).toLocaleString()}개
                        </div>
                      </div>
                    </div>

                    {simulationResult.navDropRate > 0 && (
                      <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
                        <Image
                          src="/img/miner/mining_relic/mining_relic3.png"
                          alt="nav relic"
                          width={28}
                          height={28}
                          unoptimized
                          className="object-contain [image-rendering:pixelated]"
                        />
                        <div className="text-right">
                          <div className="text-[10px] text-muted-foreground">항해 수하물 포인트</div>
                          <div className="font-bold text-foreground font-mono text-sm leading-tight">
                            {Math.floor(simulationResult.expectedDailyNavPoints).toLocaleString()} pt
                          </div>
                          <div className="text-[9px] text-muted-foreground mt-0.5 whitespace-nowrap">
                            (드롭 확률 {(simulationResult.navDropRate * 100).toFixed(0)}%)
                          </div>
                        </div>
                      </div>
                    )}

                    {simulationResult.kobiSpawnRate > 0 && (
                      <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
                        <Image
                          src="/img/miner/mining_relic/skill_pulse.png"
                          alt="skill pulse"
                          width={28}
                          height={28}
                          unoptimized
                          className="object-contain [image-rendering:pixelated]"
                        />
                        <div className="text-right">
                          <div className="text-[10px] text-muted-foreground">스킬 펄스</div>
                          <div className="font-bold text-foreground font-mono text-sm leading-tight">
                            {simulationResult.expectedDailySkillPulses.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
                          </div>
                          <div className="text-[9px] text-muted-foreground mt-0.5 whitespace-nowrap">
                            (코비 소환 확률 {(simulationResult.kobiSpawnRate * 100).toFixed(0)}%)
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </section>

                <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
                  <div className="flex justify-between items-end mb-4 gap-3 flex-wrap">
                    <h3 className="text-base font-semibold text-foreground">추천 전문가</h3>
                    <div className="flex items-center gap-3 ml-auto">
                      <button
                        type="button"
                        onClick={() => setExcludeStoneValue(!excludeStoneValue)}
                        className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border transition-colors ${excludeStoneValue
                          ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300'
                          : 'bg-muted border-border text-muted-foreground hover:border-muted-foreground'
                          }`}
                        title={`어빌리티 스톤 시세 ${STONE_PRICE_ABILITY.toLocaleString()}G 기준`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${excludeStoneValue ? 'bg-blue-500' : 'bg-muted-foreground/40'}`}
                        />
                        어빌리티 스톤 값 제외
                      </button>
                      <div className="text-xs text-right text-muted-foreground">
                        현재 자산: <span className="inline-flex gap-1 font-medium font-mono">{Math.floor(simulationResult.totalOwnedAssetsValue).toLocaleString('ko-KR')}<CoinIcon size={12} className="inline-block mb-0.5" /></span>
                      </div>
                    </div>
                  </div>

                  {simulationResult.futureCandidates.length > 0 ? (
                    <div className="space-y-2">
                      {simulationResult.futureCandidates.slice(0, 5).map((item, index) => (
                        <div key={index} className={`flex flex-col p-4 rounded-xl border transition-colors ${item.isAffordable ? 'bg-emerald-50/30 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800' : 'bg-muted/50 border-border'}`}>
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2.5">
                              <span className={`text-xs font-bold px-2 py-1 rounded-md ${item.isAffordable ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400' : 'bg-muted text-muted-foreground'}`}>
                                {index + 1}
                              </span>
                              {getSkillImg(item.name) && (
                                <Image
                                  src={getSkillImg(item.name)!}
                                  alt={item.name}
                                  width={20}
                                  height={20}
                                  unoptimized
                                  className="object-contain [image-rendering:pixelated]"
                                />
                              )}
                              <span className="font-medium text-sm text-foreground">{item.name}</span>
                            </div>
                            <div className="text-xs font-medium text-muted-foreground">
                              +{item.profitIncr.toLocaleString()} G/일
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
                      모든 핵심 내실과 종결 장비를 달성했습니다.
                    </div>
                  )}
                </section>

              </div>
            ) : (
              <div className="h-full min-h-[400px] bg-card rounded-2xl border border-border flex flex-col items-center justify-center gap-3 text-muted-foreground">
                <PickaxeIcon className="h-10 w-10 opacity-20" />
                <div className="text-center">
                  <p className="text-sm font-medium">분석 준비 완료</p>
                  <p className="text-xs mt-1 opacity-70">좌측에서 정보를 설정하고 결과를 확인하세요.</p>
                </div>
              </div>
            )}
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
            src="/img/miner/corum_ingot.png"
            alt="corum"
            width={36}
            height={36}
            unoptimized
            className="object-contain [image-rendering:pixelated]"
          />
          <Image
            src="/img/miner/leaftone_ingot.png"
            alt="leaftone"
            width={36}
            height={36}
            unoptimized
            className="object-contain [image-rendering:pixelated]"
          />
          <Image
            src="/img/miner/serent_ingot.png"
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
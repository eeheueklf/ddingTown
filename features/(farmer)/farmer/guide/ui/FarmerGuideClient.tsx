"use client";


import { cdn } from '@/lib/utils/cdn'
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { SlidersHorizontal, ExternalLink, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils/format';
import { useLocalStorage } from '@/shared/hooks/use-local-storage';
import { STORAGE_KEYS } from '@/lib/config/storage-keys';
import { ConfigTabBar } from '@/shared/components/config-tab-bar';
import { Label } from '@/shared/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { SliderInput } from '@/shared/components/slider-input';
import { CoinIcon } from '@/shared/components/coin-icon';
import { useFarmerGuide } from '../hooks/useFarmerGuide';
import { ALL_DATA } from '@/lib/data/sageInfo';
import { FARMER_ENGRAVING, FARMER_INSCRIPTION_META } from '@/lib/data/inscription';
import { EngravingCard } from '@/shared/components/engraving-card';
import { FOOD_ITEMS, FOOD_GRADES } from '@/lib/data/farmer_cooking';
import { toGoldImage } from '@/features/(farmer)/farmer/revenue/lib/calculate-farmer-revenue';
import { PRODUCT_GRADE_LABEL, FLOWER_GRADE_IMAGE, PRODUCT_GRADE_IMAGE } from '@/lib/data/farmer_florist';
import { STAMINA_MIN, STAMINA_MAX, STAMINA_STEP } from '@/lib/config/stamina';

const HOE_DATA = ALL_DATA.hoe;

const FARMER_ENGRAVING_KEYS: Array<{
  key: keyof typeof FARMER_ENGRAVING;
  simKey: string;
  max: number;
  tab: 'seed' | 'other';
}> = [
    { key: 'SEED_LUCK', simKey: 'seedLuck', max: 4, tab: 'seed' },
    { key: 'BEAN_LUCK', simKey: 'beanLuck', max: 4, tab: 'other' },
    { key: 'CROP_BOX', simKey: 'cropBox', max: 5, tab: 'seed' },
    { key: 'FARMER_ROULETTE', simKey: 'farmerRoulette', max: 5, tab: 'seed' },
    { key: 'GOLD_DUST_SEARCH', simKey: 'goldDustSearch', max: 4, tab: 'other' },
    { key: 'DEW_SEARCH', simKey: 'dewSearch', max: 4, tab: 'other' },
  ];

function getFarmerEffectText(key: keyof typeof FARMER_ENGRAVING, value: number): string {
  if (value === 0) return '효과 없음';
  const effect = FARMER_ENGRAVING[key][value - 1]?.effect ?? 0;
  if (key === 'SEED_LUCK') return `씨앗 추가 획득 +${effect}%`;
  if (key === 'BEAN_LUCK') return `원두 추가 획득 +${effect}%`;
  if (key === 'CROP_BOX') return `작물 상자 등장 +${effect}%`;
  if (key === 'FARMER_ROULETTE') return `룰렛 주사위 확률 +${effect}%`;
  if (key === 'GOLD_DUST_SEARCH') return `금 가루 획득 확률 +${effect}%`;
  if (key === 'DEW_SEARCH') return `향기로운 이슬 확률 +${effect}%`;
  return `효과 +${effect}%`;
}

const CONFIG_TABS = [
  { key: 'basic', label: '기본 세팅' },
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

export function FarmerGuideClient() {
  const {
    hoeStage, stamina, seedPrice,
    harvestBonus, natureGift, baseDrop,
    foodPrice, bulkCook,
    seedLuck, beanLuck, cropBox, farmerRoulette, goldDustSearch, dewSearch,
    baristaRevenue, baristaSkill, coffeeTray, coffeePrice,
    goldenFoodName, setGoldenFoodName, goldenFoodPrice,
    floristIntro, fragranceHandler, beautyPeak,
    updateConfig, updateExpertConfig, updateEngraving,
    simulationResult,
  } = useFarmerGuide();

  const [activeConfigTab, setActiveConfigTab] = useState('basic');
  const [openExpertSections, setOpenExpertSections] = useState<Record<string, boolean>>({
    harvest: true, kitchen: true, serenity: true, barista: true,
  });
  const toggleExpertSection = (key: string) =>
    setOpenExpertSections(prev => ({ ...prev, [key]: !prev[key] }));
  const [activeEngravingTab, setActiveEngravingTab] = useState<'seed' | 'other'>('seed');
  const [revenueMode, setRevenueMode] = useLocalStorage<'cooking' | 'seed'>(STORAGE_KEYS.FARMER_GUIDE_REVENUE_MODE, 'cooking');

  const engravingValues: Record<string, number> = {
    seedLuck, beanLuck, cropBox, farmerRoulette, goldDustSearch, dewSearch,
  };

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
                      <Label className="text-xs text-muted-foreground">오늘 소모할 총 스태미나</Label>
                      <span className="text-xs font-bold font-mono bg-muted text-foreground px-2 py-0.5 rounded-md">
                        {stamina.toLocaleString()}
                      </span>
                    </div>
                    <input
                      type="range" min={STAMINA_MIN} max={STAMINA_MAX} step={STAMINA_STEP} value={stamina}
                      onChange={e => updateConfig('stamina', Number(e.target.value))}
                      className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-green-600 bg-muted"
                    />
                    <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
                      <span>기본 {STAMINA_MIN.toLocaleString()}</span>
                      <span>Max {STAMINA_MAX.toLocaleString()}</span>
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


                  <div className="pt-4 border-t border-border space-y-2">
                    <Label className="text-xs text-muted-foreground">황금 요리 선택</Label>
                    <Select
                      value={goldenFoodName || 'none'}
                      onValueChange={v => setGoldenFoodName(v === 'none' ? '' : v)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">선택 안함</SelectItem>
                        {FOOD_GRADES.map(grade => (
                          FOOD_ITEMS.filter(f => f.grade === grade).map(item => (
                            <SelectItem key={item.name} value={item.name}>
                              [{grade}] 황금 {item.name}
                            </SelectItem>
                          ))
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-[10px] text-muted-foreground/70">
                      요리 최고가의 95% 기준으로 계산합니다.
                    </p>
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
                  <div className="mt-3 space-y-2">
                    <ExpertSection
                      title="수확"
                      count={3}
                      activeCount={[natureGift, harvestBonus, baseDrop].filter(v => v > 0).length}
                      open={openExpertSections.harvest}
                      onToggle={() => toggleExpertSection('harvest')}
                    >
                      <SliderInput
                        label="자연이 주는 선물"
                        value={natureGift}
                        setter={v => updateExpertConfig('natureGift', v)}
                        max={10}
                        icon={<img src={cdn("/img/farmer/expert/skill_cultivation_5.png")} alt="" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                      />
                      <SliderInput
                        label="오늘도 풍년이다!"
                        value={harvestBonus}
                        setter={v => updateExpertConfig('harvestBonus', v)}
                        max={7}
                        icon={<img src={cdn("/img/farmer/expert/skill_cultivation_6.png")} alt="" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                      />
                      <SliderInput
                        label="불붙은 괭이"
                        value={baseDrop}
                        setter={v => updateExpertConfig('baseDrop', v)}
                        max={10}
                        icon={<img src={cdn("/img/farmer/expert/skill_cultivation_13.png")} alt="" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                      />
                    </ExpertSection>

                    <ExpertSection
                      title="요리"
                      count={2}
                      activeCount={[foodPrice, bulkCook].filter(v => v > 0).length}
                      open={openExpertSections.kitchen}
                      onToggle={() => toggleExpertSection('kitchen')}
                    >
                      <SliderInput
                        label="돈 좀 벌어볼까?"
                        value={foodPrice}
                        setter={v => updateExpertConfig('foodPrice', v)}
                        max={10}
                        icon={<img src={cdn("/img/farmer/expert/skill_cultivation_9.png")} alt="" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                      />
                      <SliderInput
                        label="한 솥 가득"
                        value={bulkCook}
                        setter={v => updateExpertConfig('bulkCook', v)}
                        max={5}
                        icon={<img src={cdn("/img/farmer/expert/skill_cultivation_8.png")} alt="" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                      />
                    </ExpertSection>

                    <ExpertSection
                      title="세레니티"
                      count={3}
                      activeCount={[floristIntro, fragranceHandler, beautyPeak].filter(v => v > 0).length}
                      open={openExpertSections.serenity}
                      onToggle={() => toggleExpertSection('serenity')}
                    >
                      <SliderInput
                        label="플로리스트 입문"
                        value={floristIntro}
                        setter={v => updateExpertConfig('floristIntro', v)}
                        max={4}
                        icon={<img src={cdn("/img/farmer/expert/skill_cultivation_26.png")} alt="" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                      />
                      <SliderInput
                        label="향기를 다루는 사람"
                        value={fragranceHandler}
                        setter={v => updateExpertConfig('fragranceHandler', v)}
                        max={5}
                        icon={<img src={cdn("/img/farmer/expert/skill_cultivation_27.png")} alt="" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                      />
                      <SliderInput
                        label="아름다움의 극치"
                        value={beautyPeak}
                        setter={v => updateExpertConfig('beautyPeak', v)}
                        max={10}
                        icon={<img src={cdn("/img/farmer/expert/skill_cultivation_28.png")} alt="" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                      />
                    </ExpertSection>

                    <ExpertSection
                      title="바리스타"
                      count={3}
                      activeCount={[baristaSkill, coffeeTray, coffeePrice].filter(v => v > 0).length}
                      open={openExpertSections.barista}
                      onToggle={() => toggleExpertSection('barista')}
                    >
                      <SliderInput
                        label="프로 바리스타"
                        value={baristaSkill}
                        setter={v => updateExpertConfig('barista', v)}
                        max={3}
                        icon={<img src={cdn("/img/farmer/barista/coffee_powder.png")} alt="" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                      />
                      <SliderInput
                        label="오늘 좀 한가하네?"
                        value={coffeeTray}
                        setter={v => updateExpertConfig('coffeeTray', v)}
                        max={5}
                        icon={<img src={cdn("/img/farmer/barista/coffee_powder.png")} alt="" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                      />
                      <SliderInput
                        label="커피값이 밥값"
                        value={coffeePrice}
                        setter={v => updateExpertConfig('coffeePrice', v)}
                        max={10}
                        icon={<img src={cdn("/img/farmer/barista/coffee_powder.png")} alt="" width={16} height={16} className="object-contain [image-rendering:pixelated]" />}
                      />
                    </ExpertSection>
                  </div>
                  <p className="text-[10px] text-muted-foreground/70">
                    스펙은 전문가 세팅 페이지에 저장된 값을 사용합니다.
                  </p>
                </div>
              )}

              {/* Tab: 각인 */}
              {activeConfigTab === 'engraving' && (
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-muted-foreground">현재 각인 레벨</label>
                    <Link href="/farmer/inscription" prefetch={false} className="flex items-center gap-1 text-[10px] text-primary hover:underline font-medium">
                      <ExternalLink className="w-2.5 h-2.5" />
                      각인 페이지
                    </Link>
                  </div>

                  <div className="flex p-0.5 bg-muted/40 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setActiveEngravingTab('seed')}
                      className={cn(
                        "flex-1 py-1.5 text-xs font-semibold rounded-md transition-all",
                        activeEngravingTab === 'seed'
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      씨앗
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

                  {FARMER_ENGRAVING_KEYS.filter(item => item.tab === activeEngravingTab).map(item => (
                    <EngravingCard
                      key={item.key}
                      meta={FARMER_INSCRIPTION_META[item.key]}
                      engravingData={FARMER_ENGRAVING[item.key]}
                      value={engravingValues[item.simKey]}
                      max={item.max}
                      isActive={simulationResult.inscriptionActive[item.simKey as keyof typeof simulationResult.inscriptionActive]}
                      onValueChange={v => updateEngraving(item.key, v)}
                      getEffectText={v => getFarmerEffectText(item.key, v)}
                      toolLabel="괭이"
                    />
                  ))}

                  <p className="text-[10px] text-muted-foreground/70">
                    씨앗 행운 · 원두 행운 · 작물 상자 · 농부 룰렛 효과는 수익에 반영됩니다. 금 가루 탐색 · 이슬 탐색은 각 획득량에 반영됩니다.
                  </p>
                </div>
              )}

            </section>
          </div>

          {/* ── Right: Results ── */}
          <div className="lg:col-span-7 space-y-4">

            {/* 수익 배너 */}
            <section className="relative overflow-hidden p-6 rounded-3xl shadow-sm border border-emerald-500/30 bg-[#8BD145] text-white">
              <div className="absolute inset-0 bg-black/40" />
              <div className="relative">
                <div className="flex items-center justify-between mb-1 flex-wrap gap-2">
                  <h3 className="text-white/70 text-sm font-medium">하루 예상 총수익</h3>
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex text-[10px] font-semibold rounded-full overflow-hidden border border-white/20">
                      <button
                        onClick={() => setRevenueMode('cooking')}
                        className={`px-2.5 py-1 transition-colors ${revenueMode === 'cooking' ? 'bg-white/20 text-white' : 'text-white/50 hover:text-white/80'}`}
                      >요리</button>
                      <button
                        onClick={() => setRevenueMode('seed')}
                        className={`px-2.5 py-1 transition-colors ${revenueMode === 'seed' ? 'bg-white/20 text-white' : 'text-white/50 hover:text-white/80'}`}
                      >씨앗판매</button>
                    </div>
                    <div className="flex items-center gap-1.5 text-white/50 text-xs">
                      <span>{simulationResult.totalHarvests.toLocaleString()}회 수확</span>
                    </div>
                  </div>
                </div>
                {(() => {
                  const seedRevenue = simulationResult.seedBaseRevenue;
                  const cookingRevenue = Math.floor(
                    simulationResult.goldenFoodRevenue + simulationResult.floristRevenue + baristaRevenue
                  );
                  const seedModeRevenue = Math.floor(
                    seedRevenue + simulationResult.floristRevenue + baristaRevenue
                  );
                  const displayRevenue = revenueMode === 'cooking' ? cookingRevenue : seedModeRevenue;
                  const total = displayRevenue;
                  const pct = (v: number) => total > 0 ? `${Math.round((v / total) * 100)}%` : '0%';
                  const goldenFoodItem = goldenFoodName ? FOOD_ITEMS.find(f => f.name === goldenFoodName) : null;

                  const cookingRows = [
                    {
                      label: '황금요리',
                      img: goldenFoodItem ? toGoldImage(goldenFoodItem.image) : cdn('/img/farmer/cook_item/golden_dust.png'),
                      revenue: simulationResult.goldenFoodRevenue,
                      sub: goldenFoodName ? `금 가루 ${simulationResult.dailyGoldDust.toFixed(1)}개` : '선택 안함',
                      dim: !goldenFoodName,
                    },
                    {
                      label: '플로리스트',
                      img: cdn('/img/farmer/florist/flower_dew.png'),
                      revenue: simulationResult.floristRevenue,
                      sub: simulationResult.floristIntroEffect > 0 ? `이슬 ${simulationResult.dailyDew.toFixed(1)}개` : '플로리스트 없음',
                      dim: simulationResult.floristIntroEffect === 0,
                    },
                    {
                      label: '바리스타',
                      img: cdn('/img/farmer/barista/coffee_powder.png'),
                      revenue: baristaRevenue,
                      sub: '직접 입력',
                      dim: baristaRevenue === 0,
                    },
                  ];

                  const seedRows = [
                    {
                      label: '전체 씨앗 판매',
                      img: cdn('/img/farmer/island/tomato_seed.png'),
                      revenue: seedRevenue,
                      sub: `씨앗 ${Math.floor(simulationResult.totalSeeds)}개`,
                      dim: seedRevenue === 0,
                    },
                    {
                      label: '플로리스트',
                      img: cdn('/img/farmer/florist/flower_dew.png'),
                      revenue: simulationResult.floristRevenue,
                      sub: simulationResult.floristIntroEffect > 0 ? `이슬 ${simulationResult.dailyDew.toFixed(1)}개` : '플로리스트 없음',
                      dim: simulationResult.floristIntroEffect === 0,
                    },
                    {
                      label: '바리스타',
                      img: cdn('/img/farmer/barista/coffee_powder.png'),
                      revenue: baristaRevenue,
                      sub: '직접 입력',
                      dim: baristaRevenue === 0,
                    },
                  ];

                  const rows = revenueMode === 'cooking' ? cookingRows : seedRows;

                  return (
                    <>
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="font-black font-mono text-4xl md:text-5xl tracking-tight">
                          {displayRevenue.toLocaleString('ko-KR')}
                        </span>
                        <CoinIcon size={15} />
                      </div>
                      <div className="pt-3 border-t border-white/20 space-y-1.5">
                        {rows.map(({ label, img, revenue, sub, dim }) => (
                          <div key={label} className={`flex items-center justify-between text-[11px] ${dim ? 'opacity-40' : ''}`}>
                            <span className="flex items-center gap-1.5 text-white/70">
                              <img src={img} alt={label} width={14} height={14} className="object-contain [image-rendering:pixelated]" />
                              {label}
                            </span>
                            <span className="flex items-center gap-1.5 font-mono text-white">
                              {sub && <span className="text-[9px] text-white/40 mr-1">{sub}</span>}
                              {Math.round(revenue).toLocaleString()}
                              <CoinIcon size={9} />
                              <span className="text-white/40 text-[10px] w-8 text-right">{pct(revenue)}</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  );
                })()}
                <p className="text-[10px] text-white/50 mt-2">
                  * 부재료 비용 미차감됨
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
                    <div className="text-[9px] text-yellow-700 dark:text-yellow-300">
                      {goldenFoodName ? '황금 요리 반영' : '수익 미반영'}
                    </div>
                  </div>
                )}

                {/* 향기로운 이슬 */}
                {simulationResult.dailyDew > 0 && (
                  <div className="bg-sky-500/10 p-3 rounded-xl border border-sky-500/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img src={cdn("/img/farmer/florist/flower_dew.png")} alt="향기로운 이슬" width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                      <div className="text-left flex flex-col gap-0.5">
                        <div className="text-[10px] text-sky-700 dark:text-sky-300">향기로운 이슬</div>
                        <div className="font-bold text-sky-700 dark:text-sky-300 font-mono text-sm leading-tight">
                          {simulationResult.dailyDew.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
                        </div>
                        <div className="text-[9px] text-sky-600/70 dark:text-sky-400/70">
                          확률 {(simulationResult.dewRate * 100).toFixed(1)}%
                        </div>
                      </div>
                    </div>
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

            {/* 예상 가공 아이템 */}
            {(goldenFoodName || simulationResult.dailySeeds > 0 || simulationResult.floristRevenue > 0 || baristaRevenue > 0) && (
              <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
                <h3 className="text-base font-semibold text-foreground mb-4">예상 가공 아이템</h3>

                <div className="grid grid-cols-2 gap-3">

                  {/* 황금 요리 */}
                  {goldenFoodName && simulationResult.goldenFoodCount > 0 && (() => {
                    const item = FOOD_ITEMS.find(f => f.name === goldenFoodName);
                    if (!item) return null;
                    return (
                      <div className="bg-amber-500/10 p-3 rounded-xl border border-amber-500/30 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <img src={toGoldImage(item.image)} alt={item.name} width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                          <div className="text-left flex flex-col gap-0.5">
                            <div className="text-[10px] text-amber-700 dark:text-amber-300">
                              <span className="font-bold">황금</span> {item.name}
                            </div>
                            <div className="font-bold text-amber-700 dark:text-amber-300 font-mono text-sm leading-tight">
                              {simulationResult.goldenFoodCount.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-amber-700 dark:text-amber-300 font-mono text-sm">
                            +{Math.floor(simulationResult.goldenFoodRevenue).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* 커피 */}
                  {baristaRevenue > 0 && (
                    <div className="bg-amber-800/10 p-3 rounded-xl border border-amber-800/30 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img src={cdn("/img/farmer/barista/coffee/americano.png")} alt="커피" width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                        <div className="text-left flex flex-col gap-0.5">
                          <div className="text-[10px] text-amber-800 dark:text-amber-300">커피</div>
                          <div className="font-bold text-amber-800 dark:text-amber-300 font-mono text-sm leading-tight">
                            {(1 + baristaSkill)}명 손님
                          </div>
                          <div className="text-[9px] text-amber-700/70 dark:text-amber-400/70">
                            {coffeeTray > 0 ? [2, 3, 4, 5, 6][coffeeTray - 1] : 1}잔씩
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-amber-800 dark:text-amber-300 font-mono text-sm">
                          +{Math.round(baristaRevenue).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 등급별 꽃 (3열) */}
                  {simulationResult.dailySeeds > 0 && (
                    <div className="col-span-2 grid grid-cols-3 gap-3">
                      {PRODUCT_GRADE_LABEL.map((label, g) => (
                        <div key={label} className="bg-pink-500/10 p-3 rounded-xl border border-pink-500/30 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <img src={FLOWER_GRADE_IMAGE[g]} alt={`${label} 꽃`} width={28} height={28} className="object-contain [image-rendering:pixelated] shrink-0" />
                            <div className="text-left flex flex-col gap-0.5">
                              <div className="text-[10px] text-pink-700 dark:text-pink-300">{label} 꽃</div>
                              <div className="font-bold text-pink-700 dark:text-pink-300 font-mono text-sm leading-tight">
                                {simulationResult.dailyFlowersByGrade[g].toLocaleString(undefined, { maximumFractionDigits: 1 })}개
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 향장품 */}
                  {simulationResult.floristRevenue > 0 && (
                    <div className="bg-pink-500/10 p-3 rounded-xl border border-pink-500/30 col-span-2 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="flex -space-x-1.5">
                            {PRODUCT_GRADE_IMAGE.map((img, g) => (
                              <img key={g} src={img} alt={`${PRODUCT_GRADE_LABEL[g]} 향장품`} width={26} height={26} className="object-contain [image-rendering:pixelated]" />
                            ))}
                          </div>
                          <div className="text-left flex flex-col gap-0.5">
                            <div className="text-[10px] text-pink-700 dark:text-pink-300">플로리스트 향장품 (평균)</div>
                            <div className="text-[9px] text-pink-600/70 dark:text-pink-400/70">
                              이슬 {simulationResult.dailyDew.toFixed(1)}개 · 씨앗 {simulationResult.dailySeeds.toFixed(1)}개
                              {simulationResult.beautyPeakEffect > 0 && (
                                <> · 판매가 +{(simulationResult.beautyPeakEffect * 100).toFixed(0)}%</>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-pink-700 dark:text-pink-300 font-mono text-sm">
                            +{Math.floor(simulationResult.floristRevenue).toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-pink-500/20">
                        {PRODUCT_GRADE_LABEL.map((label, g) => (
                          <div key={label} className="text-center bg-pink-500/5 rounded-md py-1 flex flex-col items-center gap-0.5">
                            <img src={PRODUCT_GRADE_IMAGE[g]} alt={label} width={20} height={20} className="object-contain [image-rendering:pixelated]" />
                            <div className="text-[9px] text-pink-600/70 dark:text-pink-400/70">{label}</div>
                            <div className="font-bold text-pink-700 dark:text-pink-300 font-mono text-xs">
                              {simulationResult.productsByGrade[g].toLocaleString(undefined, { maximumFractionDigits: 1 })}개
                            </div>
                            <div className="text-[9px] text-pink-600/70 dark:text-pink-400/70">
                              꽃 {simulationResult.dailyFlowersByGrade[g].toLocaleString(undefined, { maximumFractionDigits: 1 })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              </section>
            )}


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
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <a
              href="https://wiki.ddingtycoon.kr/ko/categories/%EC%9E%AC%EB%B0%B0-2377c8e6"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground border border-border px-2 py-1 rounded-full hover:border-foreground hover:text-foreground transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              공식 문서로 이동
            </a>
            <span className="text-[10px] text-muted-foreground/70 font-mono">최근 반영 2026-11-06</span>
          </div>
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

"use client";

import { DropletIcon, HammerIcon, TrendingUp, ChevronDown, ChevronUp } from 'lucide-react';
import { CoinIcon } from '@/shared/components/coin-icon';
import { Label } from '@/shared/ui/label';
import { SliderInput } from '@/features/(miner)/miner/guide/ui/SliderInput';
import { FISHER_SKILL_DATA } from '@/lib/data/fisher_info';
import { ALL_DATA } from '@/lib/data/sageInfo';
import { useFisherSimulator } from '../hooks/useFisherSimulator';
import Image from 'next/image';

// 데이터와 이미지를 하나로 통합 (원본 UI에 맞게 label, name 분리)
const SKILL_META = [
  { key: 'deepSea', category: 'fish', label: '심해 채집꾼', name: '심해 채집꾼', desc: '어패류 추가 드롭 확률 증가', image: '/img/fisher/expert/o3.png', data: FISHER_SKILL_DATA.DEEP_SEA, unit: '%', color: 'text-blue-600 dark:text-blue-400', max: 5 },
  { key: 'clamRefill', category: 'fish', label: '조개 무한리필', name: '조개 무한리필', desc: '조개 등장 확률 증가', image: '/img/fisher/expert/clam_refill.png', data: FISHER_SKILL_DATA.CLAM_REFILL, unit: '%', color: 'text-cyan-600 dark:text-cyan-400', max: 10 },
  { key: 'starStar', category: 'fish', label: '별별별!', name: '별별별!', desc: '3성 어패류 확률 증가', image: '/img/fisher/expert/star_star.png', data: FISHER_SKILL_DATA.STAR_STAR, unit: '%', color: 'text-yellow-600 dark:text-yellow-400', max: 6 },
  { key: 'craftPrice', category: 'craft', label: '조개 좀 사조개 (공예)', name: '조개 좀 사조개', desc: '공예품 판매가 증가', image: '/img/fisher/expert/craft_price.png', data: FISHER_SKILL_DATA.CRAFT_PRICE, unit: '%', color: 'text-orange-600 dark:text-orange-400', max: 8 },
  { key: 'alchemyPrice', category: 'craft', label: '프리미엄 한정가 (연금)', name: '프리미엄 한정가', desc: '연금품 판매가 증가', image: '/img/fisher/expert/alchemy_price.png', data: FISHER_SKILL_DATA.ALCHEMY_PRICE, unit: '%', color: 'text-purple-600 dark:text-purple-400', max: 8 },
  { key: 'timeReduction', category: 'craft', label: '물 흐르듯 술술 (시간)', name: '물 흐르듯 술술', desc: '제작 시간 단축', image: '/img/fisher/expert/time_reduction.png', data: FISHER_SKILL_DATA.TIME_REDUCTION, unit: '%', color: 'text-emerald-600 dark:text-emerald-400', max: 5 },
] as const;

export function FisherSettingClient() {
  const {
    deepSea, clamRefill, starStar, craftPrice, alchemyPrice, timeReduction, 
    rodStage, 
    updateConfig, setIsSimulated, isStatExpanded, setIsStatExpanded, simulationResult
  } = useFisherSimulator();

  // 스킬 레벨에 쉽게 접근하기 위한 매핑 객체
  const levels: Record<string, number> = { deepSea, clamRefill, starStar, craftPrice, alchemyPrice, timeReduction };

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* 좌측: 설정 영역 */}
          <div className="lg:col-span-5 space-y-4">
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <h2 className="text-lg font-bold text-foreground mb-5">설정 및 스펙 입력</h2>
              
              <div className="space-y-4">
                <div className="border border-border rounded-xl overflow-hidden transition-all duration-300">
                   <button
                    className="w-full bg-muted/50 p-4 flex justify-between items-center hover:bg-muted"
                    onClick={() => setIsStatExpanded(!isStatExpanded)}
                  >
                    <span className="text-sm font-semibold flex items-center gap-1.5">내 스탯 & 장비 세팅</span>
                    {isStatExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>

                  {isStatExpanded && (
                    <div className="py-4 px-6 space-y-5">
                      <div className="space-y-5 p-4 rounded-xl bg-secondary/30 border border-border">
                        <div className="text-sm font-bold text-muted-foreground mb-2 flex items-center gap-1"><DropletIcon className="w-3.5 h-3.5"/> 어획 스킬</div>
                        {SKILL_META.filter(s => s.category === 'fish').map(skill => (
                          <SliderInput 
                            key={skill.key} 
                            label={skill.label} 
                            value={levels[skill.key]} 
                            setter={(v) => updateConfig(skill.key as any, v)} 
                            max={skill.max} 
                            icon={<img src={skill.image} alt="" className="w-4 h-4 object-contain" />} 
                          />
                        ))}

                        <div className="text-sm font-bold text-muted-foreground mt-6 mb-2 flex items-center gap-1"><HammerIcon className="w-3.5 h-3.5"/> 가공 스킬</div>
                        {SKILL_META.filter(s => s.category === 'craft').map(skill => (
                          <SliderInput 
                            key={skill.key} 
                            label={skill.label} 
                            value={levels[skill.key]} 
                            setter={(v) => updateConfig(skill.key as any, v)} 
                            max={skill.max} 
                            icon={<img src={skill.image} alt="" className="w-4 h-4 object-contain" />} 
                          />
                        ))}
                      </div>

                      <div className="space-y-4 pt-1">
                        <div className="space-y-1.5">
                          <Label className="text-sm font-semibold text-foreground">세이지 낚싯대 강화 단계</Label>
                          <select
                            value={rodStage}
                            onChange={(e) => updateConfig('rodStage', Number(e.target.value))}
                            className="w-full h-9 px-3 rounded-md text-sm bg-card border border-border text-foreground focus:ring-2 focus:ring-blue-500 outline-none"
                          >
                            <option value="0">장착 안함 / 0강 (기본 스탯)</option>
                            {ALL_DATA.fishing.map((tool: any) => (
                              <option key={tool.lv} value={tool.lv}>{tool.lv}강 (어패류 기본 {tool.shellDrop}개)</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

              </div>
            </section>
          </div>

          {/* 우측: 계산 결과 영역 */}
          <div className="lg:col-span-7">
            {/* 스킬 설명 개선된 UI */}
            <section className="bg-card p-5 rounded-2xl shadow-sm border border-border">
              <h2 className="text-base font-bold text-foreground mb-4">스킬 상세 정보</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {SKILL_META.map((skill) => {
                  const level = levels[skill.key];
                  const currentEffect = level > 0 ? skill.data[level - 1].effect : null;
                  const next = level < skill.data.length ? skill.data[level] : null;
                  const isActive = level > 0;

                  return (
                    <div 
                      key={skill.key} 
                      className={`p-4 rounded-xl flex flex-col justify-between transition-colors ${
                        isActive 
                          ? 'bg-background border border-border shadow-sm' 
                          : 'bg-muted/30 border border-dashed border-border/70'
                      }`}
                    >
                      {/* 상단: 아이콘 및 타이틀 */}
                      <div className="flex items-start gap-3 mb-3">
                        <div className={`shrink-0 p-1.5 rounded-lg border ${isActive ? 'bg-secondary/50 border-border' : 'bg-background border-border/50 shadow-sm'}`}>
                          <img src={skill.image} alt={skill.name} className={`w-6 h-6 object-contain ${isActive ? '' : 'opacity-70 grayscale-[20%]'}`} />
                        </div>
                        <div className="flex-1 min-w-0 pt-0.5">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="text-sm font-bold text-foreground truncate">{skill.name}</span>
                            {currentEffect !== null ? (
                            <span className={`font-mono font-bold text-sm ${skill.color}`}>+{currentEffect}{skill.unit}</span>
                          ) : (
                            <span className="text-[11px] font-medium text-muted-foreground">미적용</span>
                          )}
                          </div>
                          <div className="text-xs text-muted-foreground leading-tight">{skill.desc}</div>
                        </div>
                      </div>

                      {/* 하단: 효과 및 다음 레벨 정보 */}
                      <div className="pt-3 border-t border-border/60">
                                                {next ? (
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-semibold text-muted-foreground flex items-center gap-1">
                              <TrendingUp className="w-3 h-3" /> 다음 레벨 필요
                            </span>
                            <div className="flex items-center gap-1">
                              <span className="flex items-center gap-0.5 text-[10px] font-mono bg-yellow-50 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-300 px-1.5 py-0.5 rounded border border-yellow-200 dark:border-yellow-800 font-bold">
                                <CoinIcon size={10} />{next.gold.toLocaleString()}
                              </span>
                              <span className="flex items-center gap-0.5 text-[10px] font-mono bg-purple-50 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300 px-1.5 py-0.5 rounded border border-purple-200 dark:border-purple-800 font-bold">
                                <img src="/img/shared/ability_stone.png" alt="" className="w-3 h-3 object-contain [image-rendering:pixelated]" />{next.stone.toLocaleString()}
                              </span>
                              <span className="flex items-center gap-0.5 text-[10px] font-mono bg-blue-50 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 px-1.5 py-0.5 rounded border border-blue-200 dark:border-blue-800 font-bold">
                                <img src="/img/shared/skill_arc.png" alt="" className="w-3 h-3 object-contain [image-rendering:pixelated]" />{next.point.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="flex justify-end">
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 border border-emerald-200 dark:bg-emerald-900/50 dark:text-emerald-300 dark:border-emerald-800 px-2 py-0.5 rounded">
                              ✓ MAX LEVEL 달성
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
            
            <div className="space-y-4 animate-fade-in mt-4">
              {/* 스킬 투자 비용 */}
              <section className="bg-card p-5 rounded-2xl border border-border shadow-sm">
                <h3 className="text-base font-semibold text-foreground mb-4">스킬 투자 비용</h3>
                <div className="grid grid-cols-3 gap-3">
                  <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900">
                    <CoinIcon size={15} className="inline-block mb-0.5"/>
                    <span className="text-xs font-medium text-muted-foreground">골드</span>
                    <span className="font-bold text-sm text-yellow-700 dark:text-yellow-400">{simulationResult.totalSkillGold.toLocaleString()}</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900">
                    <Image src="/img/shared/ability_stone.png" alt="어빌리티스톤" width={20} height={20} className="object-contain" />
                    <span className="text-xs font-medium text-muted-foreground">어빌리티스톤</span>
                    <span className="font-bold text-sm text-purple-700 dark:text-purple-400">{simulationResult.totalSkillStone.toLocaleString()}</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900">
                    <Image src="/img/shared/skill_arc.png" alt="스킬포인트" width={20} height={20} className="object-contain" />
                    <span className="text-xs font-medium text-muted-foreground">스킬포인트</span>
                    <span className="font-bold text-sm text-blue-700 dark:text-blue-400">{simulationResult.totalSkillPoint.toLocaleString()}</span>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
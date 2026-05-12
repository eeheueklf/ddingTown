"use client";

import { DropletIcon, HammerIcon, TrendingUp, ChevronDown, ChevronUp, CoinsIcon, GemIcon, ZapIcon } from 'lucide-react';
import { Label } from '@/shared/ui/label';
import { SliderInput } from '@/features/(miner)/miner/guide/ui/SliderInput';
import { FISHER_SKILL_DATA, FISHER_TOOL_DATA } from '@/lib/data/fisher_info';
import { useFisherSimulator } from '../hooks/useFisherSimulator';

// 데이터와 이미지를 하나로 통합 (원본 UI에 맞게 label, name 분리)
const SKILL_META = [
  { key: 'deepSea', category: 'fish', label: '심해 채집꾼', name: '심해 채집꾼', desc: '어패류 추가 드롭 확률 증가', image: '/img/fisher/expert/o3.png', data: FISHER_SKILL_DATA.DEEP_SEA, unit: '%', color: 'text-blue-500', max: 5 },
  { key: 'clamRefill', category: 'fish', label: '조개 무한리필', name: '조개 무한리필', desc: '조개 등장 확률 증가', image: '/img/fisher/expert/clam_refill.png', data: FISHER_SKILL_DATA.CLAM_REFILL, unit: '%', color: 'text-cyan-500', max: 10 },
  { key: 'starStar', category: 'fish', label: '별별별!', name: '별별별!', desc: '3성 어패류 확률 증가', image: '/img/fisher/expert/star_star.png', data: FISHER_SKILL_DATA.STAR_STAR, unit: '%', color: 'text-yellow-500', max: 6 },
  { key: 'craftPrice', category: 'craft', label: '조개 좀 사조개 (공예)', name: '조개 좀 사조개', desc: '공예품 판매가 증가', image: '/img/fisher/expert/craft_price.png', data: FISHER_SKILL_DATA.CRAFT_PRICE, unit: '%', color: 'text-orange-500', max: 8 },
  { key: 'alchemyPrice', category: 'craft', label: '프리미엄 한정가 (연금)', name: '프리미엄 한정가', desc: '연금품 판매가 증가', image: '/img/fisher/expert/alchemy_price.png', data: FISHER_SKILL_DATA.ALCHEMY_PRICE, unit: '%', color: 'text-purple-500', max: 8 },
  { key: 'timeReduction', category: 'craft', label: '물 흐르듯 술술 (시간)', name: '물 흐르듯 술술', desc: '제작 시간 단축', image: '/img/fisher/expert/time_reduction.png', data: FISHER_SKILL_DATA.TIME_REDUCTION, unit: '%', color: 'text-emerald-500', max: 5 },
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
        
        <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5">
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Fisher Setting</span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground mt-1">
            해양 전문가 수익 시뮬레이터
          </h1>
          <p className="text-muted-foreground text-xs mt-1">
            설정한 레벨은 브라우저에 자동 저장되며, 예상 수익을 즉시 계산합니다.
          </p>
        </header>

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
                        <div className="text-xs font-bold text-muted-foreground mb-2 flex items-center gap-1"><DropletIcon className="w-3 h-3"/> 어획 스킬</div>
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

                        <div className="text-xs font-bold text-muted-foreground mt-6 mb-2 flex items-center gap-1"><HammerIcon className="w-3 h-3"/> 가공 스킬</div>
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
                          <Label className="text-xs text-muted-foreground">세이지 낚싯대 강화 단계</Label>
                          <select
                            value={rodStage}
                            onChange={(e) => updateConfig('rodStage', Number(e.target.value))}
                            className="w-full h-9 px-3 rounded-md text-sm bg-card border border-border text-foreground"
                          >
                            <option value="0">장착 안함 / 0강 (기본 스탯)</option>
                            {FISHER_TOOL_DATA.map((tool) => (
                              <option key={tool.lv} value={tool.lv}>{tool.lv}강 (어패류 기본 {tool.shellfishDrop}개)</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setIsSimulated(true)}
                  className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  <TrendingUp className="h-4 w-4" /> 결과 확인하기
                </button>
              </div>
            </section>
          </div>

          {/* 우측: 계산 결과 영역 */}
          <div className="lg:col-span-7">
            {/* 스킬 설명 */}
            <section className="bg-card p-5 rounded-2xl shadow-sm border border-border">
              <h2 className="text-sm font-bold text-foreground mb-4">스킬 설명</h2>
              <div className="space-y-2">
                {SKILL_META.map((skill) => {
                  const level = levels[skill.key];
                  const currentEffect = level > 0 ? skill.data[level - 1].effect : null;
                  const next = level < skill.data.length ? skill.data[level] : null;
                  return (
                    <div key={skill.key} className="p-3 rounded-xl bg-secondary/30 border border-border space-y-2">
                      <div className="flex items-center gap-3">
                        <div className="shrink-0"><img src={skill.image} alt={skill.name} className="w-6 h-6 object-contain" /></div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-semibold text-foreground">{skill.name}</div>
                          <div className="text-[11px] text-foreground/60">{skill.desc}</div>
                        </div>
                        <div className="shrink-0 text-right">
                          {currentEffect !== null ? (
                            <span className={`font-mono font-bold text-sm ${skill.color}`}>+{currentEffect}{skill.unit}</span>
                          ) : (
                            <span className="text-xs text-foreground/50">0</span>
                          )}
                          <div className="text-[10px] text-foreground/50">Lv.{level}/{skill.data.length}</div>
                        </div>
                      </div>
                      {next ? (
                        <div className="flex items-center gap-1.5 pt-1.5 border-t border-border">
                          <span className="text-[10px] text-foreground/50 mr-1">다음 레벨</span>
                          <span className="flex items-center gap-0.5 text-[10px] font-mono bg-yellow-100 dark:bg-yellow-900/60 text-yellow-800 dark:text-yellow-300 px-1.5 py-0.5 rounded-md font-semibold">
                            <CoinsIcon className="w-3 h-3" />{next.gold.toLocaleString()}
                          </span>
                          <span className="flex items-center gap-0.5 text-[10px] font-mono bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-300 px-1.5 py-0.5 rounded-md font-semibold">
                            <GemIcon className="w-3 h-3" />{next.stone.toLocaleString()}
                          </span>
                          <span className="flex items-center gap-0.5 text-[10px] font-mono bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300 px-1.5 py-0.5 rounded-md font-semibold">
                            <ZapIcon className="w-3 h-3" />{next.point.toLocaleString()}
                          </span>
                        </div>
                      ) : (
                        <div className="pt-1.5 border-t border-border">
                          <span className="text-[10px] text-foreground/50">최대 레벨</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
            
            <div className="space-y-4 animate-fade-in mt-4">
              {/* 스킬 투자 비용 */}
              <section className="bg-card p-5 rounded-2xl border border-border shadow-sm">
                <h3 className="text-sm font-semibold text-foreground mb-4">스킬 투자 비용</h3>
                <div className="grid grid-cols-3 gap-3">
                  <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900">
                    <CoinsIcon className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                    <span className="text-[10px] text-muted-foreground">골드</span>
                    <span className="font-mono font-bold text-sm text-yellow-700 dark:text-yellow-400">{simulationResult.totalSkillGold.toLocaleString()}</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900">
                    <GemIcon className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <span className="text-[10px] text-muted-foreground">어빌리티스톤</span>
                    <span className="font-mono font-bold text-sm text-purple-700 dark:text-purple-400">{simulationResult.totalSkillStone.toLocaleString()}</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900">
                    <ZapIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-[10px] text-muted-foreground">스킬포인트</span>
                    <span className="font-mono font-bold text-sm text-blue-700 dark:text-blue-400">{simulationResult.totalSkillPoint.toLocaleString()}</span>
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
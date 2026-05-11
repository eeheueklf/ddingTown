"use client";

import { DropletIcon, Sparkles, HammerIcon, FlaskConicalIcon, ClockIcon, TrendingUp, ChevronDown, ChevronUp } from 'lucide-react';
import { Label } from '@/shared/ui/label';
import { useMarineSimulator } from '../hooks/useMarineSimulator';
import { SliderInput } from '@/features/(miner)/miner/guide/ui/SliderInput';
import { MARINE_TOOL_DATA } from '@/lib/data/fisher_info';

export function MarineGuideClient() {
  const {
    deepSea, clamRefill, starStar, craftPrice, alchemyPrice, timeReduction, 
    rodStage, stamina, ownedGold, ownedStones,
    updateConfig, isSimulated, setIsSimulated, isStatExpanded, setIsStatExpanded, simulationResult
  } = useMarineSimulator();

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5">
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Marine Guide</span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground mt-1">
            해양 전문가 수익 시뮬레이터
          </h1>
          <p className="text-muted-foreground text-xs mt-1">
            설정한 레벨은 브라우저에 자동 저장되며, 예상 수익을 즉시 계산합니다.
          </p>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          
          {/* 좌측: 설정 영역 */}
          <div className="xl:col-span-5 space-y-4">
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
                      <div className="space-y-4 p-4 rounded-xl bg-muted/50 border border-border">
                        <div className="text-xs font-bold text-muted-foreground mb-2 flex items-center gap-1"><DropletIcon className="w-3 h-3"/> 어획 스킬</div>
                        <SliderInput label="심해 채집꾼" value={deepSea} setter={(v) => updateConfig('deepSea', v)} max={5} icon={<DropletIcon className="w-4 h-4 text-blue-500" />} />
                        <SliderInput label="조개 무한리필" value={clamRefill} setter={(v) => updateConfig('clamRefill', v)} max={10} icon={<DropletIcon className="w-4 h-4 text-cyan-400" />} />
                        <SliderInput label="별별별!" value={starStar} setter={(v) => updateConfig('starStar', v)} max={6} icon={<Sparkles className="w-4 h-4 text-yellow-400" />} />
                        
                        <div className="text-xs font-bold text-muted-foreground mt-6 mb-2 flex items-center gap-1"><HammerIcon className="w-3 h-3"/> 가공 스킬</div>
                        <SliderInput label="조개 좀 사조개 (공예)" value={craftPrice} setter={(v) => updateConfig('craftPrice', v)} max={8} icon={<HammerIcon className="w-4 h-4 text-orange-400" />} />
                        <SliderInput label="프리미엄 한정가 (연금)" value={alchemyPrice} setter={(v) => updateConfig('alchemyPrice', v)} max={8} icon={<FlaskConicalIcon className="w-4 h-4 text-purple-400" />} />
                        <SliderInput label="물 흐르듯 술술 (시간)" value={timeReduction} setter={(v) => updateConfig('timeReduction', v)} max={5} icon={<ClockIcon className="w-4 h-4 text-emerald-400" />} />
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
                            {MARINE_TOOL_DATA.map((tool) => (
                              <option key={tool.lv} value={tool.lv}>{tool.lv}강 (어패류 기본 {tool.shellfishDrop}개)</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-2 mt-4">
                          <div className="flex items-center justify-between">
                            <Label className="text-xs text-muted-foreground">오늘 소모할 총 스태미너</Label>
                            {/* <span className="text-xs font-bold font-mono bg-muted px-2 py-0.5 rounded-md">{stamina.toLocaleString()}</span> */}
                          </div>
                          <input
                            type="range" min="3000" max="8000" step="100" value={stamina}
                            onChange={(e) => updateConfig('stamina', Number(e.target.value))}
                            className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-blue-600 bg-muted"
                          />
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
          <div className="xl:col-span-7">
            {isSimulated ? (
              <div className="space-y-4 animate-fade-in">
                
                {/* 수익 창 */}
                <section className="relative overflow-hidden p-6 rounded-2xl shadow-sm border border-blue-400 bg-gradient-to-br from-blue-600 to-blue-800 text-white">
                  <div className="relative flex flex-col gap-5">
                    
                    {/* <div>
                      <h3 className="text-white/80 text-xs font-medium mb-1">1차 원물 상점 바로 판매 시</h3>
                      <div className="flex items-baseline gap-2">
                        <span className="font-medium font-mono text-3xl tracking-tight opacity-80">
                          {Math.floor(simulationResult.rawDailyGold).toLocaleString('ko-KR')} G
                        </span>
                      </div>
                    </div> */}

                    <div className="w-full h-px bg-white/20" />

                    {/* <div>
                      <h3 className="text-yellow-300 text-sm font-bold mb-1 flex items-center gap-1">
                        <Sparkles className="w-4 h-4" /> 2차 전량 가공 후 판매 시 (공예/연금)
                      </h3>
                      <div className="flex items-baseline gap-2">
                        <span className="font-bold font-mono text-4xl md:text-5xl tracking-tight text-yellow-400">
                          {Math.floor(simulationResult.processedDailyGold).toLocaleString('ko-KR')} G
                        </span>
                      </div>
                      <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-4 text-sm text-white/80">
                        <div>
                          <div className="text-[10px] mb-1">공예품 예상 수익</div>
                          <span className="font-mono text-white font-bold">{Math.floor(simulationResult.processedCraftGold).toLocaleString()} G</span>
                        </div>
                        <div>
                          <div className="text-[10px] mb-1">연금품 예상 수익</div>
                          <span className="font-mono text-white font-bold">{Math.floor(simulationResult.processedAlchemyGold).toLocaleString()} G</span>
                        </div>
                      </div>
                    </div> */}
                  </div>
                </section>

                {/* 획득 아이템 및 시간 정보 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <section className="bg-card p-5 rounded-2xl border border-border shadow-sm">
                    <h3 className="text-sm font-semibold text-foreground mb-4">예상 획득 어획물</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground flex items-center gap-1.5"><DropletIcon className="w-3.5 h-3.5"/> 일반 어패류</span>
                        <span className="font-mono font-bold">{simulationResult.normalShellfish.toLocaleString(undefined, { maximumFractionDigits: 1 })}개</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-yellow-600 dark:text-yellow-500 flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5"/> 3성 어패류</span>
                        <span className="font-mono font-bold text-yellow-600 dark:text-yellow-500">{simulationResult.star3Shellfish.toLocaleString(undefined, { maximumFractionDigits: 1 })}개</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-blue-600 dark:text-blue-400 flex items-center gap-1.5"><DropletIcon className="w-3.5 h-3.5"/> 조개</span>
                        <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{simulationResult.expectedClams.toLocaleString(undefined, { maximumFractionDigits: 1 })}개</span>
                      </div>
                    </div>
                  </section>

                  <section className="bg-emerald-50 dark:bg-emerald-950/20 p-5 rounded-2xl border border-emerald-200 dark:border-emerald-900 flex flex-col justify-center">
                    <div className="flex items-center gap-2 mb-3">
                      <ClockIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      <div className="text-sm font-bold text-emerald-800 dark:text-emerald-300">제작 시간 단축 효과</div>
                    </div>
                    <div className="space-y-1">
                      <div className="font-mono text-2xl font-black text-emerald-700 dark:text-emerald-400 tracking-tight">
                        -{simulationResult.timeReductionEffect}% 감소
                      </div>
                      <div className="text-xs text-emerald-600/80 dark:text-emerald-500">
                        {/* 기본 <span className="line-through">{BASE_CRAFT_TIME_MINUTES}분</span> → <span className="font-bold text-emerald-700 dark:text-emerald-400">{simulationResult.finalCraftTimeMins.toFixed(1)}분</span> 소요 */}
                      </div>
                    </div>
                  </section>
                </div>

              </div>
            ) : (
              <div className="h-full min-h-[400px] bg-card rounded-2xl border flex flex-col items-center justify-center gap-3 text-muted-foreground">
                <DropletIcon className="h-10 w-10 opacity-20" />
                <div className="text-center">
                  <p className="text-sm font-medium">분석 대기 중</p>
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
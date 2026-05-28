"use client"

import { Shell, Calculator, Loader2, RotateCcw, ChevronDown, Save, FolderDown } from "lucide-react"
import { useState } from "react"
import { useLocalStorage } from "@/shared/hooks/use-local-storage"
import { STORAGE_KEYS } from "@/lib/config/storage-keys"
import Image from "next/image"

import { ITEM_METADATA, RECIPES } from "@/lib/data/fisher"

import { StackInput } from "@/shared/components/stack-input"
import { Accordion } from "@/shared/components/accordion"
import { CoinIcon } from "@/shared/components/coin-icon"
import { Header } from "./header"

import { calculateBestSeafoodMix } from "../hooks/use-calc-lite"
import { Summary } from "./summary"
import { Outline } from "../../ui/outline"
import { toast } from "sonner"

const INTERMEDIATE_GROUPS = [
  {
    title: "1단계 중간 재료",
    items: [
      { label: "1성 (정수)", list: ["수호의 정수", "파동의 정수", "혼란의 정수", "생명의 정수", "부식의 정수"] },
      { label: "2성 (에센스)", list: ["수호 에센스", "파동 에센스", "혼란 에센스", "생명 에센스", "부식 에센스"] },
      { label: "3성 (엘릭서)", list: ["수호의 엘릭서", "파동의 엘릭서", "혼란의 엘릭서", "생명의 엘릭서", "부식의 엘릭서"] }
    ]
  }
];

export function CalcLiteClient() {
  // UI 상태 관리
  const [isIntermediateExpanded, setIsIntermediateExpanded] = useState(true);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(
    () => Object.fromEntries(INTERMEDIATE_GROUPS.map(g => [g.title, true]))
  );
  const [isSliderExpanded, setIsSliderExpanded] = useState(true);
  const [useStack, setUseStack] = useLocalStorage(STORAGE_KEYS.FISHER_USE_STACK, true);
  const [useSlot, setUseSlot] = useLocalStorage(STORAGE_KEYS.FISHER_USE_SLOT, false);

  const [extractMode, setExtractMode] = useLocalStorage<"all" | "exclude" | "only">(STORAGE_KEYS.FISHER_EXTRACT_MODE, "all");
  const [intermediateInventory, setIntermediateInventory] = useLocalStorage<Record<string, number>>(STORAGE_KEYS.FISHER_INTERMEDIATE_INVENTORY, {});
  const [isCalculating, setIsCalculating] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof calculateBestSeafoodMix> | null>(null);

  const [savedIntermediate, setSavedIntermediate] = useLocalStorage<Record<string, number> | null>(STORAGE_KEYS.FISHER_INTERMEDIATE_INVENTORY_SAVED, null);

  const handleSave = () => {
    setSavedIntermediate(intermediateInventory);
    toast.success("현재 입력값을 브라우저에 저장했습니다.");
  };

  const handleLoad = () => {
    if (!savedIntermediate || Object.keys(savedIntermediate).length === 0) {
      toast.error("저장된 이전 입력값이 없습니다.");
      return;
    }
    setIntermediateInventory(savedIntermediate);
    setResult(null);
    toast.success("이전 저장 값을 성공적으로 불러왔습니다!");
  };

  const hasBackup = !!savedIntermediate && Object.keys(savedIntermediate).length > 0;

  // 💡 추가된 부분: 인벤토리 업데이트 및 초기화 핸들러
  const updateIntermediateInventory = (name: string, amount: number) => {
    setIntermediateInventory(prev => ({ ...prev, [name]: Math.max(0, amount) }));
  };

  const resetIntermediateInventory = () => {
    setIntermediateInventory({});
    setResult(null);
    toast.success("초기화되었습니다")
  };

  // 💡 추가된 부분: 비동기 계산 실행 핸들러
  const runCalculation = () => {
    setIsCalculating(true);

    // 계산 로직이 메인 스레드를 블로킹하기 전에 로딩 UI를 렌더링하기 위해 setTimeout 사용
    setTimeout(() => {
      try {
        const calculatedResult = calculateBestSeafoodMix(intermediateInventory, extractMode);
        setResult(calculatedResult);
      } catch (error) {
        console.error("계산 중 오류가 발생했습니다:", error);
        alert("계산 중 오류가 발생했습니다.");
      } finally {
        setIsCalculating(false);
      }
    }, 50);
  };

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans bg-background">
      <div className="max-w-7xl mx-auto space-y-6">
        <Header />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-4">
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <h2 className="text-lg font-bold text-foreground mb-5">
                기본 설정
              </h2>
              <div className="space-y-4">

                <Accordion
                  title={<>
                    <span className="flex h-2 w-2 rounded-full bg-indigo-600" />
                    탐색 조건
                    {extractMode !== "all" && (
                      <span className={`ml-1 text-[11px] font-bold px-1.5 py-0.5 rounded ${extractMode === "exclude"
                        ? "text-red-600 dark:text-red-400 bg-red-600/10"
                        : "text-violet-600 dark:text-violet-400 bg-violet-600/10"
                        }`}>
                        희석액 {extractMode === "exclude" ? "제외" : "만"}
                      </span>
                    )}
                  </>}
                  isExpanded={isSliderExpanded}
                  onToggle={() => setIsSliderExpanded(v => !v)}
                  contentClassName="py-4 px-6 border-t border-border bg-muted/10"
                >
                  <div className="grid grid-cols-3 gap-2">
                    {([
                      { label: "희석액 포함", value: "all", badge: "✓", badgeColor: "bg-emerald-500" },
                      { label: "희석액 제외", value: "exclude", badge: "✕", badgeColor: "bg-red-500" },
                      { label: "희석액만", value: "only", badge: null, badgeColor: "" },
                    ] as const).map(({ label, value, badge, badgeColor }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setExtractMode(value)}
                        className={`py-2 px-1 rounded-lg text-sm font-bold transition-all border flex flex-col items-center ${extractMode === value
                          ? "bg-blue-800/75 text-white border-blue-400 shadow-md"
                          : "bg-card text-muted-foreground border-border hover:border-indigo-500"
                          }`}
                      >
                        <div className="relative mb-1">
                          <Image
                            src="/img/fisher/t/t3_0star_tonic.png"
                            alt="희석액"
                            width={24}
                            height={24}
                            unoptimized
                            className="object-contain [image-rendering:pixelated]"
                          />
                          {badge && (
                            <span className={`absolute -bottom-1 -right-1 text-[9px] font-black text-white leading-none w-3.5 h-3.5 flex items-center justify-center rounded-full ${badgeColor}`}>
                              {badge}
                            </span>
                          )}
                        </div>
                        {label}
                      </button>
                    ))}
                  </div>
                </Accordion>

                <Accordion
                  title="1단계 중간 재료 입력"
                  isExpanded={isIntermediateExpanded}
                  onToggle={() => setIsIntermediateExpanded(v => !v)}
                  headerClassName="bg-muted/50"
                  contentClassName="py-4 px-6 border-t border-border space-y-5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-0.5">
                      <p className="text-[10px] text-muted-foreground/80">입력 후 계산하기를 눌러주세요</p>
                      <p className="text-[10px] text-muted-foreground">이미지 클릭 <span className="font-semibold">+1셋</span> · 우클릭 <span className="font-semibold">-1셋</span></p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button onClick={resetIntermediateInventory} className="cursor-pointer text-[11px] text-muted-foreground flex items-center gap-1 hover:text-foreground transition-colors" title="입력 수량 전체 초기화">
                        <RotateCcw className="w-3 h-3" /> 초기화
                      </button>
                      <button onClick={handleSave} className="cursor-pointer text-[11px] text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:text-blue-500 transition-colors" title="현재 입력값을 브라우저에 임시 저장">
                        <Save className="w-3 h-3" /> 저장
                      </button>
                      <button
                        onClick={handleLoad}
                        disabled={!hasBackup}
                        className="cursor-pointer text-[11px] text-amber-600 dark:text-amber-400 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 hover:text-amber-500 transition-colors"
                        title="이전에 임시 저장한 입력값 불러오기"
                      >
                        <FolderDown className="w-3 h-3" /> 불러오기
                      </button>
                    </div>
                  </div>

                  {INTERMEDIATE_GROUPS.map((group) => {
                    const isOpen = openGroups[group.title] ?? true;
                    return (
                      <div key={group.title} className="space-y-4">
                        <button
                          type="button"
                          onClick={() => setOpenGroups(prev => ({ ...prev, [group.title]: !isOpen }))}
                          className="w-full flex items-center justify-between border-b border-border pb-1 cursor-pointer"
                        >
                          <h4 className="text-sm font-bold text-foreground/80">{group.title}</h4>
                          <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? "" : "-rotate-90"}`} />
                        </button>
                        {isOpen && group.items.map(({ label, list }) => (
                          <div key={label} className="space-y-2">
                            <div className="grid grid-cols-4 sm:grid-cols-5 gap-1 sm:gap-2">
                              {list.map(name => {
                                const meta = ITEM_METADATA[name as keyof typeof ITEM_METADATA];
                                return (
                                  <div key={name} className="flex flex-col gap-1 items-center">
                                    <button
                                      type="button"
                                      tabIndex={-1}
                                      onClick={() => updateIntermediateInventory(name, (intermediateInventory[name] || 0) + 64)}
                                      onContextMenu={(e) => { e.preventDefault(); updateIntermediateInventory(name, Math.max(0, (intermediateInventory[name] || 0) - 64)); }}
                                      title="좌클릭: +1셋 추가 / 우클릭: -1셋 감소"
                                      className="hover:scale-110 active:scale-95 transition-transform cursor-pointer p-1.5 rounded-lg border border-transparent hover:border-border"
                                    >
                                      {meta?.id && (
                                        <img
                                          src={`/img/fisher/intermeditate/${meta.id}.png`}
                                          alt={name}
                                          className="[image-rendering:pixelated] w-8 h-8 object-contain"
                                        />
                                      )}
                                    </button>
                                    <span className="text-[10px] text-muted-foreground font-medium text-center leading-tight h-6 flex items-center break-keep">
                                      {name.replace(" ", "\n")}
                                    </span>
                                    <StackInput
                                      value={intermediateInventory[name] || 0}
                                      onChange={(val) => updateIntermediateInventory(name, val)}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </Accordion>

              </div>

              <div className="mt-4">
                <button
                  onClick={runCalculation}
                  disabled={isCalculating}
                  className="w-full py-3 px-4 bg-blue-800/75 hover:bg-indigo-900 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-800/20"
                >
                  {isCalculating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      계산 중...
                    </>
                  ) : (
                    <>
                      <Calculator className="w-5 h-5" />
                      최적 조합 계산하기
                    </>
                  )}
                </button>
              </div>
            </section>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-7 space-y-6">
            {result ? (
              <>
                <section className="relative overflow-hidden p-6 rounded-3xl shadow-sm border border-indigo-500/30 bg-gradient-to-br from-indigo-300 to-blue-700 text-white">
                  <div className="absolute inset-0 bg-black/40" />
                  <div className="relative space-y-4">
                    <div>
                      <p className="text-[11px] text-white/50 uppercase tracking-widest font-semibold mb-2">하루 예상 순수익</p>
                      <div className="flex items-baseline gap-2 mb-3">
                        <span className="font-black font-mono text-4xl md:text-5xl tracking-tight">
                          {Math.floor(result.netProfit).toLocaleString('ko-KR')}
                        </span>
                        <CoinIcon size={15} />
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 backdrop-blur-sm">
                          <span className="text-white/60">총 매출</span>
                          <span className="font-mono font-bold">{(result.totalRevenue - result.alchemyBonusRevenue).toLocaleString()}</span>
                          <span className="text-white/50">G</span>
                        </span>
                        {result.alchemyBonusRevenue > 0 && (
                          <>
                            <span className="text-white/30 text-base">+</span>
                            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 backdrop-blur-sm">
                              <span className="text-white/60">연금 스킬</span>
                              <span className="font-mono font-bold text-emerald-300">+{result.alchemyBonusRevenue.toLocaleString()}</span>
                              <span className="text-white/50">G</span>
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="pt-4 border-t border-white/20 grid grid-cols-4 gap-2 text-center">
                      {([1, 2, 3, 0] as const).map((tier) => {
                        const TIER_COLORS: Record<number, string> = { 1: 'text-slate-300', 2: 'text-blue-200', 3: 'text-amber-300', 0: 'text-purple-300' };
                        const tierRevenue = result.tierRevenues[tier] ?? 0;
                        return (
                          <div key={tier} className="space-y-1">
                            <div className="text-[10px] text-white/50">{tier === 0 ? "희석액" : `${tier}성`}</div>
                            <div className={`font-mono text-sm font-bold ${TIER_COLORS[tier]}`}>
                              {tierRevenue > 0 ? tierRevenue.toLocaleString() : <span className="text-white/25">—</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>

                <Outline
                  result={{
                    craftResults: Object.fromEntries(
                      Object.entries(result.combination).flatMap(([name, qty]) => {
                        const recipe = RECIPES.find(r => r.name === name);
                        return recipe && qty > 0 ? [[recipe.id, qty]] : [];
                      })
                    )
                  }}
                  useStack={useStack}
                  onToggleStack={() => setUseStack(v => !v)}
                  useSlot={useSlot}
                  onToggleSlot={() => setUseSlot(v => !v)}
                />
                <Summary
                  result={result}
                  useStack={useStack}
                  onToggleStack={() => setUseStack(v => !v)}
                  useSlot={useSlot}
                  onToggleSlot={() => setUseSlot(v => !v)}
                  intermediateInventory={intermediateInventory}
                />
              </>
            ) : (
              <div className="bg-card border border-border rounded-2xl shadow-sm p-12 h-full min-h-[400px] flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                  <Shell className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-lg font-bold text-foreground">결과 대기 중</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    좌측에서 재료를 입력하고 하단의 <strong className="text-indigo-600 dark:text-indigo-400">계산하기</strong> 버튼을 눌러주세요.
                  </p>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
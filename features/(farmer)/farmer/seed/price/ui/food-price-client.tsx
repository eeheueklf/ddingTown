"use client"

import { useState, useRef, useCallback } from "react"
import { Pencil, Download, Copy, ExternalLink, RefreshCw, Sparkles } from "lucide-react"
import { toPng, toBlob } from "html-to-image"
import { toast } from "sonner"
import { cn } from "@/lib/utils/format"
import { FOOD_ITEMS, FOOD_GRADES, type FoodGrade } from "@/lib/data/farmer_cooking"
import { GOLD_PRICE_MULTIPLIER } from "@/features/(farmer)/farmer/revenue/lib/calculate-farmer-revenue"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/shared/ui/dialog"
import { Button } from "@/shared/ui/button"
import { CoinIcon } from "@/shared/components/coin-icon"
import { MinecraftProfile } from "@/shared/components/minecraft-preview"
import { PriceSyncThanksDialog } from "@/shared/components/price-sync-thanks-dialog"
import { useFoodPrices } from "../hooks/use-food-price"

export const GRADE_COLORS: Record<FoodGrade, { label: string; box: string; hot: string; hotText: string; active: string; activeText: string }> = {
  커먼: {
    label: 'text-slate-500 dark:text-slate-400',
    box: 'from-slate-500/10 to-slate-500/5 dark:from-slate-500/20 dark:to-slate-500/10 border-slate-300/50 dark:border-slate-600/35',
    hot: 'bg-slate-500/[0.08] dark:bg-slate-500/[0.14] border-slate-300/60 dark:border-slate-500/30',
    hotText: 'text-slate-600 dark:text-slate-300',
    active: 'border-slate-400 bg-slate-500/[0.08] dark:border-slate-400/60 dark:bg-slate-500/[0.14]',
    activeText: 'text-slate-700 dark:text-slate-200',
  },
  노멀: {
    label: 'text-green-600 dark:text-green-400',
    box: 'from-green-500/10 to-green-500/5 dark:from-green-500/20 dark:to-green-500/10 border-green-200/50 dark:border-green-500/35',
    hot: 'bg-green-500/[0.08] dark:bg-green-500/[0.14] border-green-200/60 dark:border-green-500/30',
    hotText: 'text-green-600 dark:text-green-400',
    active: 'border-green-500 bg-green-500/[0.08] dark:border-green-400/60 dark:bg-green-500/[0.14]',
    activeText: 'text-green-700 dark:text-green-400',
  },
  레어: {
    label: 'text-blue-600 dark:text-blue-400',
    box: 'from-blue-500/10 to-blue-500/5 dark:from-blue-500/20 dark:to-blue-500/10 border-blue-200/50 dark:border-blue-500/35',
    hot: 'bg-blue-500/[0.08] dark:bg-blue-500/[0.14] border-blue-200/60 dark:border-blue-500/30',
    hotText: 'text-blue-600 dark:text-blue-400',
    active: 'border-blue-500 bg-blue-500/[0.08] dark:border-blue-400/60 dark:bg-blue-500/[0.14]',
    activeText: 'text-blue-700 dark:text-blue-400',
  },
  에픽: {
    label: 'text-purple-600 dark:text-purple-400',
    box: 'from-purple-500/10 to-purple-500/5 dark:from-purple-500/20 dark:to-purple-500/10 border-purple-200/50 dark:border-purple-500/35',
    hot: 'bg-purple-500/[0.08] dark:bg-purple-500/[0.14] border-purple-200/60 dark:border-purple-500/30',
    hotText: 'text-purple-600 dark:text-purple-400',
    active: 'border-purple-500 bg-purple-500/[0.08] dark:border-purple-400/60 dark:bg-purple-500/[0.14]',
    activeText: 'text-purple-700 dark:text-purple-400',
  },
}

function formatBotTime(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const sameDay = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  if (sameDay) return `오늘 ${hh}:${mm} 반영`
  return `${d.getMonth() + 1}.${d.getDate()} ${hh}:${mm} 반영`
}

function formatCyclePeriod(): string {
  const now = new Date()
  const ref = now.getHours() < 3 ? new Date(now.getTime() - 86400000) : now
  const year = ref.getFullYear()
  const month = ref.getMonth()
  const day = ref.getDate()

  let startDay: number
  let endDay: number

  if (day < 3) {
    startDay = 1
    endDay = 3
  } else {
    const periodIndex = Math.floor((day - 3) / 3)
    startDay = 3 + periodIndex * 3
    endDay = startDay + 3
  }

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  let endMonth = month
  if (endDay > daysInMonth) {
    endMonth = (month + 1) % 12
    endDay = 1
  }

  return `${month + 1}월 ${startDay}일 ~ ${endMonth + 1}월 ${endDay}일 오전 3시까지`
}


export function FoodPriceClient() {
  const { prices, reporters, botStat, savePrices, allTimeReporters, allTimeLoading, loadAllTimeReporters, refreshFromSomething, isRefreshing } = useFoodPrices()

  const [draft, setDraft] = useState<Record<string, number>>({})
  const [open, setOpen] = useState(false)
  const [isGolden, setIsGolden] = useState(false)
  const [reporterTab, setReporterTab] = useState<"30d" | "all">("30d")
  const cardRef = useRef<HTMLElement>(null)
  const [isSavingImage, setIsSavingImage] = useState(false)
  const [isCopyingImage, setIsCopyingImage] = useState(false)

  const handleSaveImage = useCallback(async () => {
    if (!cardRef.current || isSavingImage) return
    setIsSavingImage(true)
    try {
      const now = new Date()
      const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2.5,
        style: { transform: "scale(1)", transformOrigin: "top left" },
      })
      const a = document.createElement("a")
      a.download = `요리시세_${dateStr}.png`
      a.href = dataUrl
      a.click()
      toast.success("이미지가 성공적으로 저장되었습니다!")
    } catch (e) {
      console.error("이미지 저장 실패:", e)
      toast.error("이미지 저장에 실패했습니다. 다시 시도해 주세요.")
    } finally {
      setIsSavingImage(false)
    }
  }, [isSavingImage])

  const handleCopyImage = useCallback(async () => {
    if (!cardRef.current || isCopyingImage) return
    if (typeof ClipboardItem === "undefined") {
      toast.error("이 브라우저에서는 클립보드 복사가 지원되지 않습니다.")
      return
    }
    setIsCopyingImage(true)
    try {
      const blob = await toBlob(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2.5,
        style: { transform: "scale(1)", transformOrigin: "top left" },
      })
      if (!blob) throw new Error("Blob 생성 실패")
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })])
      toast.success("이미지가 클립보드에 복사되었습니다!")
    } catch (e) {
      console.error("이미지 복사 실패:", e)
      toast.error("이미지 복사에 실패했습니다. 다시 시도해 주세요.")
    } finally {
      setIsCopyingImage(false)
    }
  }, [isCopyingImage])

  const openDialog = () => {
    setDraft({})
    setOpen(true)
  }

  const handleDraftChange = (name: string, value: string) => {
    const num = parseInt(value.replace(/[^0-9]/g, "")) || 0
    setDraft(prev => ({ ...prev, [name]: num }))
  }

  const handleSave = async () => {
    const overpriced = FOOD_ITEMS.filter(
      item => draft[item.name] !== undefined && draft[item.name] > item.maxPrice
    )
    if (overpriced.length > 0) {
      toast.error(`최고가를 초과한 품목이 있습니다: ${overpriced.map(i => i.name).join(", ")}`)
      return
    }
    const underpriced = FOOD_ITEMS.filter(
      item => draft[item.name] !== undefined && draft[item.name] > 0 && draft[item.name] < item.minPrice
    )
    if (underpriced.length > 0) {
      toast.error(`최저가 미만인 품목이 있습니다: ${underpriced.map(i => i.name).join(", ")}`)
      return
    }
    const success = await savePrices(draft)
    if (success) setOpen(false)
  }

  return (
    <div className="text-foreground font-sans">
      <PriceSyncThanksDialog />
      <div className="max-w-4xl mx-auto space-y-6">

        <div className="flex flex-wrap items-center gap-2 px-1">
          <a
            href="https://wiki.ddingtycoon.kr/ko/articles/%EC%A0%9C%EC%9E%91-%EC%8B%9C%EC%84%A4-804e71dc#%F0%9F%8D%95-%EC%9A%94%EB%A6%AC-%EC%A0%9C%EC%9E%91-%EC%8B%9C%EC%84%A4"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground border border-border px-2 py-1 rounded-full hover:border-foreground hover:text-foreground transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            공식 문서로 이동
          </a>
          <span className="text-[10px] text-muted-foreground/70 font-mono">최근 반영 2026-11-02</span>
          <div className="ml-auto flex items-center gap-1.5 flex-wrap justify-end">
            <div className="inline-flex items-center bg-card/60 backdrop-blur-sm border border-border/60 rounded-lg overflow-hidden">
              <button
                onClick={handleSaveImage}
                disabled={isSavingImage || isCopyingImage}
                title="이미지 저장"
                aria-label="이미지 저장"
                className="flex items-center justify-center w-8 h-8 text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isSavingImage ? (
                  <span className="w-3.5 h-3.5 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
              </button>
              <div className="w-px h-4 bg-border/60" aria-hidden="true" />
              <button
                onClick={handleCopyImage}
                disabled={isSavingImage || isCopyingImage}
                title="이미지 복사"
                aria-label="이미지 복사"
                className="flex items-center justify-center w-8 h-8 text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isCopyingImage ? (
                  <span className="w-3.5 h-3.5 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
            <div className="w-px h-5 bg-border/60 mx-1 hidden sm:block" aria-hidden="true" />
            <Button
              onClick={refreshFromSomething}
              disabled={isRefreshing}
              variant="outline"
              className="gap-1.5 h-8 px-3 border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 dark:border-emerald-500/30 dark:bg-emerald-500/10 rounded-lg text-xs font-semibold shadow-none disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">SomeThing에서 </span>불러오기
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_280px] gap-6 items-start">

          <div className="relative w-full">

            <div className="bg-gradient-to-br from-emerald-500/10 via-green-500/5 to-lime-500/10 dark:from-emerald-950/30 dark:to-green-950/20 p-4 sm:p-6 rounded-3xl border border-border/80 shadow-md">
              <section ref={cardRef} className="bg-[#FAF9F5] dark:bg-[#242432] text-slate-800 dark:text-slate-100 p-4 sm:p-6 rounded-2xl shadow-xl border border-slate-200/50 dark:border-slate-700/50">

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                        요리 시세
                      </h2>
                      <button
                        type="button"
                        onClick={() => setIsGolden(v => !v)}
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-bold transition-all duration-200 cursor-pointer",
                          isGolden
                            ? "bg-amber-400/20 hover:bg-amber-400/30 text-amber-700 dark:bg-amber-400/25 dark:hover:bg-amber-400/35 dark:text-amber-200 border-amber-300/60 dark:border-amber-400/50"
                            : "bg-slate-500/5 hover:bg-slate-500/10 text-slate-500 dark:text-slate-400 border-slate-300/50 dark:border-slate-600/40"
                        )}
                        aria-pressed={isGolden}
                        title="황금 요리"
                      >
                        <Sparkles className="w-3 h-3" />
                        황금
                      </button>
                    </div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {formatCyclePeriod()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      onClick={openDialog}
                      className="gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:bg-emerald-500/20 dark:hover:bg-emerald-500/30 dark:text-emerald-300 border border-emerald-200/30 dark:border-emerald-500/20 rounded-xl transition-all duration-200 font-semibold shadow-xs"
                    >
                      <Pencil className="w-4 h-4" />
                      시세 수정
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {FOOD_GRADES.map((grade) => (
                    <div key={grade} className="flex flex-col">
                      <div className={cn("text-[10px] font-bold tracking-wider mb-2 px-0.5", GRADE_COLORS[grade].label)}>[{grade}]</div>
                      <div className="flex flex-col gap-2">
                        {FOOD_ITEMS.filter(f => f.grade === grade).map(item => {
                          const basePrice = prices[item.name] || 0
                          const price = isGolden ? Math.round(basePrice * GOLD_PRICE_MULTIPLIER) : basePrice
                          const percentage = basePrice > 0 && item.maxPrice > 0
                            ? Math.floor((basePrice / item.maxPrice) * 100)
                            : 0
                          return (
                            <div
                              key={item.name}
                              className={cn(
                                "group flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-colors duration-150 text-center",
                                percentage >= 90
                                  ? GRADE_COLORS[item.grade].hot
                                  : "bg-slate-500/[0.02] dark:bg-white/[0.01] border-slate-200/50 dark:border-slate-700/30 hover:bg-slate-500/[0.04] dark:hover:bg-white/[0.03]"
                              )}
                            >
                              <div className={cn(
                                "w-9 h-9 bg-gradient-to-br rounded-lg flex items-center justify-center shrink-0 border group-hover:scale-105 transition-transform duration-200",
                                GRADE_COLORS[item.grade].box,
                              )}>
                                <img
                                  src={isGolden
                                    ? item.image.replace('/cook_item/', '/cook_item_golden/').replace(/\.png$/, '_gold.png')
                                    : item.image}
                                  alt={item.name}
                                  width={26}
                                  height={26}
                                  className="[image-rendering:pixelated]"
                                />
                              </div>
                              <div className="flex flex-col gap-1 min-w-0 w-full items-center">
                                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-100 leading-tight break-keep">{item.name}</span>
                                <div className="flex items-center gap-1 font-mono tabular-nums flex-wrap justify-center">
                                  {price > 0 ? (
                                    <>
                                      <span className={cn(
                                        "text-xs font-bold",
                                        percentage >= 90 ? GRADE_COLORS[item.grade].hotText : "text-emerald-600 dark:text-emerald-400"
                                      )}>{price.toLocaleString()}</span>
                                      <span className="text-[10px] text-slate-400 dark:text-slate-500">·</span>
                                      <span className={cn(
                                        "text-[10px] font-bold",
                                        percentage >= 90 ? GRADE_COLORS[item.grade].hotText
                                          : percentage >= 75 ? "text-green-600 dark:text-green-400"
                                            : percentage >= 55 ? "text-amber-600 dark:text-amber-400"
                                              : percentage >= 30 ? "text-orange-600 dark:text-orange-400"
                                                : "text-red-600 dark:text-red-400"
                                      )}>{percentage}%</span>
                                    </>
                                  ) : (
                                    <span className="text-xs text-muted-foreground/40">—</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>

          {(botStat || reporters.length > 0) && (
          <div className="space-y-4 sticky top-20">
          {botStat && (
            <section className="p-4 sm:p-5 rounded-3xl border border-border/80 bg-gradient-to-br from-emerald-500/10 via-green-500/5 to-lime-500/10 dark:from-emerald-950/30 dark:to-green-950/20">
              <div className="flex items-center gap-1.5">
                <span className="text-[14px] font-black text-foreground tracking-tight">썸띵</span>
                <span className="w-1 h-1 rounded-full bg-emerald-500/60 shrink-0" aria-hidden="true" />
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-700/80 dark:text-emerald-300/80">Auto Sync</span>
              </div>
              <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 mt-1.5 font-mono tabular-nums">
                {formatBotTime(botStat.lastAt)}
              </p>
            </section>
          )}
          {reporters.length > 0 && (
            <section className="bg-card p-4 sm:p-6 rounded-3xl border border-border/60">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-sm font-extrabold text-foreground flex items-center gap-2">
                  시세 입력자
                </h2>
                <div className="flex text-xs font-semibold rounded-lg overflow-hidden border border-border">
                  <button
                    onClick={() => setReporterTab("30d")}
                    className={`px-2.5 py-1 transition-colors ${reporterTab === "30d" ? "bg-emerald-500 text-white" : "bg-card text-muted-foreground hover:bg-muted"}`}
                  >
                    최근
                  </button>
                  <button
                    onClick={() => { setReporterTab("all"); loadAllTimeReporters(); }}
                    className={`px-2.5 py-1 transition-colors ${reporterTab === "all" ? "bg-emerald-500 text-white" : "bg-card text-muted-foreground hover:bg-muted"}`}
                  >
                    누적
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-3 gap-y-5 gap-x-2">
                {reporterTab === "all" && allTimeLoading ? (
                  <div className="col-span-3 flex justify-center py-4">
                    <span className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : (reporterTab === "30d" ? reporters : allTimeReporters).map((r) => (
                  <div key={r.reporter_id} className="flex flex-col items-center gap-2 group">
                    <div className="relative">
                      <MinecraftProfile avatarId={r.minecraft_id ?? undefined} />
                      <span className="absolute -top-2 -right-2 z-10 min-w-[20px] h-[20px] text-[11px] font-black bg-emerald-500 text-white rounded-full flex items-center justify-center leading-none shadow-sm border-2 border-card">
                        {r.count || 1}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-muted-foreground dark:text-zinc-400 text-center truncate w-full px-1">
                      {r.nickname || r.minecraft_id || "익명"}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
          </div>
          )}

        </div>

        <p className="text-[11px] text-muted-foreground/60 dark:text-muted-foreground/80 text-center leading-relaxed">
          퍼센트(%)는 최고가 대비 현재 시세의 비율입니다. 저장한 시세는 수익 계산기에 반영됩니다.
        </p>

      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[400px] max-h-[80vh] overflow-y-auto">
          <DialogTitle>요리 시세 입력</DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            서버에 업데이트됩니다. (로그인 필요)
          </DialogDescription>

          <div className="py-2">
            {FOOD_GRADES.map(grade => (
              <div key={grade} className="mb-3">
                <div className={cn("text-[10px] font-bold tracking-wider mb-1 px-1", GRADE_COLORS[grade].label)}>
                  [{grade}]
                </div>
                {FOOD_ITEMS.filter(f => f.grade === grade).map(item => (
                  <div key={item.name} className="flex items-center justify-between py-2 px-1 rounded-lg hover:bg-muted/30 transition-colors">
                    <label className="flex items-center gap-3 text-sm font-bold text-foreground">
                      <div className="w-8 h-8 bg-muted/50 rounded-lg flex items-center justify-center shrink-0 border border-border">
                        <img
                          src={item.image}
                          alt={item.name}
                          width={24}
                          height={24}
                          className="[image-rendering:pixelated]"
                        />
                      </div>
                      {item.name}
                    </label>
                    <div className="relative w-28 shrink-0">
                      <input
                        type="text"
                        inputMode="numeric"
                        className="w-full text-right text-sm p-1.5 pr-7 bg-muted/50 border border-border rounded-md focus:ring-2 focus:ring-emerald-500 outline-none font-mono"
                        placeholder={`${item.minPrice}`}
                        value={draft[item.name] ? draft[item.name].toLocaleString() : ""}
                        onChange={e => handleDraftChange(item.name, e.target.value)}
                      />
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground/50 pointer-events-none">
                        <CoinIcon size={14} />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>취소</Button>
            <Button onClick={handleSave}>저장</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

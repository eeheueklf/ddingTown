"use client"

import { useState, useMemo, useRef, useCallback } from "react"
import { TrendingUp, Activity, Pencil, Download, Copy, ExternalLink, RefreshCw } from "lucide-react"
import { toPng, toBlob } from "html-to-image"
import { toast } from "sonner"
import { CoinIcon } from "@/shared/components/coin-icon"
import { CRAFTED_ITEMS, ITEM_IMAGES, BASE_PRICES, MIN_PRICES } from "@/lib/data/fisher_crafts"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/shared/ui/dialog"
import { Button } from "@/shared/ui/button"
import { useCraftPrices } from "../hooks/use-craft-price" // 경로 주의
import { MinecraftProfile } from "@/shared/components/minecraft-preview"
import { PriceSyncThanksDialog } from "@/shared/components/price-sync-thanks-dialog"


function formatUpdateTime(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();

  const toDateKey = (d: Date) =>
    `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

  const todayKey = toDateKey(now);
  const dateKey = toDateKey(date);

  const yesterdayKey = toDateKey(new Date(now.getTime() - 86400000));

  const hhmm = date.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", hour12: true });

  if (dateKey === todayKey) return `오늘 ${hhmm}`;
  if (dateKey === yesterdayKey) return `어제 ${hhmm}`;

  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month}/${day} ${hhmm}`;
}

function formatRelativeTime(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "방금";
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  return `${days}일 전`;
}

export function CraftsPrice() {
  const { prices, updatedAt, reporters, maxPrices30d, botStat, savePrices, isSaving, allTimeReporters, allTimeLoading, loadAllTimeReporters, refreshFromSomething, isRefreshing } = useCraftPrices();
  const [draft, setDraft] = useState<Record<string, number>>({});
  const [open, setOpen] = useState(false);
  const [reporterTab, setReporterTab] = useState<"30d" | "all">("30d");
  const cardRef = useRef<HTMLElement>(null);
  const [isSavingImage, setIsSavingImage] = useState(false);
  const [isCopyingImage, setIsCopyingImage] = useState(false);

  const handleSaveImage = useCallback(async () => {
    if (!cardRef.current || isSavingImage) return;
    setIsSavingImage(true);
    try {
      const now = new Date();
      const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2.5,
        style: { transform: "scale(1)", transformOrigin: "top left" },
      });
      const a = document.createElement("a");
      a.download = `공예품시세_${dateStr}.png`;
      a.href = dataUrl;
      a.click();
      toast.success("이미지가 성공적으로 저장되었습니다!");
    } catch (e) {
      console.error("이미지 저장 실패:", e);
      toast.error("이미지 저장에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setIsSavingImage(false);
    }
  }, [isSavingImage]);

  const handleCopyImage = useCallback(async () => {
    if (!cardRef.current || isCopyingImage) return;
    if (typeof ClipboardItem === "undefined") {
      toast.error("이 브라우저에서는 클립보드 복사가 지원되지 않습니다.");
      return;
    }
    setIsCopyingImage(true);
    try {
      const blob = await toBlob(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2.5,
        style: { transform: "scale(1)", transformOrigin: "top left" },
      });
      if (!blob) throw new Error("Blob 생성 실패");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      toast.success("이미지가 클립보드에 복사되었습니다!");
    } catch (e) {
      console.error("이미지 복사 실패:", e);
      toast.error("이미지 복사에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setIsCopyingImage(false);
    }
  }, [isCopyingImage]);

  const openDialog = () => {
    setDraft({});
    setOpen(true);
  };

  const handleDraftChange = (item: string, value: string) => {
    const num = parseInt(value.replace(/[^0-9]/g, "")) || 0;
    setDraft(prev => ({ ...prev, [item]: num }));
  };

  const handleSave = () => {
    const overpriced = CRAFTED_ITEMS.filter(
      (item: string) => draft[item] !== undefined && draft[item] > BASE_PRICES[item]
    );
    if (overpriced.length > 0) {
      toast.error(`최고가를 초과한 품목이 있습니다: ${overpriced.join(", ")}`);
      return;
    }
    const underpriced = CRAFTED_ITEMS.filter(
      (item: string) => draft[item] !== undefined && MIN_PRICES[item] > 0 && draft[item] < MIN_PRICES[item]
    );
    if (underpriced.length > 0) {
      toast.error(`최저가 미만인 품목이 있습니다: ${underpriced.join(", ")}`);
      return;
    }
    savePrices(draft, { onSuccess: () => setOpen(false) });
  };

  const analysis = useMemo(() => {
    return CRAFTED_ITEMS.map((name: string) => {
      const currentPrice = prices[name] || 0;
      const basePrice = BASE_PRICES[name];
      const percentage = currentPrice > 0 && basePrice > 0
        ? Math.floor((currentPrice / basePrice) * 100)
        : 0;
      const max30d = maxPrices30d[name];
      return { name, currentPrice, percentage, max30d };
    });
  }, [prices, maxPrices30d]);

  return (
    <div className="text-foreground font-sans">
      <PriceSyncThanksDialog />
      <div className="max-w-4xl mx-auto space-y-6">

        <div className="flex flex-wrap items-center gap-2 px-1">
          <a
            href="https://wiki.ddingtycoon.kr/ko/articles/%EC%A0%9C%EC%9E%91-%EC%8B%9C%EC%84%A4-804e71dc#%F0%9F%AA%BC-%ED%95%B4%EC%96%91-%EC%A0%9C%EC%9E%91-%EC%8B%9C%EC%84%A4"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground border border-border px-2 py-1 rounded-full hover:border-foreground hover:text-foreground transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            공식 문서로 이동
          </a>
          <span className="text-[10px] text-muted-foreground/70 font-mono">최근 반영 2026-11-04</span>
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
              className="gap-1.5 h-8 px-3 border-violet-500/30 bg-violet-500/5 hover:bg-violet-500/15 text-violet-700 dark:text-violet-300 dark:border-violet-500/30 dark:bg-violet-500/10 rounded-lg text-xs font-semibold shadow-none disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">SomeThing에서 </span>불러오기
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_280px] gap-6 items-start">

          {/* 그라데이션 배경으로 감싸는 영역 */}
          <div className="relative w-full">
            <div className="bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-pink-500/10 dark:from-indigo-950/30 dark:to-purple-950/20 p-4 sm:p-6 rounded-3xl border border-border/80 shadow-md w-full">
              {/* 공예품 시세 섹션 */}
              <section ref={cardRef} className="bg-[#FAF9F5] dark:bg-[#242432] text-slate-800 dark:text-slate-100 p-4 sm:p-6 rounded-2xl shadow-xl border border-slate-200/50 dark:border-slate-700/50">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div className="space-y-0.5">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      공예품 시세
                    </h2>
                    {updatedAt ? (
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {formatUpdateTime(updatedAt)} 업데이트됨
                      </p>
                    ) : (
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">업데이트 기록 없음</p>
                    )}
                  </div>
                  <Button onClick={openDialog} className="gap-2 shrink-0 bg-violet-500/10 hover:bg-violet-500/20 text-violet-700 dark:bg-violet-500/20 dark:hover:bg-violet-500/30 dark:text-violet-300 border border-violet-200/30 dark:border-violet-500/20 rounded-xl transition-all duration-200 font-semibold shadow-xs">
                    <Pencil className="w-4 h-4" />
                    시세 수정
                  </Button>
                </div>

                <div className="flex flex-col divide-y divide-slate-200/60 dark:divide-slate-700/40">
                  {analysis.map((item) => (
                    <div
                      key={item.name}
                      className={`group grid grid-cols-[1fr_96px] xs:grid-cols-[1fr_64px_96px] gap-2 items-center px-1.5 py-3 sm:px-3 transition-colors duration-150
                      ${item.percentage >= 90 ? "bg-violet-500/[0.04] dark:bg-violet-500/[0.08]" : "hover:bg-slate-500/[0.02] dark:hover:bg-white/[0.01]"}`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-11 h-11 bg-gradient-to-br from-violet-500/10 to-purple-500/5 dark:from-violet-500/20 dark:to-purple-500/10 rounded-xl flex items-center justify-center shrink-0 border border-violet-200/50 dark:border-violet-500/35 group-hover:scale-105 transition-transform duration-200">
                          <img
                            src={ITEM_IMAGES[item.name]}
                            alt={item.name}
                            className="w-7 h-7 [image-rendering:pixelated]"
                            onError={e => (e.currentTarget.style.opacity = "0.3")}
                          />
                        </div>
                        <div className="flex flex-col gap-1.5 justify-center">
                          <span className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-none">{item.name}</span>
                          {item.max30d && (
                            <div
                              className={`flex items-center gap-1 text-[10px] font-medium tabular-nums px-1.5 py-0.5 rounded-md border cursor-help transition-colors w-fit whitespace-nowrap
                              ${item.currentPrice >= item.max30d.price
                                  ? "text-violet-600 dark:text-violet-400 border-violet-500/30 bg-violet-500/8 dark:bg-violet-500/15 hover:bg-violet-500/12 dark:hover:bg-violet-500/20"
                                  : "text-slate-500 dark:text-zinc-400 border-slate-200/80 dark:border-slate-700/50 hover:bg-slate-100/50 dark:hover:bg-white/[0.02]"
                                }`}
                              title="최근 30일 최고 시세"
                            >
                              <TrendingUp className={`w-2.5 h-2.5 ${item.currentPrice >= item.max30d.price ? "opacity-90" : "opacity-75 dark:opacity-85"}`} />
                              <span className={`font-bold ${item.currentPrice >= item.max30d.price ? "text-violet-700 dark:text-violet-300" : "text-slate-600 dark:text-zinc-300"}`}>
                                {item.max30d.price.toLocaleString()}
                              </span>
                              {item.max30d.at && (
                                <>
                                  <span className="opacity-50">·</span>
                                  <span className={`font-normal ${item.currentPrice >= item.max30d.price ? "opacity-85" : "opacity-75 dark:opacity-80"}`}>
                                    {formatRelativeTime(item.max30d.at)}
                                  </span>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="hidden xs:flex justify-end">
                        {item.currentPrice > 0 && (
                          <span className={`text-xs font-bold font-mono ${item.percentage >= 90 ? "text-violet-600 dark:text-violet-400"
                            : item.percentage >= 85 ? "text-emerald-600 dark:text-emerald-400"
                              : item.percentage >= 70 ? "text-amber-600 dark:text-amber-400"
                                : item.percentage >= 40 ? "text-orange-600 dark:text-orange-400"
                                  : "text-red-600 dark:text-red-400"
                            }`}>
                            {item.percentage}%
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 font-mono font-bold text-sm tabular-nums justify-end text-violet-600 dark:text-violet-400">
                        {item.currentPrice > 0 ? item.currentPrice.toLocaleString() : <span className="text-muted-foreground/40">—</span>}
                        <CoinIcon size={14} />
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
            <section className="p-4 sm:p-5 rounded-3xl border border-border/80 bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-pink-500/10 dark:from-indigo-950/30 dark:to-purple-950/20">
              <div className="flex items-center gap-1.5">
                <span className="text-[14px] font-black text-foreground tracking-tight">썸띵</span>
                <span className="w-1 h-1 rounded-full bg-violet-500/60 shrink-0" aria-hidden="true" />
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-violet-700/80 dark:text-violet-300/80">Auto Sync</span>
              </div>
              <p className="text-[11px] font-semibold text-violet-700 dark:text-violet-300 mt-1.5 font-mono tabular-nums">
                {formatUpdateTime(botStat.lastAt)} 반영
              </p>
            </section>
          )}
          {reporters.length > 0 && (
            <section className="bg-card p-4 sm:p-6 rounded-3xl border border-border/60">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-sm font-extrabold text-foreground flex items-center gap-2">
                  💜 시세 입력
                </h2>
                <div className="flex text-xs font-semibold rounded-lg overflow-hidden border border-border">
                  <button
                    onClick={() => setReporterTab("30d")}
                    className={`px-2.5 py-1 transition-colors ${reporterTab === "30d" ? "bg-violet-500 text-white" : "bg-card text-muted-foreground hover:bg-muted"}`}
                  >
                    30일
                  </button>
                  <button
                    onClick={() => { setReporterTab("all"); loadAllTimeReporters(); }}
                    className={`px-2.5 py-1 transition-colors ${reporterTab === "all" ? "bg-violet-500 text-white" : "bg-card text-muted-foreground hover:bg-muted"}`}
                  >
                    누적
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-3 gap-y-5 gap-x-2">
                {reporterTab === "all" && allTimeLoading ? (
                  <div className="col-span-3 flex justify-center py-4">
                    <span className="w-5 h-5 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : (reporterTab === "30d" ? reporters : allTimeReporters).map((r) => (
                  <div key={r.reporter_id} className="flex flex-col items-center gap-2 group">
                    <div className="relative">
                      <MinecraftProfile avatarId={r.minecraft_id ?? undefined} />
                      <span className="absolute -top-2 -right-2 z-10 min-w-[20px] h-[20px] text-[11px] font-black bg-violet-500 text-white rounded-full flex items-center justify-center leading-none shadow-sm border-2 border-card">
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
          퍼센트(%)는 최고가 대비 현재 시세의 비율입니다. 저장한 시세는 제작 계산기에 반영됩니다.
          <br />
          자동 시세는 <a href="https://some-thing.online" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">SomeThing</a>에서 매일 KST 03:00 이후 제공됩니다.
        </p>

      </div>

      {/* 시세 입력 다이얼로그 */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[380px]">
          <DialogTitle className="flex items-center gap-2">
            공예품 시세 입력
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            서버에 업데이트됩니다. (로그인 필요)
          </DialogDescription>

          <div className="space-y-1 py-2">
            {CRAFTED_ITEMS.map((item: string) => (
              <div key={item} className="flex items-center justify-between py-2 px-1 rounded-lg hover:bg-muted/30 transition-colors">
                <label className="flex items-center gap-3 text-sm font-bold text-foreground">
                  <div className="w-8 h-8 bg-muted/50 rounded-lg flex items-center justify-center shrink-0 border border-border">
                    <img
                      src={ITEM_IMAGES[item]}
                      alt={item}
                      className="w-6 h-6 [image-rendering:pixelated]"
                      onError={e => (e.currentTarget.style.display = "none")}
                    />
                  </div>
                  {item}
                </label>
                <div className="relative w-28 shrink-0">
                  <input
                    type="text"
                    inputMode="numeric"
                    className="w-full text-right text-sm p-1.5 pr-7 bg-muted/50 border border-border rounded-md focus:ring-2 focus:ring-amber-500 outline-none font-mono"
                    placeholder="0"
                    value={draft[item] ? draft[item].toLocaleString() : ""}
                    onChange={(e) => handleDraftChange(item, e.target.value)}
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground/50 pointer-events-none">
                    <CoinIcon size={14} />
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={isSaving}>취소</Button>
            <Button onClick={handleSave} disabled={isSaving}>저장</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
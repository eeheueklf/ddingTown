"use client"

import { useState, useMemo } from "react"
import { TrendingUp, Activity, Pencil } from "lucide-react"
import { CoinIcon } from "@/shared/components/coin-icon"
import { CRAFTED_ITEMS, ITEM_IMAGES, BASE_PRICES } from "@/lib/data/fisher_crafts"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/shared/ui/dialog"
import { Button } from "@/shared/ui/button"
import { useCraftPrices } from "../hooks/use-craft-price" // 경로 주의
import { MinecraftProfile } from "@/shared/components/minecraft-preview"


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
  const { prices, updatedAt, reporters, maxPrices30d, savePrices } = useCraftPrices();
  const [draft, setDraft] = useState<Record<string, number>>({});
  const [open, setOpen] = useState(false);

  const openDialog = () => {
    setDraft({});
    setOpen(true);
  };

  const handleDraftChange = (item: string, value: string) => {
    const num = parseInt(value.replace(/[^0-9]/g, "")) || 0;
    setDraft(prev => ({ ...prev, [item]: num }));
  };

  const handleSave = async () => {
    const success = await savePrices(draft);
    if (success) {
      setOpen(false);
    }
  };

  const analysis = useMemo(() => {
    return CRAFTED_ITEMS.map((name: string) => {
      const currentPrice = prices[name] || 0;
      const basePrice = BASE_PRICES[name];
      const percentage = currentPrice > 0 && basePrice > 0
        ? (currentPrice / basePrice) * 100
        : 0;
      const max30d = maxPrices30d[name];
      return { name, currentPrice, percentage, max30d };
    });
  }, [prices, maxPrices30d]);

  return (
    <div className="text-foreground font-sans">
      <div className="max-w-4xl mx-auto space-y-6">

        <div className="grid grid-cols-1 md:grid-cols-[1fr_280px] gap-6 items-start">

          {/* 공예품 시세 섹션 */}
          <section className="bg-card p-4 sm:p-6 rounded-3xl border border-border/60 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div className="space-y-0.5">
                <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                  공예품 시세
                </h2>
                {updatedAt ? (
                  <p className="text-xs font-medium text-muted-foreground/70">
                    {formatUpdateTime(updatedAt)} 업데이트됨
                  </p>
                ) : (
                  <p className="text-xs font-medium text-muted-foreground/70">업데이트 기록 없음</p>
                )}
              </div>
              <Button onClick={openDialog} className="gap-2 shrink-0 bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600 text-white rounded-xl shadow-md shadow-violet-500/20 transition-all duration-200">
                <Pencil className="w-4 h-4" />
                시세 수정
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {analysis.map((item) => (
                <div
                  key={item.name}
                  className={`group flex items-center justify-between px-3 py-2.5 sm:px-4 sm:py-3 rounded-2xl bg-muted/40 dark:bg-white/[0.04] border border-border/60 dark:border-border/80
                    hover:border-violet-400/60 hover:bg-violet-500/[0.06] dark:hover:bg-violet-500/[0.10] hover:shadow-sm hover:shadow-violet-500/10 transition-all duration-200
                    ${item.percentage >= 90 && "border-violet-400/60 bg-violet-500/[0.06] dark:bg-violet-500/[0.12] shadow-violet-500/10"}`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 bg-gradient-to-br from-violet-500/10 to-purple-500/5 dark:from-violet-500/20 dark:to-purple-500/10 rounded-xl flex items-center justify-center shrink-0 border border-violet-200/50 dark:border-violet-500/35 group-hover:scale-105 transition-transform duration-200">
                      <img
                        src={ITEM_IMAGES[item.name]}
                        alt={item.name}
                        className="w-7 h-7 [image-rendering:pixelated]"
                        onError={e => (e.currentTarget.style.opacity = "0.3")}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5 justify-center">
                      <span className="text-sm font-bold text-foreground leading-none">{item.name}</span>
                      {item.max30d && (
                        <div
                          className={`flex items-center gap-1 text-[10px] font-medium tabular-nums px-1.5 py-0.5 rounded-md border cursor-help transition-colors w-fit
                            ${item.currentPrice >= item.max30d.price
                              ? "text-violet-600 dark:text-violet-400 border-violet-500/30 bg-violet-500/8 dark:bg-violet-500/15 hover:bg-violet-500/12 dark:hover:bg-violet-500/20"
                              : "text-muted-foreground dark:text-zinc-400 border-border/60 dark:border-border/80 hover:bg-muted/50 dark:hover:bg-white/[0.02]"
                            }`}
                          title="최근 30일 최고 시세"
                        >
                          <TrendingUp className={`w-2.5 h-2.5 ${item.currentPrice >= item.max30d.price ? "opacity-90" : "opacity-75 dark:opacity-85"}`} />
                          <span className={`font-bold ${item.currentPrice >= item.max30d.price ? "text-violet-700 dark:text-violet-300" : "text-muted-foreground/90 dark:text-zinc-300"}`}>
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

                  <div className="flex items-center gap-2">
                    {item.currentPrice > 0 && (
                      <span className={`hidden xs:inline text-[10px] font-bold px-2 py-0.5 rounded-full ${item.percentage >= 90 ? "bg-violet-500/15 dark:bg-violet-500/20 text-violet-600 dark:text-violet-200"
                        : item.percentage >= 70 ? "bg-amber-500/15 dark:bg-amber-500/20 text-amber-600 dark:text-amber-200"
                          : item.percentage >= 40 ? "bg-orange-500/15 dark:bg-orange-500/20 text-orange-600 dark:text-orange-200"
                            : "bg-red-500/15 dark:bg-red-500/20 text-red-600 dark:text-red-200"
                        }`}>
                        {item.percentage.toFixed(0)}%
                      </span>
                    )}
                    <div className="flex items-center gap-1 font-mono font-bold text-sm tabular-nums justify-end min-w-[72px]">
                      {item.currentPrice > 0 ? item.currentPrice.toLocaleString() : <span className="text-muted-foreground/40">—</span>}
                      <CoinIcon size={14} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {reporters.length > 0 && (
            <section className="bg-card p-4 sm:p-6 rounded-3xl border border-border/60 sticky top-6">
              <h2 className="text-sm font-extrabold text-foreground mb-5 flex items-center gap-2">
                💜 최근 시세 입력
              </h2>
              {/* 수정된 부분: grid 사용 및 예쁜 프로필 카드 레이아웃 */}
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-3 gap-y-5 gap-x-2">
                {reporters.map((r) => (
                  <div key={r.reporter_id} className="flex flex-col items-center gap-2 group">
                    <div className="relative">
                      <MinecraftProfile avatarId={r.minecraft_id ?? undefined} id={r.reporter_id} />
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

        <p className="text-[11px] text-muted-foreground/60 dark:text-muted-foreground/80 text-center leading-relaxed">
          퍼센트(%)는 최고가 대비 현재 시세의 비율입니다. 저장한 시세는 제작 계산기에 반영됩니다.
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
            <Button variant="outline" onClick={() => setOpen(false)}>취소</Button>
            <Button onClick={handleSave}>저장</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
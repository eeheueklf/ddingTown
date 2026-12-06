"use client"

import { useState } from "react"
import { Area, Bar, CartesianGrid, ComposedChart, XAxis, YAxis } from "recharts"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/shared/ui/dialog"
import { Button } from "@/shared/ui/button"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/shared/ui/chart"
import {
  useInscriptionPriceHistory,
  type InscriptionPriceEntry,
  type InscriptionPriceHistoryPoint,
} from "../hooks/use-inscription-price"

export type InscriptionPriceTarget = { key: string; title: string; image: string }

const AVERAGE_PRICE_NOTICE = "유저상점 평균가 기준으로 입력해주세요."
const RECENT_LIST_SIZE = 10
const HISTORY_LIMIT = 100
const DAY_MS = 86_400_000
const PERIODS = [1, 7, 30] as const
const TREND_COLOR = { up: "#ef4444", down: "#3b82f6", flat: "#9ca3af" } as const

function formatShortDate(isoString: string): string {
  const d = new Date(isoString);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function formatDateTime(isoString: string): string {
  const d = new Date(isoString);
  const hhmm = d.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", hour12: false });
  return `${d.getMonth() + 1}/${d.getDate()} ${hhmm}`;
}

function formatCompact(value: number): string {
  if (value >= 10_000) return `${Math.round(value / 10_000).toLocaleString()}만`;
  return value.toLocaleString();
}

function rateSince(history: InscriptionPriceHistoryPoint[], current: number, days: number): number | null {
  const cutoff = Date.now() - days * DAY_MS;
  let base: InscriptionPriceHistoryPoint | undefined;
  for (const h of history) {
    if (new Date(h.createdAt).getTime() <= cutoff) base = h;
    else break;
  }
  if (!base || base.price <= 0) return null;
  return ((current - base.price) / base.price) * 100;
}

function toDailySeries(history: InscriptionPriceHistoryPoint[]) {
  const days = new Map<string, { date: string; price: number; count: number }>();
  for (const h of history) {
    const d = new Date(h.createdAt);
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    const day = days.get(key);
    if (day) {
      day.price = h.price;
      day.count++;
    } else {
      days.set(key, { date: h.createdAt, price: h.price, count: 1 });
    }
  }
  return [...days.values()];
}

function RateStat({ label, rate }: { label: string; rate: number | null }) {
  const flat = rate === null || rate === 0;
  const color = flat ? "text-muted-foreground/50" : rate > 0 ? "text-red-500" : "text-blue-500";
  return (
    <div>
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className={`mt-0.5 text-base font-bold tabular-nums ${color}`}>
        {flat ? "—" : `${rate > 0 ? "+" : ""}${rate.toFixed(1)}%`}
      </p>
    </div>
  );
}

type Props = {
  target: InscriptionPriceTarget | null
  current: InscriptionPriceEntry | undefined
  onClose: () => void
  onReport: (price: number, onSuccess: () => void) => void
  isReporting: boolean
}

export function InscriptionPriceDetailDialog({ target, current, onClose, onReport, isReporting }: Props) {
  const { history, isLoading } = useInscriptionPriceHistory(target?.key ?? null);
  const [draft, setDraft] = useState(0);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setDraft(0);
      onClose();
    }
  };

  const handleSubmit = () => {
    if (draft > 0) onReport(draft, () => setDraft(0));
  };

  const daily = toDailySeries(history);
  const recent = history.slice(-RECENT_LIST_SIZE).reverse();
  const first = daily[0]?.price;
  const last = daily[daily.length - 1]?.price;
  const trendColor = first === undefined || last === first ? TREND_COLOR.flat : last > first ? TREND_COLOR.up : TREND_COLOR.down;

  const chartConfig = {
    price: { label: "가격", color: trendColor },
    count: { label: "제보", color: "#d4d4d8" },
  } satisfies ChartConfig;

  return (
    <Dialog open={target !== null} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[560px] max-h-[90vh] overflow-y-auto">
        <DialogTitle className="flex items-center gap-2">
          {target && (
            <>
              <img src={target.image} alt="" className="w-7 h-7 [image-rendering:pixelated]" />
              {target.title}
            </>
          )}
        </DialogTitle>
        <DialogDescription className="text-xs">
          {current
            ? `${formatDateTime(current.createdAt)} 제보${current.reporterName ? ` · ${current.reporterName}` : ""}`
            : "아직 제보된 시세가 없습니다."}
        </DialogDescription>

        <div className="rounded-2xl border border-border/60 p-4 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-[1.6fr_repeat(4,1fr)] gap-x-4 gap-y-3 items-end">
            <div className="col-span-2 sm:col-span-1">
              <p className="text-[11px] text-muted-foreground">최근 제보가</p>
              <p className="mt-0.5 flex items-center gap-1 text-2xl font-extrabold tabular-nums">
                {current ? current.price.toLocaleString() : "—"}
              </p>
            </div>
            {PERIODS.map((days) => (
              <RateStat key={days} label={`${days}일 전`} rate={current ? rateSince(history, current.price, days) : null} />
            ))}
            <div>
              <p className="text-[11px] text-muted-foreground">총 제보</p>
              <p className="mt-0.5 text-base font-bold tabular-nums">
                {history.length >= HISTORY_LIMIT ? `${HISTORY_LIMIT}+` : history.length}건
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="h-52 flex items-center justify-center">
              <span className="w-5 h-5 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
            </div>
          ) : daily.length >= 2 ? (
            <ChartContainer config={chartConfig} className="aspect-auto h-52 w-full">
              <ComposedChart data={daily} margin={{ left: 0, right: 0, top: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id="inscriptionPriceFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-price)" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="var(--color-price)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="date" tickFormatter={formatShortDate} tickLine={false} axisLine={false} minTickGap={24} />
                <YAxis yAxisId="price" tickFormatter={formatCompact} tickLine={false} axisLine={false} width={40} domain={["auto", "auto"]} />
                <YAxis yAxisId="count" orientation="right" tickLine={false} axisLine={false} width={28} allowDecimals={false} tickFormatter={(v) => `${v}건`} />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(_, payload) => {
                        const date = payload?.[0]?.payload?.date;
                        return date ? formatShortDate(date) : "";
                      }}
                      formatter={(value, name) => (
                        <span className="tabular-nums">
                          {name === "price" ? `가격 ${Number(value).toLocaleString()}G` : `제보 ${value}건`}
                        </span>
                      )}
                    />
                  }
                />
                <Bar yAxisId="count" dataKey="count" fill="var(--color-count)" barSize={6} radius={[3, 3, 0, 0]} />
                <Area yAxisId="price" dataKey="price" type="monotone" stroke="var(--color-price)" strokeWidth={2} fill="url(#inscriptionPriceFill)" dot={false} activeDot={{ r: 4 }} />
              </ComposedChart>
            </ChartContainer>
          ) : (
            <p className="h-20 flex items-center justify-center text-xs text-muted-foreground">
              이틀 이상 제보가 쌓이면 그래프가 표시됩니다.
            </p>
          )}
        </div>

        {recent.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-bold">최근 제보</p>
            <div className="max-h-40 overflow-y-auto divide-y divide-border/60 rounded-xl bg-muted/40">
              {recent.map((h, i) => (
                <div key={`${h.createdAt}-${i}`} className="flex items-center justify-between gap-2 px-3 py-1.5 text-xs">
                  <span className="text-muted-foreground tabular-nums">{formatDateTime(h.createdAt)}</span>
                  <span className="text-muted-foreground truncate flex-1 text-right">{h.reporterName ?? "익명"}</span>
                  <span className="font-mono font-bold tabular-nums w-24 text-right">{h.price.toLocaleString()}G</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2 pt-1">
          <p className="text-[11px] font-semibold text-muted-foreground">{AVERAGE_PRICE_NOTICE} (로그인 필요)</p>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                inputMode="numeric"
                className="w-full text-right text-sm p-2 bg-muted/50 border border-border rounded-md focus:ring-2 focus:ring-foreground/30 outline-none font-mono"
                placeholder="0"
                value={draft ? draft.toLocaleString() : ""}
                onChange={(e) => setDraft(parseInt(e.target.value.replace(/[^0-9]/g, "")) || 0)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              />
            </div>
            <Button onClick={handleSubmit} disabled={isReporting || draft <= 0}>제보</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

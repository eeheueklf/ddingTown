"use client"

import { useEffect, useState, type ReactNode } from "react"
import { MapPin } from "lucide-react"
import { DAILY_EVENTS, DAILY_RESET_HOUR, type DailyEvent } from "@/lib/config/daily-events"
import { cn } from "@/lib/utils/format"

const DAY_SECONDS = 24 * 60 * 60
const RESET_SECONDS = DAILY_RESET_HOUR * 3600

const seoulClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Seoul",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
})

type Accent = { text: string; activeRow: string }

const ACCENTS: Record<string, Accent> = {
  "hunt-challenge": {
    text: "text-orange-500 dark:text-orange-400",
    activeRow: "border-orange-500/40 bg-orange-500/[0.06]",
  },
  "fishing-contest": {
    text: "text-sky-500 dark:text-sky-400",
    activeRow: "border-sky-500/40 bg-sky-500/[0.06]",
  },
  "limited-auction": {
    text: "text-violet-500 dark:text-violet-400",
    activeRow: "border-violet-500/40 bg-violet-500/[0.06]",
  },
}

function seoulSecondsOfDay(nowMs: number) {
  const parts = seoulClock.formatToParts(nowMs)
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)!.value)
  return get("hour") * 3600 + get("minute") * 60 + get("second")
}

function toSeconds(time: string) {
  const [h, m] = time.split(":").map(Number)
  return h * 3600 + m * 60
}

function sinceReset(seconds: number) {
  return (seconds - RESET_SECONDS + DAY_SECONDS) % DAY_SECONDS
}

function remainingUntil(at: number, now: number) {
  const diff = at - now
  return diff <= 0 ? diff + DAY_SECONDS : diff
}

function formatRemaining(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":")
}

function nextOccurrence(event: DailyEvent, now: number) {
  return event.times
    .map((time) => ({ time, remaining: remainingUntil(toSeconds(time), now) }))
    .reduce((a, b) => (b.remaining < a.remaining ? b : a))
}

function TimerShell({ children }: { children: ReactNode }) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-border/40 bg-card/40 backdrop-blur-xl p-4 sm:p-5 shadow-sm">
      <div className="absolute top-0 left-1/4 w-1/2 h-1/2 bg-orange-500/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-1/3 h-1/3 bg-primary/10 rounded-full blur-[60px] pointer-events-none" />
      <div className="relative">{children}</div>
    </section>
  )
}

function RollingDigit({ value }: { value: string }) {
  const [digits, setDigits] = useState<{ current: string; previous: string | null }>({
    current: value,
    previous: null,
  })
  if (digits.current !== value) {
    setDigits({ current: value, previous: digits.current })
  }

  const rolling = digits.previous !== null
  return (
    <span className="relative inline-block overflow-hidden align-bottom">
      {rolling && (
        <span
          key={`out-${digits.previous}-${digits.current}`}
          className="absolute inset-0 animate-out slide-out-to-top-full fade-out duration-300 [animation-fill-mode:forwards] motion-reduce:hidden"
        >
          {digits.previous}
        </span>
      )}
      <span
        key={`in-${digits.current}`}
        className={cn("block", rolling && "animate-in slide-in-from-bottom-full fade-in duration-300 motion-reduce:animate-none")}
      >
        {digits.current}
      </span>
    </span>
  )
}

function RollingCountdown({ value }: { value: string }) {
  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden className="inline-flex">
        {value.split("").map((char, i) =>
          char === ":" ? <span key={i}>:</span> : <RollingDigit key={i} value={char} />
        )}
      </span>
    </>
  )
}

function formatMeridiem(time: string) {
  const [h, m] = time.split(":").map(Number)
  return `${h < 12 ? "오전" : "오후"} ${h % 12 || 12}:${String(m).padStart(2, "0")}`
}

export function DailyEventTimer() {
  const [nowMs, setNowMs] = useState<number | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    setNowMs(Date.now())
    const id = setInterval(() => setNowMs(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  if (nowMs === null) {
    return (
      <TimerShell>
        <div className="h-14 rounded-xl bg-secondary/20 animate-pulse" />
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {DAILY_EVENTS.map((event) => (
            <div key={event.id} className="h-12 rounded-xl border border-border/40 bg-secondary/20 animate-pulse" />
          ))}
        </div>
      </TimerShell>
    )
  }

  const now = seoulSecondsOfDay(nowMs)
  const rows = DAILY_EVENTS.map((event) => ({ event, ...nextOccurrence(event, now) }))
  const upcoming = rows.reduce((a, b) => (b.remaining < a.remaining ? b : a))
  const shown = rows.find((row) => row.event.id === selectedId) ?? upcoming
  const accent = ACCENTS[shown.event.id]
  const isTomorrow = sinceReset(toSeconds(shown.time)) <= sinceReset(now)

  return (
    <TimerShell>
      <div className="flex items-center gap-3">
        <img
          src={shown.event.image}
          alt=""
          className="size-12 shrink-0 object-contain sm:size-14 [image-rendering:pixelated]"
        />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-base font-extrabold text-foreground sm:text-lg">{shown.event.label}</p>
            <span className="shrink-0 rounded-md bg-secondary/60 px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
              {selectedId ? "선택됨" : "다음 이벤트"}
            </span>
          </div>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
            {shown.event.location && (
              <>
                <MapPin className="size-3 shrink-0" />
                {shown.event.location}
                <span className="opacity-40">·</span>
              </>
            )}
            {isTomorrow && "내일 "}
            {formatMeridiem(shown.time)} 시작
          </p>
        </div>
        <p
          className={cn(
            "ml-auto shrink-0 font-mono text-2xl font-black tabular-nums tracking-tight sm:text-4xl",
            accent.text
          )}
        >
          <RollingCountdown value={formatRemaining(shown.remaining)} />
        </p>
      </div>

      <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {rows.map(({ event }) => {
          const isShown = event.id === shown.event.id
          const isSelected = event.id === selectedId
          return (
            <li key={event.id}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedId(isSelected ? null : event.id)}
                className={cn(
                  "flex w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isShown ? ACCENTS[event.id].activeRow : "border-border/40 bg-card/20 hover:bg-card/60"
                )}
              >
                <img
                  src={event.image}
                  alt=""
                  className="size-6 shrink-0 object-contain [image-rendering:pixelated]"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{event.label}</p>
                  <p className="flex flex-wrap gap-x-2 text-[11px] tabular-nums text-muted-foreground">
                    {event.times.map((t) => (
                      <span key={t}>{formatMeridiem(t)}</span>
                    ))}
                  </p>
                </div>
              </button>
            </li>
          )
        })}
      </ul>
    </TimerShell>
  )
}

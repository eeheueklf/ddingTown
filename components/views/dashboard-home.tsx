"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import {
  Copy,
  Diamond,
  Gem,
  Minus,
  Pickaxe,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type Trend = {
  id: "iron" | "gold" | "diamond"
  name: string
  price: number
  changePct: number
  icon: React.ElementType
}

const TOSS_BLUE = "#3182f6"

const trends: Trend[] = [
  { id: "iron", name: "철", price: 1420, changePct: 1.8, icon: Pickaxe },
  { id: "gold", name: "금", price: 5830, changePct: -0.7, icon: Gem },
  { id: "diamond", name: "다이아", price: 12950, changePct: 3.4, icon: Diamond },
]

const pickaxeFeed = [
  {
    id: "p1",
    name: "다이아 곡괭이",
    enchants: ["Fortune III", "Efficiency V"],
    price: 12_500_000,
    contact: "Discord: tingtycoon#0420",
  },
  {
    id: "p2",
    name: "세이지 곡괭이",
    enchants: ["Efficiency V", "Unbreaking III"],
    price: 8_800_000,
    contact: "Kakao: tingminer",
  },
  {
    id: "p3",
    name: "금 곡괭이",
    enchants: ["Silk Touch", "Efficiency IV"],
    price: 6_200_000,
    contact: "Discord: goldrush#1107",
  },
  {
    id: "p4",
    name: "철 곡괭이",
    enchants: ["Fortune II"],
    price: 3_500_000,
    contact: "In-game: MinerHyeon",
  },
  {
    id: "p5",
    name: "세이지 곡괭이",
    enchants: ["Luck IV", "Efficiency V"],
    price: 15_000_000,
    contact: "Kakao: pickaxe_dealer",
  },
]

type UpdatePost = {
  id: string
  title: string
  summary: string
  date: string
  tags?: string[]
  body: string
}

const latestUpdates: UpdatePost[] = [
  {
    id: "u-2026-04-23-01",
    title: "홈 업데이트: 최신 업데이트/내역/중요 시세 추가",
    summary: "홈에서 변경사항과 핵심 시세를 더 빨리 확인할 수 있어요.",
    date: "2026-04-23",
    tags: ["홈", "UI"],
    body:
      "홈 상단에 최신 업데이트(클릭→상세), 업데이트 내역, 중요 시세 섹션을 추가했습니다.\n\n- 최신 업데이트는 카드에서 바로 상세를 볼 수 있어요.\n- 업데이트 내역은 시간순으로 정리돼요.\n- 중요 시세는 변동률과 함께 핵심 자원을 요약해요.\n\n(현재는 데모 데이터이며, 실제 데이터 연동은 다음 단계에서 진행할 수 있어요.)",
  },
  {
    id: "u-2026-04-21-01",
    title: "마켓: 곡괭이 피드 UI 개선",
    summary: "연락처 복사와 가독성을 다듬었어요.",
    date: "2026-04-21",
    tags: ["마켓"],
    body:
      "곡괭이 피드 카드의 정보 구조를 정리하고, 연락처 복사 버튼을 더 쉽게 눌릴 수 있게 조정했습니다.",
  },
  {
    id: "u-2026-04-18-01",
    title: "지갑형 계산기: 입력 UX 개선",
    summary: "자주 쓰는 값 입력 흐름을 조금 더 매끄럽게 만들었어요.",
    date: "2026-04-18",
    tags: ["계산기"],
    body:
      "판매가/원가/수량/수수료 입력 시 결과가 즉시 반영되도록 구성하고, 카드 레이아웃을 더 단정하게 다듬었습니다.",
  },
]

const updateHistory: UpdatePost[] = [
  ...latestUpdates,
  {
    id: "u-2026-04-12-01",
    title: "대시보드 레이아웃 정리",
    summary: "탭 구조를 정돈하고 전체 간격을 통일했어요.",
    date: "2026-04-12",
    tags: ["대시보드"],
    body: "탭/카드 간격 및 색상 톤을 통일해 일관된 화면을 만들었습니다.",
  },
]

function formatKRWLike(num: number) {
  const abs = Math.abs(num)
  if (abs >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(2)}B`
  if (abs >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`
  if (abs >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  return `${Math.round(num)}`
}

function pctBadge(changePct: number) {
  const isUp = changePct > 0
  const isDown = changePct < 0
  if (!isUp && !isDown) return { text: "0.0%", icon: Minus, className: "text-muted-foreground" }
  return {
    text: `${isUp ? "+" : ""}${changePct.toFixed(1)}%`,
    icon: isUp ? TrendingUp : TrendingDown,
    className: isUp ? "text-emerald-600" : "text-rose-600",
  }
}

function Donut({
  value,
  label,
  caption,
}: {
  value: number
  label: string
  caption: string
}) {
  const clamped = Math.max(0, Math.min(100, value))
  const r = 18
  const c = 2 * Math.PI * r
  const dash = (clamped / 100) * c

  return (
    <div className="rounded-3xl bg-gray-50/50 p-4 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="relative">
          <svg width="44" height="44" viewBox="0 0 44 44" className="block">
            <circle
              cx="22"
              cy="22"
              r={r}
              stroke="rgb(229 231 235)"
              strokeWidth="6"
              fill="transparent"
            />
            <circle
              cx="22"
              cy="22"
              r={r}
              stroke={TOSS_BLUE}
              strokeWidth="6"
              fill="transparent"
              strokeLinecap="round"
              strokeDasharray={`${dash} ${c - dash}`}
              transform="rotate(-90 22 22)"
            />
          </svg>
          <div className="absolute inset-0 grid place-items-center">
            <span className="text-xs font-semibold tabular-nums text-gray-900">{clamped.toFixed(0)}%</span>
          </div>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-900">{label}</p>
          <p className="text-xs text-gray-500">{caption}</p>
        </div>
      </div>
    </div>
  )
}

export function DashboardHome() {
  const [tab, setTab] = React.useState<"calculator" | "market" | "lab">("calculator")
  const [selectedUpdate, setSelectedUpdate] = React.useState<UpdatePost | null>(null)

  // Wallet-style calculator (instant profit)
  const [sellPrice, setSellPrice] = React.useState<string>("")
  const [unitCost, setUnitCost] = React.useState<string>("")
  const [units, setUnits] = React.useState<string>("64")
  const [feePct, setFeePct] = React.useState<string>("5")

  const sellPriceNum = Number(sellPrice) || 0
  const unitCostNum = Number(unitCost) || 0
  const unitsNum = Math.max(0, Number(units) || 0)
  const feePctNum = Math.max(0, Math.min(30, Number(feePct) || 0))

  const gross = sellPriceNum * unitsNum
  const cost = unitCostNum * unitsNum
  const fee = (gross * feePctNum) / 100
  const profit = gross - cost - fee
  const profitPct = gross > 0 ? (profit / gross) * 100 : 0

  return (
    <div className="space-y-6">
      {/* Toss-style header */}
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">팅타이쿤 마이너 대시보드</h1>
          <p className="text-sm text-gray-500">가격·수익·ROI를 빠르고 편하게 확인해요.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="rounded-2xl bg-gray-900 text-white hover:bg-gray-900">베타</Badge>
        </div>
      </div>

      {/* Global ticker */}
      <div className="rounded-3xl bg-gray-50/50 shadow-sm">
        <div className="flex items-center justify-between gap-2 px-4 py-3">
          <p className="text-sm font-semibold text-gray-900">광물 시세 흐름</p>
          <p className="text-xs text-gray-500">자동 업데이트 느낌 (데모 데이터)</p>
        </div>
        <Separator className="bg-gray-200/70" />
        <div className="relative overflow-hidden px-2 py-2">
          <motion.div
            className="flex w-max items-center gap-2 pr-2"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 22, ease: "linear", repeat: Infinity }}
          >
            {[...trends, ...trends].map((t, idx) => {
              const Icon = t.icon
              const b = pctBadge(t.changePct)
              const TrendIcon = b.icon

              return (
                <div
                  key={`${t.id}-${idx}`}
                  className="flex items-center gap-3 rounded-3xl bg-white px-4 py-2 shadow-sm"
                >
                  <div className="grid size-9 place-items-center rounded-2xl bg-gray-50">
                    <Icon className="h-4 w-4 text-gray-700" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-gray-900">{t.name}</p>
                    <p className="text-xs text-gray-500 tabular-nums">개당 {formatKRWLike(t.price)}</p>
                  </div>
                  <div className={cn("ml-2 flex items-center gap-1 text-xs font-semibold tabular-nums", b.className)}>
                    <TrendIcon className="h-3.5 w-3.5" />
                    {b.text}
                  </div>
                </div>
              )
            })}
          </motion.div>
        </div>
      </div>

      {/* Home: updates + key prices */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="rounded-3xl border-0 bg-gray-50/50 shadow-sm lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-gray-900">최신 업데이트 (클릭하여 자세히 보기)</CardTitle>
            <p className="text-xs text-gray-500">변경사항을 빠르게 확인해요.</p>
          </CardHeader>
          <CardContent className="space-y-3">
            {latestUpdates.slice(0, 3).map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setSelectedUpdate(u)}
                className="w-full rounded-3xl bg-white p-4 text-left shadow-sm transition-colors hover:bg-gray-50"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">{u.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-gray-500">{u.summary}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <Badge className="rounded-2xl bg-gray-900 text-white hover:bg-gray-900">{u.date}</Badge>
                      {(u.tags ?? []).map((t) => (
                        <Badge
                          key={`${u.id}-${t}`}
                          variant="secondary"
                          className="rounded-2xl bg-gray-100 text-gray-700 hover:bg-gray-100"
                        >
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="shrink-0">
                    <Badge variant="secondary" className="rounded-2xl bg-gray-100 text-gray-700 hover:bg-gray-100">
                      자세히
                    </Badge>
                  </div>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-0 bg-gray-50/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-gray-900">중요 시세</CardTitle>
            <p className="text-xs text-gray-500">핵심 자원만 요약했어요.</p>
          </CardHeader>
          <CardContent className="space-y-3">
            {trends.map((t) => {
              const Icon = t.icon
              const b = pctBadge(t.changePct)
              const TrendIcon = b.icon
              return (
                <div key={t.id} className="flex items-center justify-between gap-3 rounded-3xl bg-white p-4 shadow-sm">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="grid size-10 place-items-center rounded-2xl bg-gray-50">
                      <Icon className="h-4 w-4 text-gray-700" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900">{t.name}</p>
                      <p className="text-xs text-gray-500 tabular-nums">개당 {formatKRWLike(t.price)}</p>
                    </div>
                  </div>
                  <div className={cn("flex items-center gap-1 text-xs font-semibold tabular-nums", b.className)}>
                    <TrendIcon className="h-3.5 w-3.5" />
                    {b.text}
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-3xl border-0 bg-gray-50/50 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-gray-900">업데이트 내역</CardTitle>
          <p className="text-xs text-gray-500">최근 기록을 시간순으로 확인해요.</p>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[260px] pr-3">
            <div className="flex flex-col gap-3">
              {updateHistory.map((u) => (
                <button
                  key={`history-${u.id}`}
                  type="button"
                  onClick={() => setSelectedUpdate(u)}
                  className="w-full rounded-3xl bg-white p-4 text-left shadow-sm transition-colors hover:bg-gray-50"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-900">{u.title}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-gray-500">{u.summary}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <Badge className="rounded-2xl bg-gray-900 text-white hover:bg-gray-900">{u.date}</Badge>
                        {(u.tags ?? []).slice(0, 2).map((t) => (
                          <Badge
                            key={`history-${u.id}-${t}`}
                            variant="secondary"
                            className="rounded-2xl bg-gray-100 text-gray-700 hover:bg-gray-100"
                          >
                            {t}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="shrink-0">
                      <Badge variant="secondary" className="rounded-2xl bg-gray-100 text-gray-700 hover:bg-gray-100">
                        자세히
                      </Badge>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <Dialog
        open={!!selectedUpdate}
        onOpenChange={(open) => {
          if (!open) setSelectedUpdate(null)
        }}
      >
        <DialogContent className="max-w-xl rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-base">{selectedUpdate?.title ?? "업데이트"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {selectedUpdate?.date ? (
                <Badge className="rounded-2xl bg-gray-900 text-white hover:bg-gray-900">{selectedUpdate.date}</Badge>
              ) : null}
              {(selectedUpdate?.tags ?? []).map((t) => (
                <Badge key={`dialog-${t}`} variant="secondary" className="rounded-2xl bg-gray-100 text-gray-700 hover:bg-gray-100">
                  {t}
                </Badge>
              ))}
            </div>
            {selectedUpdate?.summary ? <p className="text-sm text-gray-700">{selectedUpdate.summary}</p> : null}
            {selectedUpdate?.body ? (
              <div className="whitespace-pre-wrap text-sm text-gray-700">{selectedUpdate.body}</div>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>

      {/* Single-page navigation */}
      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className="w-full">
        <TabsList className="grid h-12 w-full grid-cols-3 rounded-3xl bg-gray-50/50 p-1 shadow-sm">
          <TabsTrigger value="calculator" className="rounded-3xl data-[state=active]:bg-white data-[state=active]:shadow-sm">
            지갑 계산기
          </TabsTrigger>
          <TabsTrigger value="market" className="rounded-3xl data-[state=active]:bg-white data-[state=active]:shadow-sm">
            마켓
          </TabsTrigger>
          <TabsTrigger value="lab" className="rounded-3xl data-[state=active]:bg-white data-[state=active]:shadow-sm">
            스킬·제작
          </TabsTrigger>
        </TabsList>

        <div className="mt-5">
          <AnimatePresence mode="wait">
            {tab === "calculator" ? (
              <TabsContent key="calculator" value="calculator" forceMount className="m-0">
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="grid gap-5 lg:grid-cols-2"
                >
                  <Card className="rounded-3xl border-0 bg-gray-50/50 shadow-sm">
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                        <Wallet className="h-4 w-4" style={{ color: TOSS_BLUE }} />
                        지갑형 수익 계산기
                      </CardTitle>
                      <p className="text-xs text-gray-500">
                        숫자만 입력하면 <span className="font-semibold" style={{ color: TOSS_BLUE }}>실수익</span>이 바로 바뀌어요.
                      </p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="rounded-3xl bg-white p-4 shadow-sm">
                        <p className="text-xs font-semibold text-gray-500">실수익</p>
                        <motion.p
                          key={profit}
                          initial={{ scale: 0.98, opacity: 0.6 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.18, ease: "easeOut" }}
                          className="mt-1 text-3xl font-bold tabular-nums"
                          style={{ color: TOSS_BLUE }}
                        >
                          {formatKRWLike(profit)}
                        </motion.p>
                        <div className="mt-2 flex items-center justify-between text-xs">
                          <span className="text-gray-500">수익률</span>
                          <span className={cn("font-semibold tabular-nums", profit >= 0 ? "text-emerald-600" : "text-rose-600")}>
                            {profitPct.toFixed(1)}%
                          </span>
                        </div>
                      </div>

                      <div className="grid gap-3">
                        <div className="grid gap-2 rounded-3xl bg-white p-4 shadow-sm">
                          <p className="text-xs font-semibold text-gray-700">판매가 (개당)</p>
                          <Input
                            value={sellPrice}
                            onChange={(e) => setSellPrice(e.target.value)}
                            inputMode="numeric"
                            placeholder="예: 5830"
                            className="h-11 rounded-2xl border-0 bg-gray-50/70 shadow-inner"
                          />
                        </div>

                        <div className="grid gap-2 rounded-3xl bg-white p-4 shadow-sm">
                          <p className="text-xs font-semibold text-gray-700">원가 (개당)</p>
                          <Input
                            value={unitCost}
                            onChange={(e) => setUnitCost(e.target.value)}
                            inputMode="numeric"
                            placeholder="예: 4200"
                            className="h-11 rounded-2xl border-0 bg-gray-50/70 shadow-inner"
                          />
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="grid gap-2 rounded-3xl bg-white p-4 shadow-sm">
                            <p className="text-xs font-semibold text-gray-700">수량</p>
                            <Input
                              value={units}
                              onChange={(e) => setUnits(e.target.value)}
                              inputMode="numeric"
                              placeholder="64"
                              className="h-11 rounded-2xl border-0 bg-gray-50/70 shadow-inner"
                            />
                          </div>
                          <div className="grid gap-2 rounded-3xl bg-white p-4 shadow-sm">
                            <p className="text-xs font-semibold text-gray-700">수수료 (%)</p>
                            <Input
                              value={feePct}
                              onChange={(e) => setFeePct(e.target.value)}
                              inputMode="numeric"
                              placeholder="5"
                              className="h-11 rounded-2xl border-0 bg-gray-50/70 shadow-inner"
                            />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="rounded-3xl border-0 bg-gray-50/50 shadow-sm">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-semibold text-gray-900">한눈에 보기</CardTitle>
                      <p className="text-xs text-gray-500">3초면 결정을 도와줘요.</p>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="rounded-3xl bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-500">총매출</span>
                          <span className="font-semibold tabular-nums text-gray-900">{formatKRWLike(gross)}</span>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-xs">
                          <span className="text-gray-500">총원가</span>
                          <span className="font-semibold tabular-nums text-gray-900">-{formatKRWLike(cost)}</span>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-xs">
                          <span className="text-gray-500">수수료</span>
                          <span className="font-semibold tabular-nums text-rose-600">-{formatKRWLike(fee)}</span>
                        </div>
                        <Separator className="my-3 bg-gray-200/70" />
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-gray-900">순수익</span>
                          <span className={cn("text-sm font-bold tabular-nums", profit >= 0 ? "text-emerald-600" : "text-rose-600")}>
                            {formatKRWLike(profit)}
                          </span>
                        </div>
                      </div>

                      <div className="rounded-3xl bg-white p-4 shadow-sm">
                        <p className="text-sm font-semibold text-gray-900">한 줄 코멘트</p>
                        <p className="mt-1 text-xs text-gray-500">
                          {profit >= 0
                            ? `좋아요. 이번 묶음은 약 ${profitPct.toFixed(1)}% 이익이에요.`
                            : `아쉬워요. 약 ${Math.abs(profitPct).toFixed(1)}% 손해라서, 타이밍을 조금 더 볼까요?`}
                        </p>
                        <div className="mt-3">
                          <Progress
                            value={Math.max(0, Math.min(100, 50 + profitPct))}
                            className="h-2 rounded-full bg-gray-100"
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </TabsContent>
            ) : null}

            {tab === "market" ? (
              <TabsContent key="market" value="market" forceMount className="m-0">
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                >
                  <Card className="rounded-3xl border-0 bg-gray-50/50 shadow-sm">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-semibold text-gray-900">마켓 (곡괭이 피드)</CardTitle>
                      <p className="text-xs text-gray-500">주식 관심종목처럼 훑고, 바로 행동할 수 있게.</p>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[420px] pr-3">
                        <div className="flex flex-col gap-3">
                          {pickaxeFeed.map((item) => (
                            <div key={item.id} className="rounded-3xl bg-white p-4 shadow-sm">
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex min-w-0 items-start gap-3">
                                  <div className="grid size-11 place-items-center rounded-3xl bg-gray-50">
                                    <Pickaxe className="h-5 w-5 text-gray-800" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-gray-900">{item.name}</p>
                                    <div className="mt-1 flex flex-wrap gap-1.5">
                                      {item.enchants.map((e) => (
                                        <Badge
                                          key={e}
                                          variant="secondary"
                                          className="rounded-2xl bg-gray-100 text-gray-700 hover:bg-gray-100"
                                        >
                                          {e}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                </div>

                                <div className="shrink-0 text-right">
                                  <p className="text-sm font-bold tabular-nums" style={{ color: TOSS_BLUE }}>
                                    {formatKRWLike(item.price)}
                                  </p>
                                  <p className="text-xs text-gray-500">가격</p>
                                </div>
                              </div>

                              <div className="mt-3 flex items-center justify-between gap-2">
                                <p className="truncate text-xs text-gray-500">{item.contact}</p>
                                <Button
                                  type="button"
                                  variant="secondary"
                                  className="h-9 rounded-2xl bg-gray-100 text-gray-900 hover:bg-gray-200"
                                  onClick={async () => {
                                    try {
                                      await navigator.clipboard.writeText(item.contact)
                                      toast.success("연락처를 복사했어요")
                                    } catch {
                                      toast.error("복사에 실패했어요")
                                    }
                                  }}
                                >
                                  <Copy data-icon="inline-start" />
                                  연락처 복사
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </motion.div>
              </TabsContent>
            ) : null}

            {tab === "lab" ? (
              <TabsContent key="lab" value="lab" forceMount className="m-0">
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="grid gap-5 lg:grid-cols-2"
                >
                  <Card className="rounded-3xl border-0 bg-gray-50/50 shadow-sm">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-semibold text-gray-900">스킬·제작 연구소</CardTitle>
                      <p className="text-xs text-gray-500">진행도와 ROI를 한 번에 확인해요.</p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="rounded-3xl bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-gray-900">행운(포춘) 숙련</p>
                          <p className="text-xs font-semibold tabular-nums text-gray-700">Lv. 7</p>
                        </div>
                        <div className="mt-3">
                          <Progress value={72} className="h-2 rounded-full bg-gray-100" />
                        </div>
                        <p className="mt-2 text-xs text-gray-500">거의 다 왔어요. 한 판만 더 잘하면 체감될 거예요.</p>
                      </div>

                      <div className="rounded-3xl bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-gray-900">자동 제련 모듈</p>
                          <p className="text-xs font-semibold tabular-nums text-gray-700">Lv. 3</p>
                        </div>
                        <div className="mt-3">
                          <Progress value={44} className="h-2 rounded-full bg-gray-100" />
                        </div>
                        <p className="mt-2 text-xs text-gray-500">효율이 꽤 올라요. 특히 철 루트에서 좋아요.</p>
                      </div>

                      <div className="rounded-3xl bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-gray-900">제작 속도</p>
                          <p className="text-xs font-semibold tabular-nums text-gray-700">Lv. 5</p>
                        </div>
                        <div className="mt-3">
                          <Progress value={58} className="h-2 rounded-full bg-gray-100" />
                        </div>
                        <p className="mt-2 text-xs text-gray-500">대기 시간은 내려가고, 텐션은 올라가요.</p>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="space-y-4">
                    <div className="rounded-3xl bg-gray-50/50 p-5 shadow-sm">
                      <p className="text-sm font-semibold text-gray-900">ROI 한눈에</p>
                      <p className="mt-1 text-xs text-gray-500">친절한 계산: “언제 본전 뽑지?”</p>
                    </div>

                    <Donut value={79} label="포춘 III 업그레이드" caption="약 5.2시간이면 본전이에요." />
                    <Donut value={56} label="자동 제련 Lv. 4" caption="약 9.8시간이면 본전이에요." />
                    <Donut value={88} label="제작 속도 부스터" caption="약 3.1시간이면 본전이에요." />

                    <Card className="rounded-3xl border-0 bg-white shadow-sm">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-semibold text-gray-900">작은 추천</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-xs text-gray-500">
                          하루 2시간 이하로 플레이한다면{" "}
                          <span className="font-semibold text-gray-900">제작 속도</span>를 먼저 추천해요. 회수 속도가 빠르고 루틴이 부드러워져요.
                        </p>
                        <Button
                          type="button"
                          className="mt-4 h-11 w-full rounded-2xl text-white shadow-sm"
                          style={{ backgroundColor: TOSS_BLUE }}
                          onClick={() => toast("오늘의 계획에 저장했어요", { description: "업그레이드 우선순위를 기억해둘게요." })}
                        >
                          오늘 계획으로 저장
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                </motion.div>
              </TabsContent>
            ) : null}
          </AnimatePresence>
        </div>
      </Tabs>
    </div>
  )
}

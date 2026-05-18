"use client"

import { useState } from "react"
import { FlaskConical } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card"
import { Input } from "@/shared/ui/input"
import { Label } from "@/shared/ui/label"
import { CoinIcon } from "@/shared/components/coin-icon"
import { StackInput } from "@/shared/components/stack-input"

const PER_SET = 64

type StarKey = "star1" | "star2" | "star3"

const TIERS: { key: StarKey; label: string; tone: string }[] = [
  { key: "star1", label: "1성", tone: "text-slate-400" },
  { key: "star2", label: "2성", tone: "text-indigo-400" },
  { key: "star3", label: "3성", tone: "text-amber-400" },
]

export function SeafoodPurchaseCalculator() {
  const [prices, setPrices] = useState<Record<StarKey, string>>({ star1: "", star2: "", star3: "" })
  const [quantities, setQuantities] = useState<Record<StarKey, number>>({ star1: 0, star2: 0, star3: 0 })

  const updatePrice = (k: StarKey, v: string) => setPrices(p => ({ ...p, [k]: v }))
  const updateQuantity = (k: StarKey, v: number) => setQuantities(q => ({ ...q, [k]: v }))

  const rowTotal = (k: StarKey) => (parseFloat(prices[k]) || 0) * quantities[k]

  const totals = TIERS.map(t => ({ ...t, total: rowTotal(t.key), count: quantities[t.key] }))
  const grandTotal = totals.reduce((a, b) => a + b.total, 0)
  const totalCount = totals.reduce((a, b) => a + b.count, 0)

  return (
    <Card className="border-border/50 bg-card/80 backdrop-blur">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <FlaskConical className="h-4 w-4 text-blue-400" />
          어패류 매입 계산기
          <span className="ml-auto text-xs text-muted-foreground">세트/낱개 (1세트 = {PER_SET}개)</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">

        <div className="space-y-2.5">
          {TIERS.map(tier => (
            <div
              key={tier.key}
              className="rounded-lg border border-border/40 bg-secondary/30 p-3 space-y-2"
            >
              <div className="flex items-center justify-between">
                <Label className={`text-xs font-semibold ${tier.tone}`}>{tier.label} 어패류</Label>
                <span className="text-[10px] font-mono text-muted-foreground">
                  {quantities[tier.key].toLocaleString("ko-KR")}개
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label htmlFor={`price-${tier.key}`} className="text-[10px] text-muted-foreground">
                    개당 가격
                  </Label>
                  <Input
                    id={`price-${tier.key}`}
                    type="number"
                    placeholder="0"
                    value={prices[tier.key]}
                    onChange={(e) => updatePrice(tier.key, e.target.value)}
                    className="h-9 bg-background/60 text-right font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground">
                    수량 (세트/낱개)
                  </Label>
                  <StackInput
                    value={quantities[tier.key]}
                    onChange={(v) => updateQuantity(tier.key, v)}
                  />
                </div>
              </div>
              {rowTotal(tier.key) > 0 && (
                <div className="flex items-center justify-between pt-1.5 border-t border-border/40 text-xs">
                  <span className="text-muted-foreground">소계</span>
                  <span className="inline-flex gap-1 font-medium font-mono">
                    {Math.floor(rowTotal(tier.key)).toLocaleString("ko-KR")}
                    <CoinIcon size={12} className="inline-block mb-0.5" />
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>

        {grandTotal > 0 && (
          <div className="rounded-lg border border-blue-500/30 bg-blue-500/5 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">총 수량</span>
              <span className="font-mono font-medium">{totalCount.toLocaleString("ko-KR")}개</span>
            </div>
            <div className="flex items-center justify-between border-t border-blue-500/20 pt-2">
              <span className="text-sm font-semibold text-blue-300">총 매출</span>
              <span className="inline-flex gap-1 font-bold font-mono text-base text-blue-300">
                {Math.floor(grandTotal).toLocaleString("ko-KR")}
                <CoinIcon size={14} className="inline-block mb-0.5" />
              </span>
            </div>
          </div>
        )}

      </CardContent>
    </Card>
  )
}

"use client"

import { useState } from "react"
import { Fish, RefreshCw } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card"
import { Input } from "@/shared/ui/input"
import { CoinIcon } from "@/shared/components/coin-icon"
import { StackInput } from "@/shared/components/stack-input"
import { useLocalStorage } from "@/shared/hooks/use-local-storage"
import { STORAGE_KEYS } from "@/lib/config/storage-keys"
import { SEAFOOD_TYPES } from "@/lib/data/fisher"

const FEE_RATE = 0.05
const STARS = [1, 2, 3] as const

type Inventory = Record<string, number>
type Prices = { star1: number; star2: number; star3: number }
type StarTotals = Record<string, number>

export function SeafoodSalesCalculator() {
  const [inventory, setInventory] = useState<Inventory>({})
  const [prices, setPrices] = useLocalStorage<Prices>(STORAGE_KEYS.FISHER_SEAFOOD_SALE_PRICES, { star1: 0, star2: 0, star3: 0 })
  const [starTotals, setStarTotals] = useState<StarTotals>({})

  const getQty = (type: string, star: number) => inventory[`${type}${star}`] ?? 0
  const setQty = (type: string, star: number, val: number) =>
    setInventory(prev => ({ ...prev, [`${type}${star}`]: Math.max(0, val) }))

  const getPrice = (star: number) => prices[`star${star}` as keyof Prices] ?? 0
  const setPrice = (star: number, val: number) =>
    setPrices(prev => ({ ...prev, [`star${star}`]: Math.max(0, val) }))

  const indivSum = (star: number) =>
    SEAFOOD_TYPES.reduce((sum, type) => sum + getQty(type, star), 0)

  const effectiveQty = (star: number) => starTotals[`star${star}`] || indivSum(star)
  const starTotal = (star: number) => effectiveQty(star) * getPrice(star)

  const total = STARS.reduce((sum, s) => sum + starTotal(s), 0)
  const fee = total * FEE_RATE
  const netProfit = total - fee

  return (
    <Card className="border-border/50 bg-card/80 backdrop-blur">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <Fish className="h-4 w-4 text-primary" />
          어패류 판매 계산기
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {STARS.map((star, si) => (
          <div key={star}>
            {si > 0 && <div className="border-t border-border/40 mb-4" />}

            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold w-8">{star}성</span>
              <span className="text-xs text-muted-foreground">단가</span>
              <Input
                type="number"
                placeholder="0"
                value={getPrice(star) || ""}
                onChange={e => setPrice(star, parseFloat(e.target.value) || 0)}
                className="h-7 text-xs bg-secondary/50 px-2 w-28"
              />
              {starTotal(star) > 0 && (
                <span className="ml-auto text-xs text-muted-foreground font-mono">
                  {starTotal(star).toLocaleString("ko-KR")}
                </span>
              )}
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {SEAFOOD_TYPES.map(type => (
                <div key={type} className="space-y-0.5">
                  <p className="text-[11px] text-muted-foreground text-center">{type}</p>
                  <StackInput
                    value={getQty(type, star)}
                    onChange={val => setQty(type, star, val)}
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 mt-2">
              <span className="text-[11px] text-muted-foreground shrink-0">총합</span>
              <div className="w-28">
                <StackInput
                  value={starTotals[`star${star}`] ?? 0}
                  onChange={val =>
                    setStarTotals(prev => ({ ...prev, [`star${star}`]: Math.max(0, val) }))
                  }
                />
              </div>
              {indivSum(star) > 0 && !starTotals[`star${star}`] && (
                <span className="text-[11px] text-muted-foreground">
                  ← 개별 합산 {indivSum(star).toLocaleString("ko-KR")}개
                </span>
              )}
              {!!starTotals[`star${star}`] && (
                <span className="text-[11px] text-primary">직접 입력값 사용 중</span>
              )}
            </div>
          </div>
        ))}

        <div className="space-y-1.5 rounded-lg bg-secondary/30 p-3 mt-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">총 판매액</span>
            <span className="inline-flex items-center gap-1 font-medium font-mono">
              {Math.floor(total).toLocaleString("ko-KR")}
              <CoinIcon size={12} className="inline-block mb-0.5" />
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground flex items-center gap-1">
              <RefreshCw className="h-3 w-3" />
              수수료 (5%)
            </span>
            <span className="text-destructive inline-flex items-center gap-1 font-medium font-mono">
              -{Math.floor(fee).toLocaleString("ko-KR")}
              <CoinIcon size={12} className="inline-block mb-0.5" />
            </span>
          </div>
          <div className="flex items-center justify-between text-xs border-t border-border/50 pt-1.5">
            <span className="text-muted-foreground">실수익</span>
            <span className="text-primary font-semibold inline-flex items-center gap-1 font-mono">
              {Math.floor(netProfit).toLocaleString("ko-KR")}
              <CoinIcon size={12} className="inline-block mb-0.5" />
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

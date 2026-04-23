"use client"

import { useState, useMemo } from "react"
import { Sparkles, TrendingUp, TrendingDown, Minus, AlertCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"

export function CraftingCalculator() {
  const [bookPrice, setBookPrice] = useState<string>("500000")
  const [successRate, setSuccessRate] = useState<number>(30)
  const [marketPrice, setMarketPrice] = useState<string>("3000000")

  const calculation = useMemo(() => {
    const bookPriceNum = parseFloat(bookPrice) || 0
    const marketPriceNum = parseFloat(marketPrice) || 0
    const rate = successRate / 100

    if (rate <= 0 || bookPriceNum <= 0) {
      return { expectedAttempts: 0, expectedCost: 0, difference: 0, verdict: 'neutral' as const }
    }

    // Expected number of attempts = 1 / success rate
    const expectedAttempts = 1 / rate
    // Expected cost = book price × expected attempts
    const expectedCost = bookPriceNum * expectedAttempts
    
    const difference = marketPriceNum - expectedCost
    const verdict = difference > 0 ? 'cheaper' : difference < 0 ? 'expensive' : 'neutral'

    return { expectedAttempts, expectedCost, difference, verdict }
  }, [bookPrice, successRate, marketPrice])

  const formatNumber = (num: number) => {
    if (Math.abs(num) >= 1000000) return `${(num / 1000000).toFixed(2)}M`
    if (Math.abs(num) >= 1000) return `${(num / 1000).toFixed(1)}K`
    return num.toFixed(0)
  }

  return (
    <Card className="border-border/50 bg-card/80">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-primary" />
          직작(직접 인챈트) 계산기
        </CardTitle>
        <CardDescription className="text-xs">
          직작 기대 비용 vs 완제품 구매 비용을 비교해요
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="book-price" className="text-xs text-muted-foreground">
              인챈트 북 가격
            </Label>
            <Input
              id="book-price"
              type="number"
              value={bookPrice}
              onChange={(e) => setBookPrice(e.target.value)}
              className="h-9 bg-secondary/50"
              placeholder="500000"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="market-price" className="text-xs text-muted-foreground">
              완제품 시세
            </Label>
            <Input
              id="market-price"
              type="number"
              value={marketPrice}
              onChange={(e) => setMarketPrice(e.target.value)}
              className="h-9 bg-secondary/50"
              placeholder="3000000"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs text-muted-foreground">성공 확률</Label>
            <Badge variant="outline" className="text-xs font-mono">
              {successRate}%
            </Badge>
          </div>
          <Slider
            value={[successRate]}
            min={1}
            max={100}
            step={1}
            onValueChange={([v]) => setSuccessRate(v)}
            className="py-2"
          />
        </div>

        {/* Results */}
        <div className="space-y-3 rounded-lg bg-secondary/30 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">기대 시도 횟수</span>
            <span className="font-medium">{calculation.expectedAttempts.toFixed(1)}x</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">기대 제작 비용</span>
            <span className="font-semibold text-accent">{formatNumber(calculation.expectedCost)}</span>
          </div>
          <div className="flex items-center justify-between text-sm border-t border-border/50 pt-3">
            <span className="text-muted-foreground">완제품 시세</span>
            <span className="font-medium">{formatNumber(parseFloat(marketPrice) || 0)}</span>
          </div>
        </div>

        {/* Verdict */}
        {calculation.difference !== 0 && (
          <div className={`
            flex items-center gap-3 rounded-lg p-3 
            ${calculation.verdict === 'cheaper' 
              ? 'bg-primary/10 border border-primary/30' 
              : 'bg-destructive/10 border border-destructive/30'
            }
          `}>
            {calculation.verdict === 'cheaper' ? (
              <TrendingDown className="h-5 w-5 text-primary shrink-0" />
            ) : (
              <TrendingUp className="h-5 w-5 text-destructive shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${
                calculation.verdict === 'cheaper' ? 'text-primary' : 'text-destructive'
              }`}>
                {calculation.verdict === 'cheaper' 
                  ? '직작이 더 이득이에요' 
                  : '구매가 더 이득이에요'
                }
              </p>
              <p className="text-xs text-muted-foreground">
                {calculation.verdict === 'cheaper' ? '직작하면 ' : '구매하면 '}
                {formatNumber(Math.abs(calculation.difference))}
                {' '}정도 더 절약할 수 있어요
              </p>
            </div>
          </div>
        )}

        <div className="flex items-start gap-2 text-xs text-muted-foreground/70">
          <AlertCircle className="h-3 w-3 shrink-0 mt-0.5" />
          <span>
            기대 비용은 평균 시도 횟수(\(1/\)확률) 기준이에요. 실제 결과는 운 요소에 따라 달라질 수 있어요.
          </span>
        </div>
      </CardContent>
    </Card>
  )
}

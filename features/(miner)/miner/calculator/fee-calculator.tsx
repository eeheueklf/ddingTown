"use client"

import { useState } from "react"
import { Calculator, ArrowRight, RefreshCw } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card"
import { Input } from "@/shared/ui/input"
import { Label } from "@/shared/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs"
import { CoinIcon } from "@/shared/components/coin-icon"

const FEE_RATE = 0.05 // 5% transfer fee

export function FeeCalculator() {
  const [sellingPrice, setSellingPrice] = useState<string>("")
  const [targetProfit, setTargetProfit] = useState<string>("")

  // Calculate from selling price
  const sellingPriceNum = parseFloat(sellingPrice) || 0
  const fee = sellingPriceNum * FEE_RATE
  const netProfit = sellingPriceNum - fee
  const buyerPays = sellingPriceNum

  // Calculate from target profit (inverse)
  const targetProfitNum = parseFloat(targetProfit) || 0
  const requiredListingPrice = targetProfitNum * 1.05
  const inverseFee = targetProfitNum * 0.05


  return (
    <Card className="border-border/50 bg-card/80 backdrop-blur">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <Calculator className="h-4 w-4 text-primary" />
          수수료 계산기
          <span className="ml-auto text-xs text-muted-foreground">수수료 5%</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs defaultValue="selling" className="w-full">
          <TabsList className="grid w-full grid-cols-2 h-8">
            <TabsTrigger value="sending" className="text-xs">송금가 기준</TabsTrigger>
            <TabsTrigger value="selling" className="text-xs">판매가 기준</TabsTrigger>
          </TabsList>
          <TabsContent value="sending" className="space-y-3 mt-3">
            <div className="space-y-1.5">
              <Label htmlFor="sending-price" className="text-xs text-muted-foreground">
                송금액
              </Label>
              <Input
                id="sending-price"
                type="number"
                placeholder="송금 액수를 입력하세요"
                value={targetProfit}
                onChange={(e) => setTargetProfit(e.target.value)}
                className="h-9 bg-secondary/50"
              />
            </div>
            
            {targetProfitNum > 0 && (
              <div className="space-y-2 rounded-lg bg-secondary/30 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground flex items-center gap-1">
                    필요한 액수
                  </span>
                  <span className="font-semibold"><span className="inline-flex gap-1 font-medium font-mono">{Math.floor(Number(targetProfit)).toLocaleString('ko-KR')}<CoinIcon size={12} className="inline-block mb-0.5" /></span></span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <RefreshCw className="h-3 w-3" />
                    수수료(5%)
                  </span>
                  <span className="text-accent"><span className="inline-flex gap-1 font-medium font-mono">{Math.floor(inverseFee).toLocaleString('ko-KR')}<CoinIcon size={12} className="inline-block mb-0.5" /></span></span>
                </div>
                <div className="flex items-center justify-between text-xs border-t border-border/50 pt-2">
                  <span className="text-muted-foreground">내가 보내는 금액</span>
                  <span className="text-primary font-medium"><span className="inline-flex gap-1 font-medium font-mono">{Math.floor(requiredListingPrice).toLocaleString('ko-KR')}<CoinIcon size={12} className="inline-block mb-0.5" /></span></span>
                </div>
              </div>
            )}
          </TabsContent>
          <TabsContent value="selling" className="space-y-3 mt-3">
            <div className="space-y-1.5">
              <Label htmlFor="selling-price" className="text-xs text-muted-foreground">
                판매가
              </Label>
              <Input
                id="selling-price"
                type="number"
                placeholder="금액을 입력하세요"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                className="h-9 bg-secondary/50"
              />
            </div>
            
            {sellingPriceNum > 0 && (
              <div className="space-y-2 rounded-lg bg-secondary/30 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">수수료 (5%)</span>
                  <span className="text-destructive font-medium">-<span className="inline-flex gap-1 font-medium font-mono">{Math.floor(fee).toLocaleString('ko-KR')}<CoinIcon size={12} className="inline-block mb-0.5" /></span></span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">실수익</span>
                  <span className="text-primary font-semibold"><span className="inline-flex gap-1 font-medium font-mono">{Math.floor(netProfit).toLocaleString('ko-KR')}<CoinIcon size={12} className="inline-block mb-0.5" /></span></span>
                </div>
                <div className="flex items-center justify-between text-xs border-t border-border/50 pt-2">
                  <span className="text-muted-foreground">구매자 지불액</span>
                  <span className="font-medium"><span className="inline-flex gap-1 font-medium font-mono">{Math.floor(buyerPays).toLocaleString('ko-KR')}<CoinIcon size={12} className="inline-block mb-0.5" /></span></span>
                </div>
              </div>
            )}
          </TabsContent>
          
          
        </Tabs>
      </CardContent>
    </Card>
  )
}

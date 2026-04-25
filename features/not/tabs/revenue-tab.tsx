"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/features/not/ui/card"
import { Input } from "@/features/not/ui/input"
import { Label } from "@/features/not/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/features/not/ui/tabs"
import { ArrowRight, Calculator, Coins, TrendingDown, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

const FEE_RATE = 0.05

export function RevenueTab() {
  const [listingPrice, setListingPrice] = useState<string>("")
  const [desiredEarnings, setDesiredEarnings] = useState<string>("")

  const forwardCalc = useMemo(() => {
    const price = parseFloat(listingPrice) || 0
    const fee = price * FEE_RATE
    const takeHome = price - fee
    return { price, fee, takeHome }
  }, [listingPrice])

  const reverseCalc = useMemo(() => {
    const desired = parseFloat(desiredEarnings) || 0
    const listFor = desired / (1 - FEE_RATE)
    const fee = listFor * FEE_RATE
    return { desired, listFor, fee }
  }, [desiredEarnings])

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-foreground">Revenue Calculator</h2>
        <p className="text-muted-foreground">Understand your earnings after the 5% marketplace fee</p>
      </div>

      {/* Floating Fee Card */}
      <Card className="glass-card border-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent pointer-events-none" />
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/25">
              <Coins className="h-6 w-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl">The 5% Hub</CardTitle>
              <CardDescription>Calculate your actual take-home pay</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="forward" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="forward" className="gap-2">
                <TrendingDown className="h-4 w-4" />
                Standard Calculator
              </TabsTrigger>
              <TabsTrigger value="reverse" className="gap-2">
                <Sparkles className="h-4 w-4" />
                Reverse Calculator
              </TabsTrigger>
            </TabsList>

            <TabsContent value="forward" className="space-y-6">
              <div className="grid md:grid-cols-3 gap-6 items-end">
                {/* Input */}
                <div className="space-y-2">
                  <Label htmlFor="listingPrice" className="text-sm font-medium text-foreground">
                    Listing Price
                  </Label>
                  <div className="relative">
                    <Input
                      id="listingPrice"
                      type="number"
                      placeholder="e.g., 10,000,000"
                      value={listingPrice}
                      onChange={(e) => setListingPrice(e.target.value)}
                      className="pl-10 h-14 text-lg font-semibold bg-white border-2 border-border focus:border-emerald-500"
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg font-bold text-amber-500">G</span>
                  </div>
                </div>

                {/* Arrow */}
                <div className="hidden md:flex justify-center">
                  <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center">
                    <ArrowRight className="h-6 w-6 text-muted-foreground" />
                  </div>
                </div>

                {/* Results */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-red-50 border border-red-100">
                    <span className="text-sm text-red-600 font-medium">5% Fee</span>
                    <span className="text-lg font-bold text-red-600">
                      -{forwardCalc.fee.toLocaleString()}G
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                    <span className="text-sm text-emerald-700 font-medium">Take-Home</span>
                    <span className="text-2xl font-black text-emerald-700">
                      {forwardCalc.takeHome.toLocaleString()}G
                    </span>
                  </div>
                </div>
              </div>

              {/* Comparison Visual */}
              {forwardCalc.price > 0 && (
                <div className="pt-6 border-t border-border">
                  <p className="text-sm text-muted-foreground mb-4 text-center">Visual Comparison</p>
                  <div className="space-y-3">
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-medium w-28 text-right text-muted-foreground">Listed</span>
                      <div className="flex-1 h-10 rounded-lg bg-muted overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-slate-400 to-slate-500 flex items-center justify-end pr-3"
                          style={{ width: '100%' }}
                        >
                          <span className="text-white text-sm font-bold">{forwardCalc.price.toLocaleString()}G</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-medium w-28 text-right text-emerald-600">Take-Home</span>
                      <div className="flex-1 h-10 rounded-lg bg-muted overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 flex items-center justify-end pr-3"
                          style={{ width: `${(forwardCalc.takeHome / forwardCalc.price) * 100}%` }}
                        >
                          <span className="text-white text-sm font-bold">{forwardCalc.takeHome.toLocaleString()}G</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="reverse" className="space-y-6">
              <div className="text-center p-4 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 mb-6">
                <p className="text-amber-800 font-medium">
                  Enter your desired earnings, and we&apos;ll calculate the exact listing price needed.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-6 items-end">
                {/* Input */}
                <div className="space-y-2">
                  <Label htmlFor="desiredEarnings" className="text-sm font-medium text-foreground">
                    I Want to Earn
                  </Label>
                  <div className="relative">
                    <Input
                      id="desiredEarnings"
                      type="number"
                      placeholder="e.g., 10,000,000"
                      value={desiredEarnings}
                      onChange={(e) => setDesiredEarnings(e.target.value)}
                      className="pl-10 h-14 text-lg font-semibold bg-white border-2 border-border focus:border-amber-500"
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg font-bold text-amber-500">G</span>
                  </div>
                </div>

                {/* Arrow */}
                <div className="hidden md:flex justify-center">
                  <div className="h-14 w-14 rounded-full bg-amber-100 flex items-center justify-center">
                    <Calculator className="h-6 w-6 text-amber-600" />
                  </div>
                </div>

                {/* Results */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-amber-50 border border-amber-200">
                    <span className="text-sm text-amber-700 font-medium">List For</span>
                    <span className="text-2xl font-black text-amber-700">
                      {Math.ceil(reverseCalc.listFor).toLocaleString()}G
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-muted">
                    <span className="text-sm text-muted-foreground font-medium">Fee Paid</span>
                    <span className="text-lg font-bold text-muted-foreground">
                      {Math.ceil(reverseCalc.fee).toLocaleString()}G
                    </span>
                  </div>
                </div>
              </div>

              {/* Example Calculations */}
              <div className="pt-6 border-t border-border">
                <p className="text-sm text-muted-foreground mb-4">Quick References</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[1000000, 5000000, 10000000, 50000000].map((amount) => {
                    const listFor = Math.ceil(amount / (1 - FEE_RATE))
                    return (
                      <button
                        key={amount}
                        onClick={() => setDesiredEarnings(amount.toString())}
                        className={cn(
                          "p-3 rounded-xl border-2 transition-all text-left",
                          parseFloat(desiredEarnings) === amount
                            ? "border-amber-500 bg-amber-50"
                            : "border-border hover:border-amber-300"
                        )}
                      >
                        <p className="text-xs text-muted-foreground">Earn {(amount / 1000000).toFixed(0)}M</p>
                        <p className="text-sm font-bold text-foreground">{(listFor / 1000000).toFixed(2)}M</p>
                      </button>
                    )
                  })}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Tips Section */}
      <div className="grid md:grid-cols-3 gap-4">
        {[
          { title: "Pro Tip", desc: "List slightly higher to cover negotiation room", color: "emerald" },
          { title: "Market Insight", desc: "Peak trading hours: 6PM - 10PM server time", color: "amber" },
          { title: "Fee Structure", desc: "5% flat fee applies to all successful sales", color: "cyan" },
        ].map((tip) => (
          <Card key={tip.title} className="glass-card-solid border-0">
            <CardContent className="p-4">
              <p className={cn(
                "text-xs font-semibold uppercase tracking-wider mb-1",
                tip.color === 'emerald' && "text-emerald-600",
                tip.color === 'amber' && "text-amber-600",
                tip.color === 'cyan' && "text-cyan-600"
              )}>{tip.title}</p>
              <p className="text-sm text-muted-foreground">{tip.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

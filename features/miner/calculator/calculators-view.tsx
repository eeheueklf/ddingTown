"use client"

import { useState } from "react"
import { Tabs, TabsContent } from "@/features/not/ui/tabs"
import { FeeCalculator } from "./fee-calculator"
import { CraftingCalculator } from "./crafting-calculator"
import { LampValueCalculator } from "./lamp-value-calculator"
import { CalculatorTabsNav } from "./calculator-tabs-nav"

export function CalculatorsView() {
  const [activeTab, setActiveTab] = useState("crafting")

  return (
    <div className="space-y-6">
      <CalculatorHeader />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <CalculatorTabsNav />

        <TabsContent value="crafting" className="mt-6">
          <CraftingCalculator />
        </TabsContent>

        <TabsContent value="fee" className="mt-6">
          <FeeCalculator />
        </TabsContent>


        <TabsContent value="lamp" className="mt-6">
          <LampValueCalculator />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function CalculatorHeader() {
  return (
    <div className="space-y-1.5 border-b pb-5">
      <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
        광부용 계산기
      </h1>
      <p className="text-sm text-muted-foreground leading-relaxed">
        판매 수수료부터 제작 비용, 램프 가치까지 한눈에 계산합니다.
      </p>
    </div>
  )
}
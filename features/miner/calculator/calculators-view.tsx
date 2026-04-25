"use client"

import { useState } from "react"
import { Tabs, TabsContent } from "@/features/not/ui/tabs"
import { FeeCalculator } from "./fee-calculator"
import { CraftingCalculator } from "./crafting-calculator"
import { LampValueCalculator } from "./lamp-value-calculator"
import { CalculatorHeader } from "./calculator-header"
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
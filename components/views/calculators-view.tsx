"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calculator, Sparkles, Lightbulb } from "lucide-react"
import { FeeCalculator } from "@/components/features/fee-calculator"
import { CraftingCalculator } from "@/components/features/crafting-calculator"
import { LampValueCalculator } from "@/components/features/lamp-value-calculator"

export function CalculatorsView() {
  const [activeTab, setActiveTab] = useState("fee")

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">계산기</h1>
        <p className="text-muted-foreground">
          수수료 계산, 제작 비용, 램프 가치까지 한 번에
        </p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-flex">
          <TabsTrigger value="fee" className="flex items-center gap-2">
            <Calculator className="h-4 w-4" />
            <span className="hidden sm:inline">수수료 5%</span>
            <span className="sm:hidden">수수료</span>
          </TabsTrigger>
          <TabsTrigger value="crafting" className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            <span className="hidden sm:inline">제작</span>
            <span className="sm:hidden">제작</span>
          </TabsTrigger>
          <TabsTrigger value="lamp" className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4" />
            <span className="hidden sm:inline">램프 가치</span>
            <span className="sm:hidden">램프</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="fee" className="mt-6">
          <FeeCalculator />
        </TabsContent>

        <TabsContent value="crafting" className="mt-6">
          <CraftingCalculator />
        </TabsContent>

        <TabsContent value="lamp" className="mt-6">
          <LampValueCalculator />
        </TabsContent>
      </Tabs>
    </div>
  )
}

"use client"

import { useState } from "react"
import { Tabs, TabsContent } from "@/features/not/ui/tabs"
import { FeeCalculator } from "./fee-calculator"
import { CraftingCalculator } from "./crafting-calculator"
import { LampValueCalculator } from "./lamp-value-calculator"
import { Sparkles, Calculator, Lightbulb, LucideIcon } from "lucide-react"
import { TabsList, TabsTrigger } from "@/features/not/ui/tabs"

export function CalculatorsView() {
  const [activeTab, setActiveTab] = useState("crafting")

  return (
    <div className="space-y-6">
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

const ICON_MAP: Record<string, LucideIcon> = {
  Sparkles: Sparkles,
  Calculator: Calculator,
  Lightbulb: Lightbulb,
}


function CalculatorTabsNav() {
  return (
    <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-flex">
      <CalcTabsTrigger value="crafting" name="제작" icon="Sparkles" />
      <CalcTabsTrigger value="fee" name="수수료 5%" icon="BookOpen" />
      <CalcTabsTrigger value="lamp" name="램프 가치" icon="Lightbulb" />
    </TabsList>
  )
}

function CalcTabsTrigger({ value, name, icon }: { value: string, name: string, icon: string }) {
  const IconComponent = ICON_MAP[icon] || Sparkles

  return (
    <TabsTrigger value={value} className="flex items-center gap-2">
      <IconComponent className="h-4 w-4" />
      <span className="hidden sm:inline">{name}</span>
      <span className="sm:hidden">{name}</span>
    </TabsTrigger>
  )
}
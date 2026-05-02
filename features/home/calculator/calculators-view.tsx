"use client"

import { useState } from "react"
import { Tabs, TabsContent } from "@/features/not/ui/tabs"
import { EnhancementCalculator } from "./calc-enhancement"
import { TabsList, TabsTrigger } from "@/features/not/ui/tabs"
import { Sparkles, BookOpen, Coins, LucideIcon } from "lucide-react"
import { SageInfo } from "./calc-sageinfo"

export function CalculatorsView() {
  const [activeTab, setActiveTab] = useState("enhancement")

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <CalculatorTabsNav />

        <TabsContent value="enhancement" className="mt-6">
          <EnhancementCalculator />
        </TabsContent>

        <TabsContent value="sageinfo" className="mt-6">
          <SageInfo />
        </TabsContent>
      </Tabs>
    </div>
  )
}


const ICON_MAP: Record<string, LucideIcon> = {
  Sparkles: Sparkles,
  BookOpen: BookOpen,
  Coins: Coins,
}

function CalculatorTabsNav() {
  return (
    <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-flex">
      <CalcTabsTrigger value="enhancement" name="강화 계산" icon="Sparkles" />
      <CalcTabsTrigger value="sageinfo" name="도구 도감" icon="BookOpen" />
      <CalcTabsTrigger value="profit" name="수익 계산" icon="Coins" />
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
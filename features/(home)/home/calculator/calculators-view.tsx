"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs"
import { EnhancementCalculator } from "./calc-enhancement"
import { SageInfo } from "./calc-sageinfo"
import { FeeCalculator } from "@/features/(home)/home/calculator/fee-calculator"
import { SeafoodSalesCalculator } from "@/features/(home)/home/calculator/seafood-sales-calculator"
import { Sparkles, BookOpen, Coins, Fish, type LucideIcon } from "lucide-react"

const VALID_TABS = ["sageinfo", "enhancement", "fee", "seafood"] as const
type TabValue = typeof VALID_TABS[number]
const DEFAULT_TAB: TabValue = "sageinfo"

function isValidTab(v: string | null): v is TabValue {
  return v !== null && (VALID_TABS as readonly string[]).includes(v)
}

export function CalculatorsView() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const tabParam = searchParams.get("tab")
  const [activeTab, setActiveTab] = useState<TabValue>(isValidTab(tabParam) ? tabParam : DEFAULT_TAB)

  useEffect(() => {
    if (isValidTab(tabParam) && tabParam !== activeTab) {
      setActiveTab(tabParam)
    }
  }, [tabParam, activeTab])

  const handleChange = (next: string) => {
    if (!isValidTab(next)) return
    setActiveTab(next)
    const params = new URLSearchParams(searchParams.toString())
    if (next === DEFAULT_TAB) params.delete("tab")
    else params.set("tab", next)
    const qs = params.toString()
    router.replace(`/home/calculator${qs ? `?${qs}` : ""}`, { scroll: false })
  }

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={handleChange} className="w-full">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-flex">
          <Trigger value="sageinfo" name="도구 도감" Icon={BookOpen} />
          <Trigger value="enhancement" name="강화 계산" Icon={Sparkles} />
          <Trigger value="fee" name="수수료 5%" Icon={Coins} />
          <Trigger value="seafood" name="어패류 판매" Icon={Fish} />
        </TabsList>

        <TabsContent value="sageinfo" className="mt-6"><SageInfo /></TabsContent>
        <TabsContent value="enhancement" className="mt-6"><EnhancementCalculator /></TabsContent>
        <TabsContent value="fee" className="mt-6"><FeeCalculator /></TabsContent>
        <TabsContent value="seafood" className="mt-6"><SeafoodSalesCalculator /></TabsContent>
      </Tabs>
    </div>
  )
}

function Trigger({ value, name, Icon }: { value: string; name: string; Icon: LucideIcon }) {
  return (
    <TabsTrigger value={value} className="flex items-center gap-1.5">
      <Icon className="h-4 w-4" />
      <span>{name}</span>
    </TabsTrigger>
  )
}

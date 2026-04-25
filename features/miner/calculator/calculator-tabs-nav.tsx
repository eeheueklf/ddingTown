import { TabsList, TabsTrigger } from "@/features/not/ui/tabs"
import { Calculator, Sparkles, Lightbulb } from "lucide-react"

export function CalculatorTabsNav() {
  return (
    <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-flex">
        
      <TabsTrigger value="crafting" className="flex items-center gap-2">
        <Sparkles className="h-4 w-4" />
        <span className="hidden sm:inline">제작</span>
        <span className="sm:hidden">제작</span>
      </TabsTrigger>
      
      <TabsTrigger value="fee" className="flex items-center gap-2">
        <Calculator className="h-4 w-4" />
        <span className="hidden sm:inline">수수료 5%</span>
        <span className="sm:hidden">수수료</span>
      </TabsTrigger>
      
      
      <TabsTrigger value="lamp" className="flex items-center gap-2">
        <Lightbulb className="h-4 w-4" />
        <span className="hidden sm:inline">램프 가치</span>
        <span className="sm:hidden">램프</span>
      </TabsTrigger>
    </TabsList>
  )
}
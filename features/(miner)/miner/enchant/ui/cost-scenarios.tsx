import { Clover, Frown } from "lucide-react"
import { Label } from "@/shared/ui/label"
import { CoinAmount } from "@/shared/components/coin-amount"
import { CraftingCalculation } from "../service/crafting-calculator-service"

interface CostScenariosProps {
  calculation: Pick<CraftingCalculation, 'luckyCost' | 'totalExpectedCost' | 'unluckyCost' | 'luckyTries' | 'avgTries' | 'unluckyTries'>
}

export function CostScenarios({ calculation }: CostScenariosProps) {
  return (
    <div className="space-y-2">
      <Label className="text-[11px] font-bold text-muted-foreground flex items-center gap-1">
        운에 따른 예상 비용
      </Label>
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-success/5 border border-success/20 p-2 rounded-md text-center">
          <div className="flex justify-center mb-1"><Clover className="h-3 w-3 text-success" /></div>
          <p className="text-[9px] text-success font-bold">운 좋음!</p>
          <p className="text-[9px] text-success/70">약 {calculation.luckyTries}회</p>
          <div className="text-[10px] font-mono"><CoinAmount amount={calculation.luckyCost} /></div>
        </div>
        <div className="bg-secondary/40 border border-border/50 p-2 rounded-md text-center">
          <div className="flex justify-center mb-1 font-bold text-xs text-muted-foreground">AVG</div>
          <p className="text-[9px] text-muted-foreground font-bold">평균 운</p>
          <p className="text-[9px] text-muted-foreground/70">약 {calculation.avgTries}회</p>
          <div className="text-[10px] font-mono"><CoinAmount amount={calculation.totalExpectedCost} /></div>
        </div>
        <div className="bg-destructive/5 border border-destructive/20 p-2 rounded-md text-center">
          <div className="flex justify-center mb-1"><Frown className="h-3 w-3 text-destructive" /></div>
          <p className="text-[9px] text-destructive font-bold">운 나쁨</p>
          <p className="text-[9px] text-destructive/70">약 {calculation.unluckyTries}회</p>
          <div className="text-[10px] font-mono"><CoinAmount amount={calculation.unluckyCost} /></div>
        </div>
      </div>
    </div>
  )
}

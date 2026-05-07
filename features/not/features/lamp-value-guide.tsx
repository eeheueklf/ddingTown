"use client"

import { useState } from "react"
import { Lightbulb, Check } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/features/not/ui/card"
import { Checkbox } from "@/features/not/ui/checkbox"
import { Label } from "@/features/not/ui/label"
import { Badge } from "@/features/not/ui/badge"
import { LAMP_PRICE_TIERS, type LampPriceTier } from "@/lib/types/pickaxe"

interface LampOption {
  id: string
  name: string
  tier: LampPriceTier['tier']
}

const AVAILABLE_LAMPS: LampOption[] = [
  { id: 'fire', name: '불꽃 램프', tier: 'epic' },
  { id: 'ice', name: '얼음 램프', tier: 'rare' },
  { id: 'thunder', name: '번개 램프', tier: 'legendary' },
  { id: 'earth', name: '대지 램프', tier: 'common' },
  { id: 'void', name: '공허 램프', tier: 'legendary' },
  { id: 'wind', name: '바람 램프', tier: 'rare' },
  { id: 'water', name: '물 램프', tier: 'common' },
  { id: 'light', name: '빛 램프', tier: 'epic' },
]

const tierColors: Record<LampPriceTier['tier'], string> = {
  common: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  rare: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  epic: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  legendary: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
}

export function LampValueGuide() {
  const [selectedLamps, setSelectedLamps] = useState<Set<string>>(new Set())

  const toggleLamp = (id: string) => {
    setSelectedLamps(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const calculateTotalValue = () => {
    let minTotal = 0
    let maxTotal = 0

    selectedLamps.forEach(id => {
      const lamp = AVAILABLE_LAMPS.find(l => l.id === id)
      if (lamp) {
        const tier = LAMP_PRICE_TIERS.find(t => t.tier === lamp.tier)
        if (tier) {
          minTotal += tier.minValue
          maxTotal += tier.maxValue
        }
      }
    })

    return { minTotal, maxTotal }
  }

  const { minTotal, maxTotal } = calculateTotalValue()

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(0)}K`
    return num.toString()
  }

  return (
    <Card className="border-border/50 bg-card/80">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Lightbulb className="h-4 w-4 text-accent" />
          램프 가치 가이드
        </CardTitle>
        <CardDescription className="text-xs">
          보유 램프를 선택하면 예상 시세를 보여드려요
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Tier Legend */}
        <div className="flex flex-wrap gap-2">
          {LAMP_PRICE_TIERS.map(tier => (
            <Badge key={tier.tier} variant="outline" className={tierColors[tier.tier]}>
              {tier.name}: {formatNumber(tier.minValue)} - {formatNumber(tier.maxValue)}
            </Badge>
          ))}
        </div>

        {/* Lamp Selection */}
        <div className="grid grid-cols-2 gap-2">
          {AVAILABLE_LAMPS.map(lamp => {
            const isSelected = selectedLamps.has(lamp.id)
            return (
              <button
                key={lamp.id}
                onClick={() => toggleLamp(lamp.id)}
                className={`
                  flex items-center gap-2 p-2 rounded-lg border text-left transition-all
                  ${isSelected 
                    ? 'bg-primary/10 border-primary/50' 
                    : 'bg-secondary/30 border-border/50 hover:border-primary/30'
                  }
                `}
              >
                <div className={`
                  h-5 w-5 rounded flex items-center justify-center shrink-0
                  ${isSelected ? 'bg-primary text-primary-foreground' : 'bg-secondary'}
                `}>
                  {isSelected && <Check className="h-3 w-3" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{lamp.name}</p>
                  <Badge variant="outline" className={`text-xs ${tierColors[lamp.tier]}`}>
                    {lamp.tier}
                  </Badge>
                </div>
              </button>
            )
          })}
        </div>

        {/* Value Display */}
        {selectedLamps.size > 0 && (
          <div className="rounded-lg bg-secondary/30 p-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">선택한 램프</span>
              <span className="font-medium">{selectedLamps.size}</span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-border/50">
              <span className="text-sm text-muted-foreground">예상 가치</span>
              <div className="text-right">
                <p className="text-lg font-bold text-primary">
                  {formatNumber(minTotal)} - {formatNumber(maxTotal)}
                </p>
                <p className="text-xs text-muted-foreground">골드</p>
              </div>
            </div>
          </div>
        )}

        {selectedLamps.size === 0 && (
          <p className="text-center text-sm text-muted-foreground py-4">
            램프를 선택하면 예상 가치를 볼 수 있어요
          </p>
        )}
      </CardContent>
    </Card>
  )
}

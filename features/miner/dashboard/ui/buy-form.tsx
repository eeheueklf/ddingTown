"use client"

import { useState } from "react"
import { Plus, Sparkles, X } from "lucide-react"
import { Button } from "@/features/not/ui/button"
import { Label } from "@/features/not/ui/label"
import { Checkbox } from "@/features/not/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/features/not/ui/select"
import { Input } from "@/features/not/ui/input"
import { formatKoreanUnit } from "@/lib/FormatKoreanUnit"
import { Badge } from "@/features/not/ui/badge"
import { ENCHANTMENT_OPTIONS, TickType } from "@/types/pickaxe"
import type { Enchantment, Lamp } from "../service/sell-service"

interface CategorySelectorProps {
  category: 'vanilla' | 'sage'
  onChange: (cat: 'vanilla' | 'sage') => void
  enhancementLevel: string
  onLevelChange: (level: string) => void
  isTickItem: boolean
  onTickItemChange: (checked: boolean) => void
  tickType: TickType | undefined 
  onTickTypeChange: (type: TickType) => void
}

// [source: 3] 리팩토링 버전
export function CategorySelector({
  category, onChange, enhancementLevel, onLevelChange, isTickItem, onTickItemChange, tickType, onTickTypeChange
}: CategorySelectorProps & { tickType?: string; onTickTypeChange: (type: 'stone' | 'deepslate') => void }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Button 
          variant={category === 'vanilla' ? 'default' : 'outline'} 
          onClick={() => onChange('vanilla')}
          className="h-10 font-bold"
        >일반 곡괭이</Button>
        <Button 
          variant={category === 'sage' ? 'default' : 'outline'} 
          onClick={() => onChange('sage')}
          className="h-10 font-bold"
        >세이지 곡괭이</Button>
      </div>

      {category === 'sage' ? (
        <div className="space-y-2 p-3 border rounded-lg bg-secondary/10">
          <Label className="text-xs font-bold flex items-center gap-1 text-primary">
            <Sparkles className="w-3 h-3" /> 세이지 곡괭이 강화 레벨
          </Label>
          <Select value={enhancementLevel} onValueChange={onLevelChange}>
            <SelectTrigger className="bg-secondary/50 h-9">
            <SelectValue />
              </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 16 }, (_, i) => (
                <SelectItem key={i} value={i.toString()}>{i}강</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : (
        <div className="space-y-3 p-3 border rounded-lg bg-secondary/10">
          <div className="flex items-center space-x-2">
            <Checkbox id="tick" checked={isTickItem} onCheckedChange={(v) => onTickItemChange(!!v)} />
            <Label htmlFor="tick" className="cursor-pointer text-sm font-medium">1틱 아이템인가요?</Label>
          </div>
          
          {isTickItem && (
            <div className="grid grid-cols-2 gap-2 animate-in fade-in slide-in-from-top-1">
              {(['stone', 'deepslate'] as const).map((type) => (
                <Button
                  key={type}
                  size="sm"
                  variant={tickType === type ? 'secondary' : 'outline'}
                  onClick={() => onTickTypeChange(type)}
                  className={`text-[10px] h-8 ${tickType === type ? 'ring-1 ring-primary/40 border-primary/40' : ''}`}
                >
                  {type === 'stone' ? '돌 1틱' : '심층암 1틱'}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}


interface PriceInputProps {
  value: string
  onChange: (value: string) => void
}

export function PriceInput({ value, onChange }: PriceInputProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="price">구매 가격 (골드)</Label>
      <Input
        id="price"
        type="number"
        placeholder="0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-secondary/50"
      />
      {value && (
        <span className="text-[10px] text-muted-foreground/80 px-1 font-medium">
          {formatKoreanUnit(Number(value))}
        </span>
      )}
    </div>
  )
}

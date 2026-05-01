"use client"

import { Button } from "@/features/not/ui/button"
import { Label } from "@/features/not/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/features/not/ui/select"
import { Input } from "@/features/not/ui/input"
import { formatKoreanUnit } from "@/lib/FormatKoreanUnit"

interface CategorySelectorProps {
  enhancementLevel: string
  onLevelChange: (level: string) => void
}

export function CategorySelector({
   enhancementLevel, onLevelChange, 
}: CategorySelectorProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>강화 레벨 [+{enhancementLevel}]</Label>
        <Select value={enhancementLevel} onValueChange={onLevelChange}>
          <SelectTrigger className="bg-secondary/50"><SelectValue /></SelectTrigger>
          <SelectContent>
            {Array.from({ length: 16 }, (_, i) => (
              <SelectItem key={i} value={i.toString()}>+{i}강</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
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
      <Label htmlFor="price">판매 가격 (골드)</Label>
      <Input
        id="price"
        type="number"
        placeholder="0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-secondary/50"
      />
      {value && (
        <span className="text-xs text-muted-foreground/80 px-1 font-medium">
          {formatKoreanUnit(Number(value))}
        </span>
      )}
    </div>
  )
}

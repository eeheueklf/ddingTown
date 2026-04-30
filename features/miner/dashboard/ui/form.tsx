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
import { ENCHANTMENT_OPTIONS } from "@/types/pickaxe"

interface CategorySelectorProps {
  category: 'vanilla' | 'sage';
  onChange: (cat: 'vanilla' | 'sage') => void;
  enhancementLevel: string;
  onLevelChange: (level: string) => void;
  isNetherite: boolean;
  onNetheriteChange: (checked: boolean) => void;
}

export function CategorySelector({ 
  category, onChange, enhancementLevel, onLevelChange, isNetherite, onNetheriteChange 
}: CategorySelectorProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Button variant={category === 'vanilla' ? 'default' : 'outline'} onClick={() => onChange('vanilla')}>일반 곡괭이</Button>
        <Button variant={category === 'sage' ? 'default' : 'outline'} onClick={() => onChange('sage')}>세이지 곡괭이</Button>
      </div>

      {category === 'sage' ? (
        <div className="space-y-2">
          <Label>강화 레벨 (+{enhancementLevel})</Label>
          <Select value={enhancementLevel} onValueChange={onLevelChange}>
            <SelectTrigger className="bg-secondary/50"><SelectValue /></SelectTrigger>
            <SelectContent>
              {Array.from({ length: 16 }, (_, i) => (
                <SelectItem key={i} value={i.toString()}>+{i}강</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : (
        <div className="flex items-center space-x-2 bg-secondary/30 p-3 rounded-lg">
          <Checkbox id="netherite" checked={isNetherite} onCheckedChange={(v) => onNetheriteChange(!!v)} />
          <Label htmlFor="netherite" className="cursor-pointer">네더라이트 곡괭이인가요?</Label>
        </div>
      )}
    </div>
  );
}

interface PriceInputProps {
  value: string;
  onChange: (value: string) => void;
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
        <span className="text-[10px] text-muted-foreground/80 px-1 font-medium">
          {formatKoreanUnit(Number(value))}
        </span>
      )}
    </div>
  );
}

// 수정됨: 불필요한 category props 제거 및 opacity 관련 데드 코드 삭제
export function OptionSettings({ metadata, enchantments, onEnchantChange }: any) {
  const [selectedEnchant, setSelectedEnchant] = useState('')
  const [selectedLevel, setSelectedLevel] = useState('')

  const handleAdd = () => {
    if (!selectedEnchant || !selectedLevel) return
    const meta = metadata?.enchants?.find((m: any) => m.name === selectedEnchant)
    if (!meta) return

    const newEnch = { metadataId: meta.id, name: meta.name, level: parseInt(selectedLevel) }
    onEnchantChange((prev: any[]) => {
      const exists = prev.find(e => e.metadataId === newEnch.metadataId)
      return exists ? prev.map(e => e.metadataId === newEnch.metadataId ? newEnch : e) : [...prev, newEnch]
    })
    setSelectedEnchant(''); setSelectedLevel('')
  }

  const selectedOpt = ENCHANTMENT_OPTIONS.find(e => e.name === selectedEnchant)

  return (
    <div className="space-y-4 p-3 border rounded-lg">
      <Label className="text-xs font-bold text-primary flex items-center gap-1">
        <Sparkles className="w-3 h-3" /> 옵션 설정
      </Label>
      
      <div className="flex gap-2">
        <Select value={selectedEnchant} onValueChange={setSelectedEnchant}>
          <SelectTrigger className="flex-1 bg-secondary/50 h-8 text-xs"><SelectValue placeholder="인챈트" /></SelectTrigger>
          <SelectContent>
            {ENCHANTMENT_OPTIONS.map(opt => <SelectItem key={opt.name} value={opt.name}>{opt.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={selectedLevel} onValueChange={setSelectedLevel} disabled={!selectedEnchant}>
          <SelectTrigger className="w-20 bg-secondary/50 h-8 text-xs"><SelectValue placeholder="Lv" /></SelectTrigger>
          <SelectContent>
            {selectedOpt && Array.from({ length: selectedOpt.maxLevel }, (_, i) => i + 1).map(lv => (
              <SelectItem key={lv} value={lv.toString()}>{lv}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button size="sm" variant="secondary" onClick={handleAdd} className="h-8"><Plus className="w-4 h-4"/></Button>
      </div>

      <div className="flex flex-wrap gap-1">
        {enchantments.map((e: any) => (
          <Badge key={e.name} variant="outline" className="text-[10px] gap-1">
            {e.name} {e.level} 
            <X className="w-3 h-3 cursor-pointer" onClick={() => onEnchantChange((prev: any[]) => prev.filter(i => i.name !== e.name))}/>
          </Badge>
        ))}
      </div>
    </div>
  )
}

export function LampSection({ metadata, lamps, onLampChange }: any) {
  const [selectedLamp, setSelectedLamp] = useState('')
  const [lampProb, setLampProb] = useState('')

  const handleAdd = () => {
    if (!selectedLamp || !lampProb) return
    const meta = (metadata?.lamps || []).find((l: any) => l.id.toString() === selectedLamp)
    if (!meta) return

    onLampChange((prev: any[]) => {
      const exists = prev.find(l => l.metadataId === meta.id)
      const newLamp = { metadataId: meta.id, name: meta.name, probability: lampProb }
      return exists ? prev.map(l => l.metadataId === meta.id ? newLamp : l) : [...prev, newLamp]
    })
    setSelectedLamp(''); setLampProb('')
  }

  return (
    <div className="space-y-4 p-3 border rounded-lg border-accent/20 bg-accent/5">
      <Label className="text-xs font-bold text-accent flex items-center gap-1">
        <Sparkles className="w-3 h-3" /> 램프 효과 설정
      </Label>
      
      <div className="flex gap-2">
        <Select value={selectedLamp} onValueChange={setSelectedLamp}>
          <SelectTrigger className="flex-1 bg-secondary/50 h-8 text-xs">
            <SelectValue placeholder="효과 선택" />
          </SelectTrigger>
          <SelectContent>
            {(metadata?.lamps || []).map((l: any) => (
              <SelectItem key={l.id} value={l.id.toString()}>{l.description_template}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input 
          className="w-20 h-8 text-xs bg-secondary/50" 
          placeholder="확률(%)" 
          value={lampProb}
          onChange={(e) => setLampProb(e.target.value)}
        />
        <Button size="sm" variant="secondary" onClick={handleAdd} className="h-8"><Plus className="w-4 h-4"/></Button>
      </div>

      <div className="flex flex-wrap gap-1">
        {lamps.map((l: any) => (
          <Badge key={l.metadataId} variant="secondary" className="text-[10px] gap-1">
            {l.name} ({l.probability}%) 
            <X className="w-3 h-3 cursor-pointer" onClick={() => onLampChange((prev: any[]) => prev.filter(item => item.metadataId !== l.metadataId))}/>
          </Badge>
        ))}
      </div>
    </div>
  )
}
import { type ReactNode } from "react"
import { type EnchantValues } from "../hooks/useCraftingCalculator"
import { Minus, Plus } from "lucide-react"
import { ENCHANT_CONFIG } from "@/lib/data/enchant"
import Image from "next/image";

interface EnchantSettingsProps {
  enchants: EnchantValues
  setEnchant: (key: keyof EnchantValues, value: number) => void
}

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX']

function EnchantStepper({ label, icon, value, onChange, max }: {
  label: string; 
  icon: ReactNode; 
  value: number; 
  onChange: (v: number) => void; 
  max: number
}) {
  return (
    // 여백(py, px)을 추가하고 부드러운 hover 효과를 넣어 독립된 버튼처럼 보이게 개선
    <div className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-muted/30 transition-colors">
      
      {/* 1. 라벨 및 현재 수치 영역 */}
      <div className="flex items-center gap-3.5">
        {/* 아이콘: 테두리를 지우고 부드러운 배경색만 남김 */}
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-muted/50">
          {icon}
        </div>
        
        {/* 라벨 + 수치 */}
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-bold text-foreground">{label}</span>
          {value === 0 ? (
            <span className="text-[11px] font-medium text-muted-foreground/50">없음</span>
          ) : (
            <span className="text-sm font-bold font-mono text-indigo-500">
              {ROMAN[value]}
            </span>
          )}
        </div>
      </div>

      {/* 2. 조작 버튼 영역 (- / +) */}
      {/* 테두리를 없애고 더 콤팩트한 bg-muted/50 사용 */}
      <div className="flex items-center gap-0.5 bg-muted/50 rounded-lg p-1">
        <button
          onClick={() => onChange(Math.max(0, value - 1))}
          disabled={value === 0}
          className="w-7 h-7 flex items-center justify-center rounded-md text-muted-foreground hover:bg-background hover:text-foreground hover:shadow-sm disabled:opacity-30 disabled:hover:bg-transparent transition-all"
        >
          <Minus className="w-4 h-4" strokeWidth={2.5} />
        </button>
        
        <button
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value === max}
          className="w-7 h-7 flex items-center justify-center rounded-md text-muted-foreground hover:bg-background hover:text-foreground hover:shadow-sm disabled:opacity-30 disabled:hover:bg-transparent transition-all"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
        </button>
      </div>
      
    </div>
  )
}

export function EnchantSettings({ enchants, setEnchant }: EnchantSettingsProps) {
  return (
    <div className="space-y-1">
      {ENCHANT_CONFIG.map(({ key, label, icon, max }) => (
        <EnchantStepper
          key={key}
          label={label}
          icon={
            <Image
              src={icon}
              alt={label}
              width={16}
              height={16}
              unoptimized
              className="object-contain [image-rendering:pixelated]"
            />
          }
          value={enchants[key]}
          onChange={(v) => setEnchant(key, v)}
          max={max}
        />
      ))}
    </div>
  )
}
import { Label } from "@/shared/ui/label"
import { Input } from "@/shared/ui/input"
import { formatKoreanUnit } from "@/lib/utils/format"

interface PriceInputProps {
  label: string
  value: string
  onChange: (value: string) => void
}

export function PriceInput({ label, value, onChange }: PriceInputProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="price">{label} 가격 (골드)</Label>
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
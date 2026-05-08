import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { EnchantBook } from "@/lib/types/enchant";
import { getEnchantBookImage } from "../hooks/useCraftingCalculator";
import Image from "next/image";
const RATE_OPTIONS = [10, 20, 30, 50]

interface BookInputRowProps {
  book: EnchantBook
  onUpdate: (id: number, updates: Partial<EnchantBook>) => void
  onRemove: (id: number) => void
}

export function BookInputRow({ book, onUpdate, onRemove }: BookInputRowProps) {
  return (
    <div className="p-4 rounded-xl bg-card border border-border shadow-sm space-y-3 relative">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Image
            src={getEnchantBookImage(book.tier)}
            alt="인챈트 북"
            width={20}
            height={20}
            unoptimized
            className="object-contain"
          />
          <span className="text-sm font-bold text-foreground">{book.name}</span>
        </div>

        <div className="flex items-center bg-muted rounded-lg p-1 gap-2">
          <button
            onClick={() => {
              if (book.count <= 1) {
                onRemove(book.id)
              } else {
                onUpdate(book.id, { count: book.count - 1 })
              }
            }}
            className="w-6 h-6 flex items-center justify-center bg-card rounded shadow-sm text-xs hover:bg-muted hover:text-destructive transition-colors font-bold"
          >
            -
          </button>
          <span className="text-xs font-bold w-4 text-center text-foreground">{book.count}</span>
          <button
            onClick={() => onUpdate(book.id, { count: book.count + 1 })}
            className="w-6 h-6 flex items-center justify-center bg-card rounded shadow-sm text-xs hover:bg-muted transition-colors font-bold"
          >
            +
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-border">
        <div className="space-y-1.5">
          <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight">개당 가격</Label>
          <div className="relative">
            <Input
              type="number"
              value={book.price || ""}
              onChange={(e) => onUpdate(book.id, { price: Number(e.target.value) })}
              className="h-9 bg-muted/50 border-border focus:bg-card"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">G</span>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight">확률</Label>
          <div className="flex bg-muted rounded-lg p-1 gap-1">
            {RATE_OPTIONS.map(r => (
              <button
                key={r}
                onClick={() => onUpdate(book.id, { rate: r })}
                className={`flex-1 h-7 rounded text-xs font-bold transition-all ${
                  book.rate === r
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >{r}%</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
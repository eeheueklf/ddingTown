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
    <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm space-y-3 relative">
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
          <span className="text-sm font-bold text-slate-700">{book.name}</span>
        </div>
        
        <div className="flex items-center bg-slate-100 rounded-lg p-1 gap-2">
          <button
            onClick={() => {
              if (book.count <= 1) {
                onRemove(book.id)
              } else {
                onUpdate(book.id, { count: book.count - 1 })
              }
            }}
            className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm text-xs hover:bg-slate-50 hover:text-red-500 transition-colors font-bold"
          >
            -
          </button>
          <span className="text-xs font-bold w-4 text-center text-slate-700">{book.count}</span>
          <button 
            onClick={() => onUpdate(book.id, { count: book.count + 1 })}
            className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm text-xs hover:bg-slate-50 transition-colors font-bold"
          >
            +
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-50">
        <div className="space-y-1.5">
          <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">개당 가격</Label>
          <div className="relative">
            <Input
              type="number"
              value={book.price || ""} // 값이 0이거나 없으면 빈 칸으로 두어 placeholder 표시
              onChange={(e) => onUpdate(book.id, { price: Number(e.target.value) })}
              className="h-9 bg-slate-50/50 border-slate-200 focus:bg-white"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">G</span>
          </div>
        </div>
        
        <div className="space-y-1.5">
          <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">확률</Label>
          <div className="flex gap-1">
            {RATE_OPTIONS.map(r => (
              <button 
                key={r}
                onClick={() => onUpdate(book.id, { rate: r })}
                className={`flex-1 h-9 rounded-lg text-xs font-bold border ${
                  book.rate === r ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-400 border-slate-200'
                }`}
              >{r}%</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
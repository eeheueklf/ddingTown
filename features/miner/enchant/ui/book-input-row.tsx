import { Trash2 } from "lucide-react"
import { Input } from "@/features/not/ui/input"
import { Label } from "@/features/not/ui/label"
import { formatKoreanUnit } from "@/lib/FormatKoreanUnit"
import { EnchantBook, getEnchantBookImage } from "../service/crafting-calculator-service"

const RATE_OPTIONS = [10, 20, 30, 50]

interface BookInputRowProps {
  book: EnchantBook
  index: number
  showDelete: boolean
  onUpdate: (id: number, updates: Partial<EnchantBook>) => void
  onRemove: (id: number) => void
}

export function BookInputRow({ book, index, showDelete, onUpdate, onRemove }: BookInputRowProps) {
  return (
    <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm space-y-3 relative overflow-hidden transition-all hover:border-blue-200 hover:shadow-md">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          {book.name ? (
            <>
              <img src={getEnchantBookImage(book.name)} alt="" className="w-5 h-5 object-contain" />
              {book.name}
            </>
          ) : `📚 ${index + 1}번째 인챈트`}
        </span>
        {showDelete && (
          <button onClick={() => onRemove(book.id)} className="text-red-400 hover:text-red-600 hover:bg-red-50 p-1 rounded-md transition-colors">
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-slate-100">
        <div className="space-y-2">
          <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">책 가격</Label>
          <div className="relative">
            <Input
              type="number"
              value={book.price}
              onChange={(e) => onUpdate(book.id, { price: e.target.value })}
              className="h-9 bg-slate-50 border-slate-200 focus:bg-white focus:ring-1 focus:ring-blue-400 focus:border-blue-400 text-sm"
              placeholder="가격 입력"
            />
            {book.price && (
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                {formatKoreanUnit(Number(book.price))}
              </span>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">성공 확률</Label>
          <div className="flex gap-1.5">
            {RATE_OPTIONS.map((rate) => (
              <button
                key={rate}
                onClick={() => onUpdate(book.id, { rate })}
                className={`flex-1 h-9 rounded-lg text-xs font-bold transition-all border shadow-sm ${
                  book.rate === rate
                    ? 'bg-blue-50 text-blue-600 border-blue-300'
                    : 'bg-white text-slate-500 border-slate-200 hover:border-blue-200 hover:bg-slate-50'
                }`}
              >
                {rate}%
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
import { EnchantBookTemplate } from "@/lib/types/enchant";
import { MINER_BOOKS, TIER_STYLES } from "@/lib/data/enchant"
import { getEnchantBookImage } from "../hooks/useCraftingCalculator";
import Image from "next/image";

function formatPrice(price: number): string {
  if (price >= 10000) {
    const man = price / 10000
    return `${man % 1 === 0 ? man : man.toFixed(1)}만`
  }
  return `${price.toLocaleString()} G`
}

interface BookCatalogProps {
  onSelectBook: (bookTemplate: EnchantBookTemplate) => void;
}

export function BookCatalog({ onSelectBook }: BookCatalogProps) {
  return (
    <div className="space-y-3">
      <span className="text-xs font-bold text-muted-foreground">인챈트 빠른 추가</span>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {MINER_BOOKS.map((book) => (
          <button
            key={book.enchantStat}
            onClick={() => onSelectBook(book)}
            className={`relative flex flex-col items-center justify-center p-3 gap-2 rounded-xl border border-border bg-card `+
                      `hover:bg-muted hover:shadow-md transition-all group `+
                      `${TIER_STYLES[book.tier]}`
                      }
          >
            {/* 우측 상단 확률 뱃지 */}
            <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-muted rounded text-[10px] font-black tracking-tighter text-muted-foreground">
              {book.rate}%
            </div>

            <Image
              src={getEnchantBookImage(book.tier)}
              alt={book.name}
              width={36}
              height={36}
              className="object-contain group-hover:-translate-y-1 transition-transform duration-200"
            />

            <div className="text-center space-y-0.5">
              <div className="text-[11px] font-bold text-foreground leading-tight break-keep">
                {book.name}
              </div>
              <div className="text-[10px] font-medium text-muted-foreground pt-1">
                {formatPrice(book.defaultPrice)}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
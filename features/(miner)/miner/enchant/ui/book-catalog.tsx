import { getEnchantBookImage } from "../service/crafting-calculator-service";

// 실제 게임 내에서 사용되는 핵심 인챈트북 리스트로 구성
const PREDEFINED_BOOKS = [
  { id: 'book_adv_eff', name: '상급 효율 인챈트북', defaultPrice: 8000, rate: 30, tier: 'epic' },
  { id: 'book_exp_touch', name: '노련한 손길', defaultPrice: 12000, rate: 30, tier: 'rare' },
  { id: 'book_haste', name: '서두름', defaultPrice: 5000, rate: 50, tier: 'rare' },
  { id: 'book_impatience', name: '조급함', defaultPrice: 15000, rate: 30, tier: 'epic' },
  { id: 'book_mending', name: '수선', defaultPrice: 30000, rate: 100, tier: 'legendary' },
];

// 등급(tier)에 따른 시각적 스타일링
const TIER_STYLES: Record<string, string> = {
  normal: 'hover:border-slate-400 text-slate-500',
  rare: 'hover:border-blue-400 text-blue-500',
  epic: 'hover:border-purple-400 text-purple-500',
  legendary: 'hover:border-yellow-400 text-yellow-600',
};

interface BookCatalogProps {
  onSelectBook: (bookTemplate: { name: string, defaultPrice: number, rate: number }) => void;
}

export function BookCatalog({ onSelectBook }: BookCatalogProps) {
  return (
    <div className="space-y-3">
      <span className="text-xs font-bold text-slate-500">마법책 빠른 추가 (클릭)</span>
      
      {/* 책 개수가 5개이므로, 모바일은 2열, PC는 유연하게 배치되도록 grid 설정 */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {PREDEFINED_BOOKS.map((book) => (
          <button
            key={book.id}
            onClick={() => onSelectBook(book)}
            className={`relative flex flex-col items-center justify-center p-3 gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:shadow-md transition-all group ${TIER_STYLES[book.tier]}`}
          >
            {/* 우측 상단 확률 뱃지 */}
            <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-black tracking-tighter text-slate-600">
              {book.rate}%
            </div>

            <img 
              src={getEnchantBookImage(book.name)} 
              alt={book.name} 
              className="w-9 h-9 object-contain group-hover:-translate-y-1 transition-transform duration-200" 
            />
            
            <div className="text-center space-y-0.5">
              {/* 이름이 길 경우(예: 상급 효율 인챈트북) 줄바꿈이 자연스럽게 되도록 처리 */}
              <div className="text-[11px] font-bold text-slate-700 leading-tight break-keep">
                {book.name}
              </div>
              <div className="text-[10px] font-medium text-slate-400 pt-1">
                {book.defaultPrice.toLocaleString()} G
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
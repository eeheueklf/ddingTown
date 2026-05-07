export interface EnchantBook {
  id: number;
  name?: string;
  price: string | number;
  rate: number; 
}

export interface CraftingCalculation {
  totalExpectedCost: number; 
  totalBooksNeeded: number;  
  totalAttempts: number;     
  luckyCost: number;         
  unluckyCost: number;       
  difference: number;        
  verdict: 'cheaper' | 'expensive' | 'neutral'; 
  effectiveMarketPrice: number; 
}

// 🌟 서버 스펙에 맞춘 정확한 프리셋 부활
let _id = 0;
const nextId = () => ++_id;

export const PRESETS = {
  eff6: (): EnchantBook[] => [
    { id: nextId(), name: "상급 효율", price: "", rate: 20 }
  ],
  haste2: (): EnchantBook[] => [
    { id: nextId(), name: "서두름 1", price: "", rate: 50 },
    { id: nextId(), name: "서두름 2", price: "", rate: 50 },
  ],
  eff9: (): EnchantBook[] => [
    { id: nextId(), name: "상급 효율 1", price: "", rate: 50 },
    { id: nextId(), name: "상급 효율 2", price: "", rate: 50 },
    { id: nextId(), name: "상급 효율 3", price: "", rate: 50 },
    { id: nextId(), name: "상급 효율 4", price: "", rate: 50 },
  ],
  haste3: (): EnchantBook[] => [
    { id: nextId(), name: "상급 효율 1", price: "", rate: 20 },
    { id: nextId(), name: "상급 효율 2", price: "", rate: 20 },
    { id: nextId(), name: "서두름 1", price: "", rate: 50 },
    { id: nextId(), name: "서두름 2", price: "", rate: 50 },
    { id: nextId(), name: "서두름 3", price: "", rate: 50 },
  ],
};

function getAttemptsByPercentile(rate: number, percentile: number): number {
  if (rate >= percentile * 100) return 1;
  const r = rate / 100;
  return Math.max(1, Math.ceil(Math.log(1 - percentile) / Math.log(1 - r)));
}

export function calculateCrafting(
  bookList: EnchantBook[],
  marketPrice: string | number,
  isRemittance: boolean
): CraftingCalculation {
  const rawMarketPrice = typeof marketPrice === 'string' ? parseFloat(marketPrice) || 0 : marketPrice;
  const effectiveMarketPrice = isRemittance ? rawMarketPrice * 1.05 : rawMarketPrice;

  let totalExpectedCost = 0;
  let totalAttempts = 0;
  let luckyCost = 0;
  let unluckyCost = 0;

  bookList.forEach((book) => {
    const p = typeof book.price === 'string' ? parseFloat(book.price) || 0 : book.price;
    const r = book.rate / 100;

    if (r > 0) {
      const expectedTries = 1 / r;
      totalAttempts += expectedTries;
      totalExpectedCost += expectedTries * p;
      luckyCost += p * getAttemptsByPercentile(book.rate, 0.10);
      unluckyCost += p * getAttemptsByPercentile(book.rate, 0.90);
    }
  });

  const difference = effectiveMarketPrice - totalExpectedCost;
  const verdict = difference > 0 ? 'cheaper' : difference < 0 ? 'expensive' : 'neutral';

  return {
    totalExpectedCost: Math.floor(totalExpectedCost),
    totalBooksNeeded: bookList.length,
    totalAttempts: Math.floor(totalAttempts * 10) / 10,
    luckyCost: Math.floor(luckyCost),
    unluckyCost: Math.floor(unluckyCost),
    difference: Math.floor(difference),
    verdict,
    effectiveMarketPrice: Math.floor(effectiveMarketPrice),
  };
}

export function getEnchantBookImage(name: string): string {
  if (name.includes("상급")) return "/img/enchant_book/mythic_general_enchant_book.png";
  return "/img/enchant_book/legendary_general_enchant_book.png";
}
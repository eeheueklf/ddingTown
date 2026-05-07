export interface EnchantBook {
  id: number;
  name?: string;
  price: string | number;
  rate: number; 
  count: number;
}

export interface CraftingCalculation {
  totalExpectedCost: number;
  totalBooksNeeded: number;
  totalAttempts: number;
  luckyCost: number;
  unluckyCost: number;
  luckyTries: number;
  avgTries: number;
  unluckyTries: number;
  difference: number;
  verdict: 'cheaper' | 'expensive' | 'neutral';
  effectiveMarketPrice: number;
}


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
  let luckyTries = 0;
  let unluckyTries = 0;

  bookList.forEach((book) => {
    const p = typeof book.price === 'string' ? parseFloat(book.price) || 0 : book.price;
    const r = book.rate / 100;
    const count = book.count || 1;

    if (r > 0) {
      const expectedTries = 1 / r;
      const unlucky = getAttemptsByPercentile(book.rate, 0.90);
      totalAttempts += expectedTries * count;
      totalExpectedCost += (expectedTries * p) * count;
      luckyCost += (p * 1) * count;
      unluckyCost += (p * unlucky) * count;
      luckyTries += 1 * count;
      unluckyTries += unlucky * count;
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
    luckyTries,
    avgTries: Math.ceil(totalAttempts),
    unluckyTries,
    difference: Math.floor(difference),
    verdict,
    effectiveMarketPrice: Math.floor(effectiveMarketPrice),
  };
}

export function getEnchantBookImage(name: string | undefined): string {
  if (name?.includes("상급")) return "/img/enchant_book/mythic_general_enchant_book.png";
  return "/img/enchant_book/legendary_general_enchant_book.png";
}
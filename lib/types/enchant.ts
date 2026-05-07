export interface EnchantBook {
  id: number;
  name?: string;
  price: string | number;
  rate: number; 
  count: number;
}

export const DEFAULT_BOOK_LIST: EnchantBook[] = []
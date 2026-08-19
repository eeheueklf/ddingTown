import { useMemo } from "react"
import { calculateCrafting } from "../service/crafting-calculator-service"
import { useLocalStorage } from "@/shared/hooks/use-local-storage"
import { STORAGE_KEYS } from "@/lib/config/storage-keys"
import { EnchantBook, EnchantBookTemplate } from "@/lib/types/enchant"
import { ENCHANT_CONFIG } from "@/lib/data/enchant"

import { cdn } from '@/lib/utils/cdn'
export interface EnchantValues {
  Mending: number
  Fortune: number
  Efficiency: number
  Reforged: number
  Haste: number
  'Vein Miner': number
  Hasten: number
}

const DEFAULT_ENCHANTS: EnchantValues = {
  Mending: 0,
  Fortune: 0,
  Efficiency: 0,
  Reforged: 0,
  Haste: 0,
  'Vein Miner': 0,
  Hasten: 0,
}

export function getEnchantBookImage(tier: string): string {
  switch (tier) {
    case "rare": return cdn("/img/shared/enchant_book/rare_general_enchant_book.png");
    case "legendary": return cdn("/img/shared/enchant_book/legendary_general_enchant_book.png");
    case "legendary_special": return cdn("/img/shared/enchant_book/legendary_special_enchant_book.png");
    case "mythic": return cdn("/img/shared/enchant_book/mythic_general_enchant_book.png");
    case "mythic_special": return cdn("/img/shared/enchant_book/mythic_special_enchant_book.png");
  }
  return cdn("/img/shared/enchant_book/mythic_special_enchant_book.png");
}

export function useCraftingCalculator() {
  const [bookList, setBookList] = useLocalStorage<EnchantBook[]>(STORAGE_KEYS.ENCHANT_BOOK_LIST, [])
  const [isRemittance] = useLocalStorage<boolean>(STORAGE_KEYS.ENCHANT_IS_REMITTANCE, false)
  const [enchants, setEnchants] = useLocalStorage<EnchantValues>(STORAGE_KEYS.ENCHANT_CURRENT_VALUES, DEFAULT_ENCHANTS)
  const [activePresetTab, setActivePresetTab] = useLocalStorage<'stone' | 'deep'>(STORAGE_KEYS.ENCHANT_PRESET_TAB, 'stone')

  const setEnchant = (key: keyof EnchantValues, value: number) => {
    setEnchants(prev => ({ ...prev, [key]: value }))
  }

  const addBook = (book: Omit<EnchantBook, 'id'>) => {
    setBookList(prev => [...prev, { ...book, id: Date.now() + Math.random() }])
  }

  const removeBook = (id: number) => {
    setBookList(prev => prev.filter(b => b.id !== id))
  }

  const updateBook = (id: number, updates: Partial<EnchantBook>) => {
    setBookList(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b))
  }

  const resetBooks = () => {
    setBookList([])
  }

  // --- 카탈로그 연동 로직 ---
    const handleSelectBookFromCatalog = (template: EnchantBookTemplate) => {
    const existingBook = bookList.find(b => b.name === template.name);
    
    if (existingBook) {
      updateBook(existingBook.id as number, { count: (existingBook.count || 1) + 1 });
    } else {
      addBook({
        name: template.name,
        price: template.defaultPrice,
        rate: template.rate,
        count: 1,
        tier: template.tier,
        key: template.key,
      });
    }
  }

  const calculation = useMemo(
    () => calculateCrafting(bookList),
    [bookList, isRemittance]
  )

  const ENCHANT_MAX = Object.fromEntries(
    ENCHANT_CONFIG.map(({ key, max }) => [key, max])
  ) as unknown as EnchantValues

  const resultEnchants = useMemo<EnchantValues>(() => {
    const fromBooks = (key: keyof EnchantValues) =>
      bookList.filter(b => b.key === key).reduce((s, b) => s + (b.count || 1), 0)
    return ENCHANT_CONFIG.reduce((acc, { key }) => {
      acc[key] = Math.min(ENCHANT_MAX[key], (enchants[key] ?? 0) + fromBooks(key))
      return acc
    }, {} as EnchantValues)
  }, [enchants, bookList])

  return {
    bookList,
    addBook,
    removeBook,
    resetBooks,
    updateBook,
    calculation,
    enchants,
    setEnchant,
    resultEnchants,
    currentEff: enchants.Efficiency,
    currentHaste: enchants.Haste,
    activePresetTab,
    setActivePresetTab,
    handleSelectBookFromCatalog,
  }
}
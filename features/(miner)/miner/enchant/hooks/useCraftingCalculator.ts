import { useMemo } from "react"
import { calculateCrafting } from "../service/crafting-calculator-service"
import { useLocalStorage } from "./useLocalStorage"
import {  EnchantBook, EnchantBookTemplate } from "@/lib/types/enchant"

export interface EnchantValues {
  efficiency: number
  haste: number
  smelter: number
  fortune: number
  rush: number
  unbreaking: number
  mending: number
}

const DEFAULT_ENCHANTS: EnchantValues = {
  efficiency: 0,
  haste: 0,
  smelter: 0,
  fortune: 0,
  rush: 0,
  unbreaking: 0,
  mending: 0,
}

export function getEnchantBookImage(tier: string): string {
  switch (tier) {
    case "rare": return "/img/enchant_book/rare_general_enchant_book.png";
    case "mythic": return "/img/enchant_book/mythic_general_enchant_book.png";
    case "legendary": return "/img/enchant_book/legendary_general_enchant_book.png";
    case "legendary_special": return "/img/enchant_book/legendary_special_enchant_book.png";
    case "mythic_special": return "/img/enchant_book/mythic_special_enchant_book.png";
  }
  return "/img/enchant_book/mythic_special_enchant_book.png";
}

export function useCraftingCalculator() {
  const [bookList, setBookList] = useLocalStorage<EnchantBook[]>('enchant-book-list', [])
  const [isRemittance, setIsRemittance] = useLocalStorage<boolean>('enchant-is-remittance', false)
  const [enchants, setEnchants] = useLocalStorage<EnchantValues>('enchant-current-values', DEFAULT_ENCHANTS)
  const [activePresetTab, setActivePresetTab] = useLocalStorage<'stone' | 'deep'>('enchant-preset-tab', 'stone')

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
        enchantStat: template.enchantStat,
      });
    }
  }

  const calculation = useMemo(
    () => calculateCrafting(bookList),
    [bookList, isRemittance]
  )

  const ENCHANT_MAX: EnchantValues = {
    efficiency: 9,
    haste: 5,
    smelter: 3,
    fortune: 5,
    rush: 3,
    unbreaking: 5,
    mending: 1,
  }

  const resultEnchants = useMemo<EnchantValues>(() => {
    const fromBooks = (key: keyof EnchantValues) =>
      bookList.filter(b => b.enchantStat === key).reduce((s, b) => s + (b.count || 1), 0)
    return (Object.keys(enchants) as (keyof EnchantValues)[]).reduce((acc, key) => {
      acc[key] = Math.min(ENCHANT_MAX[key], enchants[key] + fromBooks(key))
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
    currentEff: enchants.efficiency,
    currentHaste: enchants.haste,
    activePresetTab,
    setActivePresetTab,
    handleSelectBookFromCatalog,
  }
}
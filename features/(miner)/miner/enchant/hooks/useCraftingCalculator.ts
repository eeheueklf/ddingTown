import { useMemo } from "react"
import { calculateCrafting } from "../service/crafting-calculator-service"
import { useLocalStorage } from "./useLocalStorage"
import {  EnchantBook, EnchantBookTemplate } from "@/lib/types/enchant"

export function getEnchantBookImage(tier: string): string {
  switch (tier) {
    case "rare": return "/img/enchant_book/rare_general_enchant_book.png";
    case "mythic": return "/img/enchant_book/mythic_general_enchant_book.png";
    case "legendary_special": return "/img/enchant_book/legendary_special_enchant_book.png";
    case "mythic_special": return "/img/enchant_book/mythic_special_enchant_book.png";
  }
  return "/img/enchant_book/mythic_special_enchant_book.png";
}

export function useCraftingCalculator() {
  const [bookList, setBookList] = useLocalStorage<EnchantBook[]>('enchant-book-list', [])
  const [isRemittance, setIsRemittance] = useLocalStorage<boolean>('enchant-is-remittance', false)
  const [currentEff, setCurrentEff] = useLocalStorage<number>('enchant-current-eff', 0)
  const [currentHaste, setCurrentHaste] = useLocalStorage<number>('enchant-current-haste', 0)
  const [activePresetTab, setActivePresetTab] = useLocalStorage<'stone' | 'deep'>('enchant-preset-tab', 'stone')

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
      });
    }
  }

  const calculation = useMemo(
    () => calculateCrafting(bookList),
    [bookList, isRemittance]
  )

  const resultEff = useMemo(
    () => Math.min(9, currentEff + bookList.filter(b => b.enchantStat === 'eff').reduce((s, b) => s + (b.count || 1), 0)),
    [currentEff, bookList]
  )

  const resultHaste = useMemo(
    () => Math.min(5, currentHaste + bookList.filter(b => b.enchantStat === 'haste').reduce((s, b) => s + (b.count || 1), 0)),
    [currentHaste, bookList]
  )

  return {
    bookList,
    addBook,
    removeBook,
    resetBooks,
    updateBook,
    calculation,
    currentEff,
    setCurrentEff,
    currentHaste,
    setCurrentHaste,
    resultEff,
    resultHaste,
    activePresetTab,
    setActivePresetTab,
    handleSelectBookFromCatalog,
  }
}
import { useMemo } from "react"
import { calculateCrafting } from "../service/crafting-calculator-service"
import { useLocalStorage } from "./useLocalStorage"
import { DEFAULT_BOOK_LIST, EnchantBook } from "@/lib/types/enchant"

export function useCraftingCalculator() {
  const [bookList, setBookList] = useLocalStorage<EnchantBook[]>('enchant-book-list', DEFAULT_BOOK_LIST)
  const [isRemittance, setIsRemittance] = useLocalStorage<boolean>('enchant-is-remittance', false)
  const [currentEff, setCurrentEff] = useLocalStorage<number>('enchant-current-eff', 0)
  const [currentHaste, setCurrentHaste] = useLocalStorage<number>('enchant-current-haste', 0)
  const [activePresetTab, setActivePresetTab] = useLocalStorage<'stone' | 'deep'>('enchant-preset-tab', 'stone')

  // --- 누락되었던 상태 변경 함수들 추가 ---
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
  const handleSelectBookFromCatalog = (template: { name: string, defaultPrice: number, rate: number }) => {
    const existingBook = bookList.find(b => b.name === template.name);
    
    if (existingBook) {
      updateBook(existingBook.id, { count: (existingBook.count || 1) + 1 });
    } else {
      addBook({
        name: template.name,
        price: template.defaultPrice,
        rate: template.rate,
        count: 1
      });
    }
  }

  const applyPreset = (preset: string) => {
    const targetEff = preset === 'eff6' ? 6 : preset === 'haste3' ? 7 : preset === 'eff9' ? 9 : currentEff
    const targetHaste = preset === 'haste2' ? 2 : preset === 'haste3' ? 3 : currentHaste

    const newBookList: EnchantBook[] = []

    const neededEff = targetEff - currentEff
    if (neededEff > 0) {
      newBookList.push({ id: Date.now() + Math.random(), name: "희귀 마법책", price: 8000, rate: 30, count: neededEff })
    }

    const neededHaste = targetHaste - currentHaste
    if (neededHaste > 0) {
      newBookList.push({ id: Date.now() + Math.random(), name: "전설 마법책", price: 20000, rate: 50, count: neededHaste })
    }

    if (newBookList.length > 0) {
      setBookList(newBookList)
    } else {
      alert("이미 목표치에 도달했거나 더 높은 스펙입니다!")
    }
  }

  const calculation = useMemo(
    () => calculateCrafting(bookList),
    [bookList, isRemittance]
  )

  return {
    bookList,
    addBook,
    removeBook,
    resetBooks,
    updateBook,
    applyPreset,
    calculation,
    currentEff,
    setCurrentEff,
    currentHaste,
    setCurrentHaste,
    activePresetTab,
    setActivePresetTab,
    handleSelectBookFromCatalog,
  }
}
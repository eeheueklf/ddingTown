"use client"

import { useState, useMemo } from "react"
import { EnchantBook, calculateCrafting } from "../service/crafting-calculator-service"
import { useLocalStorage } from "./useLocalStorage"

const DEFAULT_BOOK_LIST: EnchantBook[] = []

export function useCraftingCalculator() {
  const [bookList, setBookList] = useLocalStorage<EnchantBook[]>('enchant-book-list', DEFAULT_BOOK_LIST)
  const [marketPrice] = useState("3000000")
  const [isRemittance] = useLocalStorage<boolean>('enchant-is-remittance', false)
  const [currentEff, setCurrentEff] = useLocalStorage<number>('enchant-current-eff', 0)
  const [currentHaste, setCurrentHaste] = useLocalStorage<number>('enchant-current-haste', 0)
  const [activePresetTab, setActivePresetTab] = useLocalStorage<'stone' | 'deep'>('enchant-preset-tab', 'stone')

  const addBook = () => {
    setBookList(prev => [...prev, { id: Date.now(), name: "추가 인챈트", price: "", rate: 30, count: 1 }])
  }

  const removeBook = (id: number) => {
    setBookList(prev => prev.length > 1 ? prev.filter(b => b.id !== id) : prev)
  }

  const resetBooks = () => setBookList(DEFAULT_BOOK_LIST)

  const updateBook = (id: number, updates: Partial<EnchantBook>) => {
    setBookList(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b))
  }

  const applyPreset = (preset: string) => {
    const targetEff = preset === 'eff6' ? 6 : preset === 'haste3' ? 7 : preset === 'eff9' ? 9 : currentEff
    const targetHaste = preset === 'haste2' ? 2 : preset === 'haste3' ? 3 : currentHaste

    const newBookList: EnchantBook[] = []

    const neededEff = targetEff - currentEff
    if (neededEff > 0) {
      newBookList.push({ id: Date.now() + Math.random(), name: "상급 효율", price: "", rate: 50, count: neededEff })
    }

    const neededHaste = targetHaste - currentHaste
    if (neededHaste > 0) {
      newBookList.push({ id: Date.now() + Math.random(), name: "서두름", price: "", rate: 50, count: neededHaste })
    }

    if (newBookList.length > 0) {
      setBookList(newBookList)
    } else {
      alert("이미 목표치에 도달했거나 더 높은 스펙입니다!")
    }
  }

  const calculation = useMemo(
    () => calculateCrafting(bookList, marketPrice, isRemittance),
    [bookList, marketPrice, isRemittance]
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
  }
}

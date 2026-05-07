"use client"

import { useState, useMemo } from "react"
import { EnchantBook, calculateCrafting } from "../service/crafting-calculator-service"

export function useCraftingCalculator() {
  const [bookList, setBookList] = useState<EnchantBook[]>([
    { id: Date.now(), name: "상급 효율 1", price: "6500000", rate: 50 }
  ])
  const [marketPrice, setMarketPrice] = useState("3000000")
  const [isRemittance, setIsRemittance] = useState(false)

  const [currentEff, setCurrentEff] = useState(0)
  const [currentHaste, setCurrentHaste] = useState(0)

  const addBook = () => {
    setBookList(prev => [...prev, { id: Date.now(), name: "추가 인챈트", price: "", rate: 30 }])
  }

  const removeBook = (id: number) => {
    setBookList(prev => prev.length > 1 ? prev.filter(b => b.id !== id) : prev)
  }

  const updateBook = (id: number, updates: Partial<EnchantBook>) => {
    setBookList(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b))
  }

  const applyPreset = (preset: string) => {
    let targetEff = currentEff;
    let targetHaste = currentHaste;

    if (preset === 'eff6') targetEff = 6;
    else if (preset === 'haste2') targetHaste = 2;
    else if (preset === 'haste3') { targetEff = 7; targetHaste = 3; }
    else if (preset === 'eff9') targetEff = 9;

    const newBookList: EnchantBook[] = [];

    if (targetEff > currentEff) {
      for (let i = currentEff + 1; i <= targetEff; i++) {
        newBookList.push({
          id: Date.now() + Math.random(),
          name: `상급 효율 ${i}`,
          price: "", 
          rate: 50,  
        });
      }
    }

    if (targetHaste > currentHaste) {
      for (let i = currentHaste + 1; i <= targetHaste; i++) {
        newBookList.push({
          id: Date.now() + Math.random(),
          name: `서두름 ${i}`,
          price: "",
          rate: 50,
        });
      }
    }

    if (newBookList.length > 0) {
      setBookList(newBookList);
    } else {
      alert("이미 목표치에 도달했거나 더 높은 스펙입니다!");
    }
  }

  const calculation = useMemo(
    () => calculateCrafting(bookList, marketPrice, isRemittance),
    [bookList, marketPrice, isRemittance]
  )

  return {
    bookList,
    marketPrice,
    setMarketPrice,
    isRemittance,
    setIsRemittance,
    currentEff,
    setCurrentEff,
    currentHaste,
    setCurrentHaste,
    addBook,
    removeBook,
    updateBook,
    applyPreset,
    calculation,
  }
}
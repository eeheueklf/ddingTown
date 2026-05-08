"use client"

import { AlertCircle, ChevronDown, ChevronUp, Plus, Sparkles } from "lucide-react"
import { useState, type ReactNode } from "react"
import { useCraftingCalculator } from "../hooks/useCraftingCalculator"
import { BookInputRow } from "./book-input-row"
import { CostScenarios } from "./cost-scenarios"
import { CraftingSummary } from "./crafting-summary"
import { EnchantBook } from "@/lib/types/enchant"
import { BookCatalog } from "./book-catalog"

export function MiningEnchantClient() {
  const {
    bookList,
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
    handleSelectBookFromCatalog,
  } = useCraftingCalculator()

  const [isSettingsExpanded, setIsSettingsExpanded] = useState(true)
  const [isBooksExpanded, setIsBooksExpanded] = useState(true)

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        <CraftingCalculatorHeader />

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-8">
          <div className="xl:col-span-5 space-y-4">
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <h2 className="text-lg font-bold text-foreground mb-5">개인 설정</h2>
              <div className="space-y-4">
                <Accordion
                  title={<><span className="flex h-2 w-2 rounded-full bg-blue-500" />인챈트 설정</>}
                  isExpanded={isSettingsExpanded}
                  onToggle={() => setIsSettingsExpanded(v => !v)}
                  contentClassName="py-4 px-6 space-y-5 border-t border-border animate-fade-in"
                >
                  <EnchantSettings
                    currentEff={currentEff}
                    setCurrentEff={setCurrentEff}
                    currentHaste={currentHaste}
                    setCurrentHaste={setCurrentHaste}
                  />
                </Accordion>

                <Accordion
                  title="인챈트 마법책 구성"
                  isExpanded={isBooksExpanded}
                  onToggle={() => setIsBooksExpanded(v => !v)}
                  contentClassName="py-4 px-6 border-t border-border space-y-6"
                >
                  {/* 1. 빠른 추가 카탈로그 */}
                  <BookCatalog onSelectBook={handleSelectBookFromCatalog} />

                  {/* 2. 현재 담긴 마법책 리스트 */}
                  <div className="pt-4 border-t border-border">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs text-muted-foreground font-bold">선택된 마법책</span>
                      <button
                        onClick={resetBooks}
                        className="text-[10px] text-muted-foreground hover:text-foreground underline underline-offset-2"
                      >
                        전체 비우기
                      </button>
                    </div>

                    <div className="space-y-3">
                      {bookList.length === 0 ? (
                        <div className="py-8 text-center rounded-xl border border-dashed border-border bg-muted/30 text-muted-foreground text-xs">
                          위에서 필요한 마법책을 클릭하여 담아주세요.
                        </div>
                      ) : (
                        bookList.map((book) => (
                          <BookInputRow
                            key={book.id}
                            book={book}
                            onUpdate={updateBook}
                            onRemove={removeBook}
                          />
                        ))
                      )}
                    </div>
                  </div>
                </Accordion>
              </div>
            </section>
          </div>

          <div className="xl:col-span-7 space-y-6">
            <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden mt-4">
              <CraftingSummary
                calculation={calculation}
                currentEff={currentEff}
                currentHaste={currentHaste}
                resultEff={resultEff}
                resultHaste={resultHaste}
              />
            </div>
            <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
              <CostScenarios calculation={calculation} />
            </div>
            <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted p-5 rounded-2xl border border-border leading-relaxed shadow-sm">
              <AlertCircle className="h-4 w-4 shrink-0 text-muted-foreground mt-0.5" />
              <p>
                기대 비용은 <strong className="font-semibold text-foreground">평균 시도 횟수</strong>(예: 10% 확률 시 10회) 기준입니다. 실제 결과는 운 요소에 따라 크게 달라질 수 있습니다. 본 시뮬레이터는 직작의 리스크를 파악하는 참고용으로만 사용해 주세요.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// --- Page-level sub-components ---

function CraftingCalculatorHeader() {
  return (
    <header className="bg-card border border-border rounded-2xl shadow-sm px-6 py-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="flex -space-x-2">
          <img src="/img/enchant_book/rare_general_enchant_book.png" className="h-9 w-9 object-contain" />
          <img src="/img/enchant_book/legendary_general_enchant_book.png" className="h-9 w-9 object-contain" />
          <img src="/img/enchant_book/mythic_general_enchant_book.png" className="h-9 w-9 object-contain" />
        </div>
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">Enchant Simulator</span>
          <h1 className="text-xl md:text-2xl font-black tracking-tight leading-tight text-foreground">
            곡괭이 인챈트 계산기
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">운에 따른 인챈트 비용을 확인하세요</p>
        </div>
      </div>
      <div className="hidden md:flex items-center gap-2 text-muted-foreground bg-muted px-3 py-2 rounded-xl border border-border">
        <Sparkles className="h-5 w-5" />
      </div>
    </header>
  )
}

interface AccordionProps {
  title: ReactNode
  isExpanded: boolean
  onToggle: () => void
  children: ReactNode
  contentClassName?: string
}

function Accordion({ title, isExpanded, onToggle, children, contentClassName = "py-4 px-6 border-t border-border" }: AccordionProps) {
  return (
    <div className="border border-border rounded-xl overflow-hidden transition-all duration-300">
      <button
        className="w-full p-4 flex justify-between items-center hover:bg-muted transition-colors"
        onClick={onToggle}
      >
        <span className="text-sm font-semibold text-foreground flex items-center gap-1.5">{title}</span>
        <span className="text-muted-foreground">
          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </button>
      {isExpanded && <div className={contentClassName}>{children}</div>}
    </div>
  )
}

interface EnchantSettingsProps {
  currentEff: number
  setCurrentEff: (v: number) => void
  currentHaste: number
  setCurrentHaste: (v: number) => void
}

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX']

function EnchantStepper({ label, icon, value, onChange, max }: {
  label: string; icon: ReactNode; value: number; onChange: (v: number) => void; max: number
}) {
  return (
    <div className="flex items-center justify-between bg-muted/30 border border-border rounded-xl px-4 py-3">
      <div className="flex items-center gap-2 text-sm">
        {icon}
        <span className="font-medium text-foreground">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onChange(Math.max(0, value - 1))}
          disabled={value === 0}
          className="h-7 w-7 rounded-lg border border-border bg-card hover:bg-muted disabled:opacity-25 transition-colors flex items-center justify-center font-bold text-base leading-none"
        >
          −
        </button>
        <span className="w-12 text-center text-sm font-bold font-mono text-foreground">
          {value === 0 ? '없음' : ROMAN[value]}
        </span>
        <button
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value === max}
          className="h-7 w-7 rounded-lg border border-border bg-card hover:bg-muted disabled:opacity-25 transition-colors flex items-center justify-center font-bold text-base leading-none"
        >
          +
        </button>
      </div>
    </div>
  )
}

function EnchantSettings({ currentEff, setCurrentEff, currentHaste, setCurrentHaste }: EnchantSettingsProps) {
  return (
    <div className="space-y-2">
      <EnchantStepper
        label="효율"
        icon={<img src="/img/enchant_icon/efficiency.png" className="h-4 w-4 object-contain" />}
        value={currentEff}
        onChange={setCurrentEff}
        max={9}
      />
      <EnchantStepper
        label="서두름"
        icon={<img src="/img/enchant_icon/sweeping_edge.png" className="h-4 w-4 object-contain" />}
        value={currentHaste}
        onChange={setCurrentHaste}
        max={5}
      />
    </div>
  )
}

interface BookListProps {
  bookList: EnchantBook[]
  onAdd: () => void
  onReset: () => void
  onUpdate: (id: number, updates: Partial<EnchantBook>) => void
  onRemove: (id: number) => void
}

function BookList({ bookList, onAdd, onReset, onUpdate, onRemove }: BookListProps) {
  return (
    <>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-muted-foreground">인챈트 목록</span>
        <div className="flex items-center gap-2">
          <button
            onClick={onReset}
            className="text-xs text-muted-foreground px-3 py-1.5 rounded-lg border border-border hover:bg-muted transition-colors font-medium"
          >
            초기화
          </button>
          <button
            onClick={onAdd}
            className="text-xs bg-foreground text-background px-3 py-1.5 rounded-lg hover:bg-foreground/90 transition-colors flex items-center gap-1 font-medium shadow-sm"
          >
            <Plus className="h-3 w-3" /> 추가
          </button>
        </div>
      </div>
      <div className="space-y-3">
        {bookList.map((book) => (
          <BookInputRow
            key={book.id}
            book={book}
            onUpdate={onUpdate}
            onRemove={onRemove}
          />
        ))}
      </div>
    </>
  )
}

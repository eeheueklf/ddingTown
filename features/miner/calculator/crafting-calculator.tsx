"use client"

import { useState, useMemo } from "react"
import { Sparkles, TrendingUp, TrendingDown, AlertCircle, Plus, Trash2, Clover, Frown } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/features/not/ui/card"
import { Input } from "@/features/not/ui/input"
import { Label } from "@/features/not/ui/label"
import { CoinAmount } from "@/shared/ui/coin-amount"
import { formatKoreanUnit } from "@/lib/FormatKoreanUnit"

interface EnchantBook {
  id: number
  price: string
  rate: number // 10, 20, 30
}

export function CraftingCalculator() {
  const [bookList, setBookList] = useState<EnchantBook[]>([
    { id: Date.now(), price: "500000", rate: 30 }
  ])
  const [marketPrice, setMarketPrice] = useState<string>("3000000")
  const [isRemittance, setIsRemittance] = useState<boolean>(false);

  const addBookInput = () => {
    setBookList([...bookList, { id: Date.now(), price: "", rate: 30 }])
  }

  const removeBookInput = (id: number) => {
    if (bookList.length > 1) {
      setBookList(bookList.filter(book => book.id !== id))
    }
  }

  const updateBook = (id: number, updates: Partial<EnchantBook>) => {
    setBookList(bookList.map(book => book.id === id ? { ...book, ...updates } : book))
  }

  const calculation = useMemo(() => {
    const rawMarketPrice = parseFloat(marketPrice) || 0
    const effectiveMarketPrice = isRemittance ? rawMarketPrice * 1.05 : rawMarketPrice;
    // 확률 기반 시도 횟수 계산 함수 (누적 확률 P에 도달하기 위한 시도 횟수 n)
    // n = log(1 - P) / log(1 - r)
    const getAttemptsByPercentile = (rate: number, percentile: number) => {
      if (rate >= percentile * 100) return 1; // 확률이 기준치보다 높으면 무조건 1트
      const r = rate / 100;
      const attempts = Math.log(1 - percentile) / Math.log(1 - r);
      return Math.max(1, Math.ceil(attempts)); // 최소 1회, 소수점 올림
    };
    // 2. 평균 기대 비용 (E = 1/r)
    const totalExpectedCost = bookList.reduce((sum, book) => {
      const p = parseFloat(book.price) || 0;
      const r = book.rate / 100;
      return sum + (p * (1 / r));
    }, 0);
    
    // 3. 운이 좋을 때 (상위 10% 이내 성공 기준)
    const luckyCost = bookList.reduce((sum, book) => {
      const p = parseFloat(book.price) || 0;
      const attempts = getAttemptsByPercentile(book.rate, 0.10); // 10% 기준
      return sum + (p * attempts);
    }, 0);

    // 4. 운이 없을 때 (하위 10% - 90% 성공 기준)
    const unluckyCost = bookList.reduce((sum, book) => {
      const p = parseFloat(book.price) || 0;
      const attempts = getAttemptsByPercentile(book.rate, 0.90); // 90% 기준
      return sum + (p * attempts);
    }, 0);

    const difference = effectiveMarketPrice - totalExpectedCost;
    const verdict = difference > 0 ? 'cheaper' : difference < 0 ? 'expensive' : 'neutral';

    return { 
      totalExpectedCost, 
      unluckyCost, 
      luckyCost,
      difference, 
      verdict, 
      effectiveMarketPrice }
  }, [bookList, marketPrice, isRemittance])

  return (
    <Card className="border-border/50 bg-card/80">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-success" />
              직작 계산기
            </CardTitle>
            <CardDescription className="text-xs">
              운에 따른 제작 비용 시나리오를 확인하세요
            </CardDescription>
          </div>
          <button 
            onClick={addBookInput}
            className="text-xs bg-success/10 text-success px-2 py-1.5 rounded-md hover:bg-success/20 transition-colors flex items-center gap-1 font-bold"
          >
            <Plus className="h-3 w-3" /> 인챈트 추가
          </button>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-5">
        {/* 인챈트 북 리스트 */}
        <div className="space-y-3">
          {bookList.map((book, index) => (
            <div key={book.id} className="p-3 rounded-lg bg-secondary/20 border border-border/40 space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-muted-foreground"># {index + 1}번째 인챈트</span>
                {bookList.length > 1 && (
                  <button onClick={() => removeBookInput(book.id)} className="text-destructive opacity-60 hover:opacity-100 transition-opacity">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wider">가격</Label>
                  <Input
                    type="number"
                    value={book.price}
                    onChange={(e) => updateBook(book.id, { price: e.target.value })}
                    className="h-8 bg-background/50 border-none ring-1 ring-border/50 focus:ring-success/50"
                    placeholder="가격 입력"
                  />
                  {book.price && (
                    <span className="text-xs text-muted-foreground/80 px-1 font-medium">
                      {formatKoreanUnit(Number(book.price))}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wider">성공 확률</Label>
                  <div className="flex gap-1">
                    {[10, 20, 30].map((rate) => (
                      <button
                        key={rate}
                        onClick={() => updateBook(book.id, { rate })}
                        className={`flex-1 h-8 rounded-md text-xs font-bold transition-all border ${
                          book.rate === rate 
                          ? 'bg-success text-success-foreground border-success' 
                          : 'bg-background/50 text-muted-foreground border-border hover:border-success/50'
                        }`}
                      >
                        {rate}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 완제품 시세 */}
        <div className="pt-2 border-t border-border/50">
          <div className="flex items-center justify-between mb-1.5">
            <Label htmlFor="market-price" className="text-xs font-semibold text-muted-foreground">
              완제품 시세
            </Label>
          </div>
          <Label htmlFor="market-price" className="text-xs font-semibold text-muted-foreground">완제품 시세</Label>
          <Input
            id="market-price"
            type="number"
            value={marketPrice}
            onChange={(e) => setMarketPrice(e.target.value)}
            className="h-9 bg-secondary/50 mt-1.5 border-none ring-1 ring-border/50"
            placeholder="3000000"
          />
          {marketPrice && (
            <span className="text-xs text-muted-foreground/80 px-1 font-medium">
              {formatKoreanUnit(Number(marketPrice))}
            </span>
          )}
        </div>
          

        {/* 운빨 시나리오 분석 섹션 */}
        <div className="space-y-2">
          <Label className="text-[11px] font-bold text-muted-foreground flex items-center gap-1">
             운에 따른 예상 비용
          </Label>
          <div className="grid grid-cols-3 gap-2">
            {/* 베스트 케이스 */}
            <div className="bg-success/5 border border-success/20 p-2 rounded-md text-center">
              <div className="flex justify-center mb-1"><Clover className="h-3 w-3 text-success" /></div>
              <p className="text-[9px] text-success font-bold">운 좋음!</p>
              <div className="text-xs font-mono"><CoinAmount amount={calculation.luckyCost} /></div>
            </div>
            {/* 평균 케이스 */}
            <div className="bg-secondary/40 border border-border/50 p-2 rounded-md text-center">
              <div className="flex justify-center mb-1 font-bold text-xs text-muted-foreground">AVG</div>
              <p className="text-[9px] text-muted-foreground font-bold">평균 운</p>
              <div className="text-xs font-mono"><CoinAmount amount={calculation.totalExpectedCost} /></div>
            </div>
            {/* 워스트 케이스 */}
            <div className="bg-destructive/5 border border-destructive/20 p-2 rounded-md text-center">
              <div className="flex justify-center mb-1"><Frown className="h-3 w-3 text-destructive" /></div>
              <p className="text-[9px] text-destructive font-bold">운 나쁨</p>
              <div className="text-xs font-mono"><CoinAmount amount={calculation.unluckyCost} /></div>
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-lg bg-secondary/30 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">총 기대 제작 비용</span>
            <span className="font-semibold text-accent">
              <CoinAmount amount={calculation.totalExpectedCost} />
            </span>
          </div>
          <div className="flex items-center justify-between text-sm border-t border-border/50 pt-3">
            <span className="text-muted-foreground">완제품 시세</span>
            <button
                onClick={() => setIsRemittance(!isRemittance)}
                className={`text-xs cursor-pointer px-2 py-0.5 rounded border transition-colors ${
                  isRemittance 
                  ? 'bg-amber-500/10 border-amber-500/50 text-amber-600' 
                  : 'bg-secondary/50 border-transparent text-muted-foreground'
                }`}
              >
                {isRemittance ? "송금가 적용됨 (+5%)" : "송금가 미적용"}
            </button>
            {isRemittance ? (
              <span className="font-medium">
                <CoinAmount amount={calculation.effectiveMarketPrice} />
              </span>
            ) :
            <span className="font-medium"><CoinAmount amount={parseFloat(marketPrice) || 0} /></span>
            }
          </div>
        </div>
        {/* 최종 판정 */}
        {calculation.difference !== 0 && (
          <div className={`
            flex items-center gap-3 rounded-xl p-4 border shadow-sm
            ${calculation.verdict === 'cheaper' 
              ? 'bg-success/10 border-success/30' 
              : 'bg-destructive/10 border-destructive/30'
            }
          `}>
            {calculation.verdict === 'cheaper' ? (
              <div className="p-2 bg-success/20 rounded-full"><TrendingDown className="h-5 w-5 text-success" /></div>
            ) : (
              <div className="p-2 bg-destructive/20 rounded-full"><TrendingUp className="h-5 w-5 text-destructive" /></div>
            )}
            <div className="flex-1">
              <p className={`text-sm font-black ${
                calculation.verdict === 'cheaper' ? 'text-success' : 'text-destructive'
              }`}>
                {calculation.verdict === 'cheaper' ? '직작이 훨씬 이득!' : '그냥 사는게 나아요'}
              </p>
              <div className="text-xs text-muted-foreground font-medium">
                평균적으로 
                <span className="mx-0.5"><CoinAmount amount={Math.abs(calculation.difference)}/></span>
                {calculation.verdict === 'cheaper' ? ' 더 아낍니다' : ' 손해예요'}
              </div>
              
            </div>
          </div>
        )}

        <div className="flex items-start gap-2 text-xs text-muted-foreground/70">
          <AlertCircle className="h-3 w-3 shrink-0 mt-0.5" />
          <span>
            기대 비용은 평균 시도 횟수(예: 10% 확률 시 10회) 기준이에요. 실제 결과는 운 요소에 따라 달라질 수 있어요.
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
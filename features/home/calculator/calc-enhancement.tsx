"use client"

import { useState, useMemo } from "react"
import { Sparkles, AlertCircle, Clover, Frown } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/features/not/ui/card"
import { Input } from "@/features/not/ui/input"
import { Label } from "@/features/not/ui/label"
import { CoinAmount } from "@/shared/ui/coin-amount"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/features/not/ui/select"
import { ENHANCE_DATA } from "@/lib/enhance-data"
import { ENHANCE_STONES } from "@/lib/skillInfo"

export function EnhancementCalculator() {
  const [currentLv, setCurrentLv] = useState(0)
  const [targetLv, setTargetLv] = useState(15)
  const [stonePrices, setStonePrices] = useState({
    low: String(ENHANCE_STONES.low),
    mid: String(ENHANCE_STONES.mid),
    high: String(ENHANCE_STONES.high)
  });

  const calculation = useMemo(() => {
    const getAttemptsByPercentile = (rate: number, percentile: number) => {
      if (rate >= 100) return 1;
      const r = rate / 100;
      const attempts = Math.log(1 - percentile) / Math.log(1 - r);
      return Math.max(1, Math.ceil(attempts));
    };

    const p = {
      low: parseFloat(stonePrices.low) || 0,
      mid: parseFloat(stonePrices.mid) || 0,
      high: parseFloat(stonePrices.high) || 0
    };

    const stats = {
      avg: { gold: 0, ruby: 0, low: 0, mid: 0, high: 0, total: 0, tries: 0 },
      lucky: { gold: 0, ruby: 0, low: 0, mid: 0, high: 0, total: 0, tries: 0 },
      unlucky: { gold: 0, ruby: 0, low: 0, mid: 0, high: 0, total: 0, tries: 0 }
    };

    for (let i = currentLv; i < targetLv; i++) {
      const data = ENHANCE_DATA[i];
      const avgTry = 100 / data.chance;
      const luckyTry = getAttemptsByPercentile(data.chance, 0.10); // 상위 10% 운
      const unluckyTry = getAttemptsByPercentile(data.chance, 0.90); // 하위 10% 운

      const addStats = (target: any, attempts: number) => {
        target.gold += data.gold * attempts;
        target.ruby += data.ruby * attempts;
        target.low += data.low * attempts;
        target.mid += data.mid * attempts;
        target.high += data.high * attempts;
        target.tries += attempts;
      };

      addStats(stats.avg, avgTry);
      addStats(stats.lucky, luckyTry);
      addStats(stats.unlucky, unluckyTry);
    }
    
    const calcTotal = (s: any) => s.gold + (s.low * p.low) + (s.mid * p.mid) + (s.high * p.high);
    stats.avg.total = calcTotal(stats.avg);
    stats.lucky.total = calcTotal(stats.lucky);
    stats.unlucky.total = calcTotal(stats.unlucky);


    return { ...stats };
  }, [currentLv, targetLv, stonePrices]);

  return (
    <Card className="border-border/50 bg-card/80 shadow-xl">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-amber-500" />
              강화 직작 계산기
            </CardTitle>
            <CardDescription className="text-xs">
              단계별 성공 확률을 기반으로 누적 비용을 예측합니다.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* 단계 설정 섹션 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-secondary/20 border border-border/40">
          <div className="space-y-2">
            <Label className="text-xs font-bold text-muted-foreground uppercase">현재 단계</Label>
            <Select 
              value={currentLv.toString()} 
              onValueChange={(val) => setCurrentLv(Number(val))}
            >
              <SelectTrigger className="w-full bg-secondary/50 h-9 text-xs border-none ring-1 ring-border/50">
                <SelectValue placeholder="현재 단계 선택" />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 15 }, (_, i) => (
                  <SelectItem key={i} value={i.toString()}>
                    {i}강
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-bold text-muted-foreground uppercase">목표 단계</Label>
              <Select 
                value={targetLv.toString()} 
                onValueChange={(val) => setTargetLv(Number(val))}
              >
                <SelectTrigger className="w-full bg-secondary/50 h-9 text-xs border-none ring-1 ring-border/50">
                  <SelectValue placeholder="목표 단계 선택" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 15 }, (_, i) => (
                    i >= currentLv && (
                      <SelectItem key={i + 1} value={(i + 1).toString()}>
                        {i + 1}강
                      </SelectItem>
                    )
                  ))}
                </SelectContent>
              </Select>
            </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-border/50">
          <Label className="text-[11px] font-bold text-muted-foreground uppercase">재료 시세 (G)</Label>
          <div className="grid grid-cols-3 gap-2">
            {(['low', 'mid', 'high'] as const).map((tier) => (
              <Input
                key={tier}
                type="number"
                value={stonePrices[tier]}
                onChange={(e) => setStonePrices({ ...stonePrices, [tier]: e.target.value })}
                className="h-8 bg-background/50 border-none ring-1 ring-border/50 text-xs"
                placeholder={tier}
              />
            ))}
          </div>
        </div>
        {/* 운빨 시나리오 (골드 기준) */}
        <div className="space-y-2">
          <Label className="text-[11px] font-bold text-muted-foreground flex items-center gap-1">
             운에 따른 총 예상 비용 (재료비 포함)
          </Label>
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-success/5 border border-success/20 p-2 rounded-md text-center">
              <Clover className="h-3 w-3 text-success mx-auto mb-1" />
              <p className="text-[9px] text-success font-bold">운 좋음</p>
              <p className="text-[9px] text-success/70">약 {Math.ceil(calculation.lucky.tries)}회</p>
              <div className="text-[10px] font-mono"><CoinAmount amount={calculation.lucky.total} /></div>
            </div>
            <div className="bg-secondary/40 border border-border/50 p-2 rounded-md text-center">
              <div className="text-[9px] font-bold text-muted-foreground mb-1">AVG</div>
              <p className="text-[9px] text-muted-foreground font-bold">평균 운</p>
              <p className="text-[9px] text-muted-foreground/70">약 {Math.ceil(calculation.avg.tries)}회</p>
              <div className="text-[10px] font-mono"><CoinAmount amount={calculation.avg.total} /></div>
            </div>
            <div className="bg-destructive/5 border border-destructive/20 p-2 rounded-md text-center">
              <Frown className="h-3 w-3 text-destructive mx-auto mb-1" />
              <p className="text-[9px] text-destructive font-bold">운 나쁨</p>
              <p className="text-[9px] text-destructive/70">약 {Math.ceil(calculation.unlucky.tries)}회</p>
              <div className="text-[10px] font-mono"><CoinAmount amount={calculation.unlucky.total} /></div>
            </div>
          </div>
        </div>

        {/* 상세 재료 요약 */}
        <div className="p-4 rounded-lg bg-secondary/10 border border-border/30 space-y-3">
          <p className="text-[11px] font-bold text-muted-foreground border-b border-border/30 pb-1">평균 예상 소모 재료</p>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2">
            <MaterialRow label="하급 라이프스톤" value={calculation.avg.low} />
            <MaterialRow label="중급 라이프스톤" value={calculation.avg.mid} />
            <MaterialRow label="상급 라이프스톤" value={calculation.avg.high} />
            <MaterialRow label="루비" value={calculation.avg.ruby} isRuby />
          </div>
        </div>

        {/* 단계별 1회 소모 재료 */}
        <div className="p-4 rounded-lg bg-secondary/10 border border-border/30 space-y-3">
          <p className="text-[11px] font-bold text-muted-foreground border-b border-border/30 pb-1">단계별 1회 소모 재료</p>
          <div className="overflow-x-auto">
            <table className="w-full text-[10px]">
              <thead>
                <tr className="text-muted-foreground/70 border-b border-border/20">
                  <th className="text-left py-1 pr-2 font-medium">단계</th>
                  <th className="text-center py-1 px-1 font-medium">확률</th>
                  <th className="text-right py-1 px-1 font-medium">골드</th>
                  <th className="text-right py-1 px-1 font-medium">하급</th>
                  <th className="text-right py-1 px-1 font-medium">중급</th>
                  <th className="text-right py-1 px-1 font-medium">상급</th>
                  <th className="text-right py-1 pl-1 font-medium text-rose-400">루비</th>
                </tr>
              </thead>
              <tbody>
                {ENHANCE_DATA.slice(currentLv, targetLv).map((data) => (
                  <tr key={data.lv} className="border-b border-border/10 last:border-0">
                    <td className="py-1 pr-2 font-bold text-foreground">{data.lv}강</td>
                    <td className="py-1 px-1 text-center text-muted-foreground">{data.chance}%</td>
                    <td className="py-1 px-1 text-right font-mono text-foreground">{data.gold.toLocaleString()}</td>
                    <td className="py-1 px-1 text-right font-mono text-foreground">{data.low > 0 ? data.low : '-'}</td>
                    <td className="py-1 px-1 text-right font-mono text-foreground">{data.mid > 0 ? data.mid : '-'}</td>
                    <td className="py-1 px-1 text-right font-mono text-foreground">{data.high > 0 ? data.high : '-'}</td>
                    <td className="py-1 pl-1 text-right font-mono text-rose-500">{data.ruby > 0 ? data.ruby : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex items-start gap-2 text-[10px] text-muted-foreground/70 leading-tight">
          <AlertCircle className="h-3 w-3 shrink-0" />
          <span>
            강화 단계가 올라갈수록 운에 따른 편차가 매우 큽니다. 특히 11강 이상의 5% 이하 확률 구간에서는 예상 비용의 3배 이상을 소모할 수 있음을 유의하세요.
          </span>
        </div>
      </CardContent>
    </Card>
  )
}

function MaterialRow({ label, value, isRuby = false }: { label: string, value: number, isRuby?: boolean }) {
  if (value <= 0) return null;
  return (
    <div className="flex justify-between text-xs items-center">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-mono font-bold ${isRuby ? 'text-rose-500' : 'text-foreground'}`}>
        {Math.ceil(value).toLocaleString()}
      </span>
    </div>
  )
}
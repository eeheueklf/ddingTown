import { OreType } from '@/lib/data/miner';
import Image from 'next/image';
import { CoinIcon } from '@/shared/components/coin-icon';
import { ORE_COLORS } from './ore-colors';

interface GeodePolishCardProps {
  targetOre: OreType;
  simulationResult: any;
}

export function GeodePolishCard({ targetOre, simulationResult }: GeodePolishCardProps) {
  const totalGeodes = simulationResult.refinedGeodeCount + simulationResult.rawGeodeCount;
  if (totalGeodes === 0) return null;

  const currentGeodeRevenue = simulationResult.evPolishedTotal;

  return (
    <section className="bg-card p-6 rounded-2xl border border-border shadow-sm space-y-4">
      <h3 className="text-base font-semibold text-foreground">정동석 세공</h3>

      <div className="grid grid-cols-2 gap-3">
        {/* 정동석 */}
        <div className="bg-muted p-3 rounded-xl border border-border flex items-center gap-2">
          <Image
            src={ORE_COLORS[targetOre].gemImg}
            alt={simulationResult.currentOre.gemName}
            width={28}
            height={28}
            unoptimized
            className="object-contain [image-rendering:pixelated] shrink-0"
          />
          <div className="flex flex-col gap-0.5">
            <div className="text-[10px] text-muted-foreground">{simulationResult.currentOre.gemName}</div>
            <div className="font-bold text-foreground font-mono text-sm leading-tight">
              {totalGeodes.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
            </div>
            {simulationResult.expectedDailyGemKobis > 0 && (
              <div className="text-[9px] text-amber-600 dark:text-amber-400 whitespace-nowrap">
                (코비 +{simulationResult.expectedDailyGemKobis.toLocaleString(undefined, { maximumFractionDigits: 1 })}개)
              </div>
            )}
          </div>
        </div>

        {/* 세공품 */}
        <div className="bg-muted p-3 rounded-xl border border-violet-300/40 dark:border-violet-700/40 flex items-center gap-2">
          <Image
            src={ORE_COLORS[targetOre].luxuryImg}
            alt="세공품"
            width={28}
            height={28}
            unoptimized
            className="object-contain [image-rendering:pixelated] shrink-0"
          />
          <div className="flex flex-col gap-0.5">
            <div className="text-[10px] text-muted-foreground">세공품</div>
            <div className="font-bold text-violet-600 dark:text-violet-400 font-mono text-sm leading-tight">
              {simulationResult.refinedGeodeCount.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
            </div>
            {simulationResult.rawGeodeCount > 0 && (
              <div className="text-[9px] text-muted-foreground whitespace-nowrap">
                미세공 {simulationResult.rawGeodeCount.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-2 pt-2 border-t border-border">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">세공 가능 수</span>
          <span className="font-bold font-mono text-foreground">
            {simulationResult.gemsPerDay.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">세공 가능한 세공품 수익</span>
          <div className="flex items-center gap-1">
            <span className="font-bold font-mono text-foreground">
              {Math.floor(currentGeodeRevenue).toLocaleString('ko-KR')}
            </span>
            <CoinIcon size={12} />
          </div>
        </div>
        {simulationResult.rawGeodeCount > 0 && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">전부 세공 시 예상 수익</span>
            <div className="flex items-center gap-1">
              <span className="font-bold font-mono text-violet-600 dark:text-violet-400">
                {Math.floor(simulationResult.evAllGeodePolished).toLocaleString('ko-KR')}
              </span>
              <CoinIcon size={12} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

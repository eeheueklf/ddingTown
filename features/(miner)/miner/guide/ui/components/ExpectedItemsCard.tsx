import { OreType } from '@/lib/data/miner';
import { ORE_COLORS } from './ore-colors';
import { cn } from '@/lib/utils/format';

import { cdn } from '@/lib/utils/cdn'
const LIFESTONE_CONFIG: Record<OreType, { img: string; name: string; ratio: number }> = {
  corum: { img: cdn('/img/miner/enhance/low.png'), name: '하급 라이프스톤', ratio: 1 },
  leaftone: { img: cdn('/img/miner/enhance/mid.png'), name: '중급 라이프스톤', ratio: 2 },
  serent: { img: cdn('/img/miner/enhance/high.png'), name: '상급 라이프스톤', ratio: 3 },
};

interface ExpectedItemsCardProps {
  targetOre: OreType;
  isTorchSelfMade: boolean;
  simulationResult: any;
  showLifestoneProfit: boolean;
}

export function ExpectedItemsCard({
  targetOre,
  isTorchSelfMade,
  simulationResult,
  showLifestoneProfit,
}: ExpectedItemsCardProps) {
  const lifestone = LIFESTONE_CONFIG[targetOre];
  const lifestoneCount = simulationResult.totalExpectedIngots / lifestone.ratio;
  return (
    <section className="bg-card p-6 rounded-2xl border border-border shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-foreground">예상 획득 아이템</h3>
        <div className="text-right text-xs text-muted-foreground">
          총 예상 주괴:{' '}
          <span className="font-bold text-foreground">
            {Math.floor(simulationResult.totalExpectedIngots).toLocaleString()}개
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* 1. Ores */}
        <div className={cn("bg-muted p-3 rounded-xl border border-border flex items-center justify-between", showLifestoneProfit && "opacity-40")}>
          <div className="flex items-center gap-2">
            <img
              src={ORE_COLORS[targetOre].oreImg}
              alt={simulationResult.currentOre.name}
              width={28}
              height={28}
              className="object-contain [image-rendering:pixelated] shrink-0"
            />
            <div className="text-left flex flex-col gap-0.5">
              <div className={cn("text-[10px] text-muted-foreground", showLifestoneProfit && "line-through")}>{simulationResult.currentOre.name} 광석</div>
              <div className={cn("font-bold text-foreground font-mono text-sm leading-tight", showLifestoneProfit && "line-through")}>
                {(simulationResult.expectedDailyOres + simulationResult.rouletteMinerals).toLocaleString(undefined, { maximumFractionDigits: 0 })}개
              </div>
              {simulationResult.bonusDailyOres > 0 && (
                <div className="text-[9px] text-muted-foreground whitespace-nowrap">
                  (럭키히트 +{simulationResult.bonusDailyOres.toLocaleString(undefined, { maximumFractionDigits: 0 })})
                </div>
              )}
              {simulationResult.mineralLuckBonusOres > 0 && (
                <div className="text-[9px] text-muted-foreground whitespace-nowrap">
                  (광물 행운 +
                  {simulationResult.mineralLuckBonusOres.toLocaleString(undefined, { maximumFractionDigits: 0 })}개)
                </div>
              )}
              {simulationResult.rouletteMinerals > 0 && (
                <div className="text-[9px] text-violet-600 dark:text-violet-400 whitespace-nowrap">
                  (광부 룰렛 +
                  {simulationResult.rouletteMinerals.toLocaleString(undefined, { maximumFractionDigits: 0 })}개)
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 2. Ingots */}
        <div
          className={cn("p-3 rounded-xl border flex items-center justify-between transition-colors", showLifestoneProfit && "opacity-40")}
          style={{
            backgroundColor: `${ORE_COLORS[targetOre].hex}18`,
            borderColor: `${ORE_COLORS[targetOre].hex}40`,
          }}
        >
          <div className="flex items-center gap-2">
            <img
              src={ORE_COLORS[targetOre].img}
              alt={simulationResult.currentOre.name}
              width={28}
              height={28}
              className="object-contain [image-rendering:pixelated] shrink-0"
            />
            <div className="text-left flex flex-col gap-0.5">
              <div className={cn("text-[10px]", showLifestoneProfit && "line-through")} style={{ color: ORE_COLORS[targetOre].hex }}>
                {simulationResult.currentOre.name} 주괴
              </div>
              <div
                className={cn("font-bold font-mono text-sm leading-tight", showLifestoneProfit && "line-through")}
                style={{ color: ORE_COLORS[targetOre].hex }}
              >
                {simulationResult.expectedDailyFieryIngots.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
              </div>
              {simulationResult.expectedDailyFieryIngots > 0 && (
                <div
                  className="text-[9px] whitespace-nowrap"
                  style={{ color: `${ORE_COLORS[targetOre].hex}99` }}
                >
                  (불곡 +
                  {simulationResult.expectedDailyFieryIngots.toLocaleString(undefined, { maximumFractionDigits: 1 })})
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 3. Torches */}
        <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src={cdn("/img/miner/reinforced_torch.png")}
              alt="torch"
              width={28}
              height={28}
              className="object-contain [image-rendering:pixelated] shrink-0"
            />
            <div className="text-left flex flex-col gap-0.5">
              <div className="text-[10px] text-muted-foreground">필요 횃불</div>
              <div
                className={`${isTorchSelfMade ? 'text-muted-foreground line-through' : 'text-destructive'} font-bold font-mono text-sm leading-tight`}
              >
                {Math.ceil(simulationResult.expectedDailyTorches).toLocaleString()}개
              </div>
            </div>
          </div>
        </div>

        {/* 4. Nav Points */}
        {(simulationResult.navDropRate > 0 || simulationResult.mineCartRate > 0) && (
          <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img
                src={cdn("/img/miner/mining_relic/mining_relic3.png")}
                alt="nav relic"
                width={28}
                height={28}
                className="object-contain [image-rendering:pixelated] shrink-0"
              />
              <div className="text-left flex flex-col gap-0.5">
                <div className="text-[10px] text-muted-foreground">항해 수하물 포인트</div>
                <div className="font-bold text-foreground font-mono text-sm leading-tight">
                  {Math.floor(
                    simulationResult.expectedDailyNavPoints + simulationResult.mineCartNavPoints
                  ).toLocaleString()}{' '}
                  pt
                </div>
                {simulationResult.navDropRate > 0 && (
                  <div className="text-[9px] text-muted-foreground whitespace-nowrap">
                    (드롭 확률 {(simulationResult.navDropRate * 100).toFixed(0)}%)
                  </div>
                )}
                {simulationResult.mineCartNavPoints > 0 && (
                  <div className="text-[9px] text-orange-600 dark:text-orange-400 whitespace-nowrap">
                    (광산 수레 +{Math.floor(simulationResult.mineCartNavPoints).toLocaleString()} pt)
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Mining Candy */}
        <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src={cdn("/img/miner/island/mining_candy.png")}
              alt="mining candy"
              width={28}
              height={28}
              className="object-contain [image-rendering:pixelated] shrink-0"
            />
            <div className="text-left flex flex-col gap-0.5">
              <div className="text-[10px] text-muted-foreground">광물 캔디</div>
              <div className="font-bold text-foreground font-mono text-sm leading-tight">
                {simulationResult.expectedDailyCandy.toLocaleString(undefined, { maximumFractionDigits: 1 })}개
              </div>
              <div className="text-[9px] text-muted-foreground whitespace-nowrap">
                (채광 {simulationResult.totalDestroys.toLocaleString()}회 × {(simulationResult.candyRate * 100).toFixed(0)}%)
              </div>
            </div>
          </div>
        </div>

        {simulationResult.kobiSpawnRate > 0 && (
          <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img
                src={cdn("/img/miner/mining_relic/skill_pulse.png")}
                alt="skill pulse"
                width={28}
                height={28}
                className="object-contain [image-rendering:pixelated] shrink-0"
              />
              <div className="text-left flex flex-col gap-0.5">
                <div className="text-[10px] text-muted-foreground">스킬 펄스</div>
                <div className="font-bold text-foreground font-mono text-sm leading-tight">
                  {simulationResult.expectedDailySkillPulses.toLocaleString(undefined, {
                    maximumFractionDigits: 1,
                  })}
                  개
                </div>
                <div className="text-[9px] text-muted-foreground whitespace-nowrap">
                  (코비 소환 확률 {(simulationResult.kobiSpawnRate * 100).toFixed(1)}%)
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Lifestone (라이프스톤 가공 수익 모드, 스킬 펄스 오른쪽) */}
        {showLifestoneProfit && (
          <div className="bg-amber-50 dark:bg-amber-950/30 p-3 rounded-xl border border-amber-200 dark:border-amber-800 flex items-center gap-2">
            <img
              src={lifestone.img}
              alt={lifestone.name}
              width={28}
              height={28}
              className="object-contain [image-rendering:pixelated] shrink-0"
            />
            <div className="flex flex-col gap-0.5">
              <div className="text-[10px] text-amber-700 dark:text-amber-400">{lifestone.name}</div>
              <div className="font-bold font-mono text-sm leading-tight text-amber-800 dark:text-amber-300">
                {Math.floor(lifestoneCount).toLocaleString()}개
              </div>
              <div className="text-[9px] text-amber-600/70 dark:text-amber-500/70 whitespace-nowrap">
                (주괴 {lifestone.ratio}개 → 1개)
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

import { OreType } from '@/lib/data/miner';
import Image from 'next/image';
import { ORE_COLORS } from './ore-colors';

interface ExpectedItemsCardProps {
  targetOre: OreType;
  isTorchSelfMade: boolean;
  simulationResult: any;
  gemMode: 'include' | 'exclude';
}

export function ExpectedItemsCard({
  targetOre,
  isTorchSelfMade,
  simulationResult,
  gemMode,
}: ExpectedItemsCardProps) {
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
        <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image
              src={ORE_COLORS[targetOre].oreImg}
              alt={simulationResult.currentOre.name}
              width={28}
              height={28}
              unoptimized
              className="object-contain [image-rendering:pixelated] shrink-0"
            />
            <div className="text-left flex flex-col gap-0.5">
              <div className="text-[10px] text-muted-foreground">{simulationResult.currentOre.name} 광석</div>
              <div className="font-bold text-foreground font-mono text-sm leading-tight">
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
          className="p-3 rounded-xl border flex items-center justify-between transition-colors"
          style={{
            backgroundColor: `${ORE_COLORS[targetOre].hex}18`,
            borderColor: `${ORE_COLORS[targetOre].hex}40`,
          }}
        >
          <div className="flex items-center gap-2">
            <Image
              src={ORE_COLORS[targetOre].img}
              alt={simulationResult.currentOre.name}
              width={28}
              height={28}
              unoptimized
              className="object-contain [image-rendering:pixelated] shrink-0"
            />
            <div className="text-left flex flex-col gap-0.5">
              <div className="text-[10px]" style={{ color: ORE_COLORS[targetOre].hex }}>
                {simulationResult.currentOre.name} 주괴
              </div>
              <div
                className="font-bold font-mono text-sm leading-tight"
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

        {/* 3. Gems */}
        <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image
              src={ORE_COLORS[targetOre].gemImg}
              alt={simulationResult.currentOre.gemName}
              width={28}
              height={28}
              unoptimized
              className="object-contain [image-rendering:pixelated] shrink-0"
            />
            <div className="text-left flex flex-col gap-0.5">
              <div className="text-[10px] text-muted-foreground">{simulationResult.currentOre.gemName}</div>
              <div className="font-bold text-foreground font-mono text-sm leading-tight">
                {(gemMode === 'include'
                  ? simulationResult.rawGeodeCount
                  : simulationResult.rawGeodeCount + simulationResult.refinedGeodeCount
                ).toLocaleString(undefined, { maximumFractionDigits: 1 })}개
              </div>
              {simulationResult.expectedDailyGemKobis > 0 && (
                <div className="text-[9px] text-amber-600 dark:text-amber-400 whitespace-nowrap">
                  (정동석 코비 +
                  {simulationResult.expectedDailyGemKobis.toLocaleString(undefined, { maximumFractionDigits: 1 })}개)
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4. Torches */}
        <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image
              src="/img/miner/reinforced_torch.png"
              alt="torch"
              width={28}
              height={28}
              unoptimized
              className="object-contain [image-rendering:pixelated] shrink-0"
            />
            <div className="text-left flex flex-col gap-0.5">
              <div className="text-[10px] text-muted-foreground">필요 횃불</div>
              <div
                className={`${
                  isTorchSelfMade ? 'text-muted-foreground line-through' : 'text-destructive'
                } font-bold font-mono text-sm leading-tight`}
              >
                {Math.ceil(simulationResult.expectedDailyTorches).toLocaleString()}개
              </div>
            </div>
          </div>
        </div>

        {/* 5. Polished Gems (세공품) */}
        {gemMode === 'include' && simulationResult.refinedGeodeCount > 0 && (
          <div className="bg-muted p-3 rounded-xl border border-violet-300/40 dark:border-violet-700/40 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Image
                src={ORE_COLORS[targetOre].luxuryImg}
                alt="세공품"
                width={28}
                height={28}
                unoptimized
                className="object-contain [image-rendering:pixelated] shrink-0"
              />
              <div className="text-left flex flex-col gap-0.5">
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
        )}

        {/* 6. Nav Points */}
        {(simulationResult.navDropRate > 0 || simulationResult.mineCartRate > 0) && (
          <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Image
                src="/img/miner/mining_relic/mining_relic3.png"
                alt="nav relic"
                width={28}
                height={28}
                unoptimized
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

        {/* 7. Skill Pulse (Kobi) */}
        {simulationResult.kobiSpawnRate > 0 && (
          <div className="bg-muted p-3 rounded-xl border border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Image
                src="/img/miner/mining_relic/skill_pulse.png"
                alt="skill pulse"
                width={28}
                height={28}
                unoptimized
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
      </div>
    </section>
  );
}

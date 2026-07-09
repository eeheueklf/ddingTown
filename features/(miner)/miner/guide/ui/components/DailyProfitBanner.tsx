import { CoinIcon } from '@/shared/components/coin-icon';
import { ORE_TYPES, OreType } from '@/lib/data/miner';
import Image from 'next/image';
import { ORE_COLORS } from './ore-colors';

interface DailyProfitBannerProps {
  targetOre: OreType;
  isTorchSelfMade: boolean;
  simulationResult: any;
  gemMode: 'include' | 'exclude';
  setGemMode: (v: 'include' | 'exclude') => void;
}

export function DailyProfitBanner({
  targetOre,
  isTorchSelfMade,
  simulationResult,
  gemMode,
  setGemMode,
}: DailyProfitBannerProps) {
  const displayTotal = gemMode === 'include'
    ? simulationResult.dailyExpectedGold
    : Math.floor(
        simulationResult.dailyExpectedGold -
          simulationResult.evPolishedTotal -
          simulationResult.evRawGeodeTotal +
          simulationResult.evAllGeodeRaw
      );

  return (
    <section
      className="relative overflow-hidden p-6 rounded-3xl shadow-sm border text-white"
      style={{ backgroundColor: ORE_COLORS[targetOre].hex, borderColor: ORE_COLORS[targetOre].hex }}
    >
      <div className="absolute inset-0 bg-black/40" />
      <div className="relative space-y-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h3 className="text-[11px] text-white/50 uppercase tracking-widest font-semibold">하루 예상 총수익</h3>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex text-[10px] font-semibold rounded-full overflow-hidden border border-white/20">
                <button
                  type="button"
                  onClick={() => setGemMode('include')}
                  className={`px-2.5 py-1 transition-colors ${
                    gemMode === 'include' ? 'bg-white/20 text-white' : 'text-white/50 hover:text-white/80'
                  }`}
                >
                  세공 포함
                </button>
                <button
                  type="button"
                  onClick={() => setGemMode('exclude')}
                  className={`px-2.5 py-1 transition-colors ${
                    gemMode === 'exclude' ? 'bg-white/20 text-white' : 'text-white/50 hover:text-white/80'
                  }`}
                >
                  세공 미포함
                </button>
              </div>
              <div className="flex items-center gap-1.5 text-white/50 text-xs">
                <Image
                  src={ORE_COLORS[targetOre].img}
                  alt="ore icon"
                  width={20}
                  height={20}
                  unoptimized
                  className="object-contain opacity-80 [image-rendering:pixelated]"
                />
                <span>{ORE_TYPES[targetOre].name} 기준</span>
              </div>
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-black font-mono text-4xl md:text-5xl tracking-tight">
              {Math.floor(displayTotal).toLocaleString('ko-KR')}
            </span>
            <CoinIcon size={15} />
          </div>
        </div>
        {gemMode === 'include' ? (
          <div className="pt-4 border-t border-white/20 grid grid-cols-5 gap-2 text-center">
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">가공 주괴 수익</div>
              <div className="font-mono text-sm font-bold">
                {(simulationResult.evOreTotal + simulationResult.evRouletteTotal).toLocaleString(undefined, {
                  maximumFractionDigits: 0,
                })}
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">정동석 가치</div>
              <div className="font-mono text-sm font-bold">
                {simulationResult.evRawGeodeTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">세공품 가치</div>
              <div className="font-mono text-sm font-bold">
                {simulationResult.evPolishedTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">추가 주괴</div>
              <div className="font-mono text-sm font-bold">
                {simulationResult.evFieryTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">항해 포인트</div>
              <div className="font-mono text-sm font-bold">
                {(simulationResult.evNavTotal + simulationResult.evMineCartTotal).toLocaleString(undefined, {
                  maximumFractionDigits: 0,
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="pt-4 border-t border-white/20 grid grid-cols-4 gap-2 text-center">
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">가공 주괴 수익</div>
              <div className="font-mono text-sm font-bold">
                {(simulationResult.evOreTotal + simulationResult.evRouletteTotal).toLocaleString(undefined, {
                  maximumFractionDigits: 0,
                })}
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">정동석 가치</div>
              <div className="font-mono text-sm font-bold">
                {simulationResult.evAllGeodeRaw.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">추가 주괴</div>
              <div className="font-mono text-sm font-bold">
                {simulationResult.evFieryTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">항해 포인트</div>
              <div className="font-mono text-sm font-bold">
                {(simulationResult.evNavTotal + simulationResult.evMineCartTotal).toLocaleString(undefined, {
                  maximumFractionDigits: 0,
                })}
              </div>
            </div>
          </div>
        )}
        <p className="text-[10px] text-white/50">
          * 횃불 소모값이 이미 차감된 순수익입니다.{' '}
          <span className="font-bold">{isTorchSelfMade ? '(자체 제작 0G 적용됨)' : '(상점 구입가 적용됨)'}</span>*
          세공품은 부재료 비용 차감 전 금액입니다.
        </p>
      </div>
    </section>
  );
}

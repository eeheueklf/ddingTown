import { CoinIcon } from '@/shared/components/coin-icon';
import { ORE_TYPES, OreType } from '@/lib/data/miner';
import Image from 'next/image';
import { ORE_COLORS } from './ore-colors';

const ORE_GRADIENTS: Record<OreType, { from: string; to: string }> = {
  corum:    { from: '#C9A03D', to: '#C46A3A' },
  leaftone: { from: '#8FB63B', to: '#3E8F5A' },
  serent:   { from: '#6A87C1', to: '#3D5C8F' },
};

interface DailyProfitBannerProps {
  targetOre: OreType;
  isTorchSelfMade: boolean;
  simulationResult: any;
  gemMode: 'include' | 'exclude';
  setGemMode: (v: 'include' | 'exclude') => void;
  showLifestoneProfit: boolean;
}

export function DailyProfitBanner({
  targetOre,
  isTorchSelfMade,
  simulationResult,
  gemMode,
  setGemMode,
  showLifestoneProfit,
}: DailyProfitBannerProps) {
  const baseTotal = showLifestoneProfit
    ? simulationResult.dailyExpectedGold - simulationResult.evOreTotal - simulationResult.evRouletteTotal - simulationResult.evFieryTotal + simulationResult.evLifestoneTotal
    : simulationResult.dailyExpectedGold;

  const displayTotal = gemMode === 'include'
    ? baseTotal
    : Math.floor(
        baseTotal -
          simulationResult.evPolishedTotal -
          simulationResult.evRawGeodeTotal +
          simulationResult.evAllGeodeRaw
      );

  return (
    <section
      className="relative overflow-hidden p-6 rounded-3xl shadow-sm border border-white/40 text-white"
      style={{
        backgroundImage: `linear-gradient(135deg, ${ORE_GRADIENTS[targetOre].from} 0%, ${ORE_GRADIENTS[targetOre].to} 100%)`,
      }}
    >
      <div className="relative space-y-4 [text-shadow:0_1px_2px_rgba(0,0,0,0.25)]">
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
          <div className="pt-4 border-t border-white/20 grid grid-cols-4 gap-2 text-center">
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">{showLifestoneProfit ? '라이프스톤 수익' : '가공 주괴 수익'}</div>
              <div className="font-mono text-sm font-bold">
                {showLifestoneProfit
                  ? Math.floor(simulationResult.evLifestoneTotal).toLocaleString(undefined, { maximumFractionDigits: 0 })
                  : Math.floor(simulationResult.evOreTotal + simulationResult.evRouletteTotal + simulationResult.evFieryTotal).toLocaleString(undefined, { maximumFractionDigits: 0 })}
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
              <div className="text-[10px] text-white/50">항해 포인트</div>
              <div className="font-mono text-sm font-bold">
                {(simulationResult.evNavTotal + simulationResult.evMineCartTotal).toLocaleString(undefined, {
                  maximumFractionDigits: 0,
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="pt-4 border-t border-white/20 grid grid-cols-3 gap-2 text-center">
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">{showLifestoneProfit ? '라이프스톤 수익' : '가공 주괴 수익'}</div>
              <div className="font-mono text-sm font-bold">
                {showLifestoneProfit
                  ? Math.floor(simulationResult.evLifestoneTotal).toLocaleString(undefined, { maximumFractionDigits: 0 })
                  : Math.floor(simulationResult.evOreTotal + simulationResult.evRouletteTotal + simulationResult.evFieryTotal).toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-white/50">정동석 가치</div>
              <div className="font-mono text-sm font-bold">
                {simulationResult.evAllGeodeRaw.toLocaleString(undefined, { maximumFractionDigits: 0 })}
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
          {showLifestoneProfit && ' * 라이프스톤 수익은 레시피 블록 재료 비용이 미반영된 금액입니다.'}
        </p>
      </div>
    </section>
  );
}

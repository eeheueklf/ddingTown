import { CoinIcon } from '@/shared/components/coin-icon';
import { ORE_TYPES, OreType } from '@/lib/data/miner';
import { ORE_COLORS } from './ore-colors';
import { cdn } from '@/lib/utils/cdn';

const LIFESTONE_IMGS: Record<OreType, string> = {
  corum: cdn('/img/miner/enhance/low.png'),
  leaftone: cdn('/img/miner/enhance/mid.png'),
  serent: cdn('/img/miner/enhance/high.png'),
};

const ORE_GRADIENTS: Record<OreType, { from: string; to: string }> = {
  corum: { from: '#C9A03D', to: '#C46A3A' },
  leaftone: { from: '#8FB63B', to: '#3E8F5A' },
  serent: { from: '#6A87C1', to: '#3D5C8F' },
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
                  className={`px-2.5 py-1 transition-colors ${gemMode === 'include' ? 'bg-white/20 text-white' : 'text-white/50 hover:text-white/80'
                    }`}
                >
                  세공 포함
                </button>
                <button
                  type="button"
                  onClick={() => setGemMode('exclude')}
                  className={`px-2.5 py-1 transition-colors ${gemMode === 'exclude' ? 'bg-white/20 text-white' : 'text-white/50 hover:text-white/80'
                    }`}
                >
                  세공 미포함
                </button>
              </div>
              <div className="flex items-center gap-1.5 text-white/50 text-xs">
                <img
                  src={ORE_COLORS[targetOre].img}
                  alt="ore icon"
                  width={20}
                  height={20}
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
        <div className="pt-3 border-t border-white/20 space-y-1.5">
          {[
            {
              label: showLifestoneProfit ? '라이프스톤' : `${ORE_TYPES[targetOre].name} 주괴`,
              img: showLifestoneProfit ? LIFESTONE_IMGS[targetOre] : ORE_COLORS[targetOre].img,
              revenue: showLifestoneProfit
                ? simulationResult.evLifestoneTotal
                : simulationResult.evOreTotal + simulationResult.evRouletteTotal + simulationResult.evFieryTotal,
            },
            {
              label: gemMode === 'include' ? '정동석 · 세공' : '정동석',
              img: ORE_COLORS[targetOre].gemImg,
              revenue: gemMode === 'include'
                ? simulationResult.evRawGeodeTotal + simulationResult.evPolishedTotal
                : simulationResult.evAllGeodeRaw,
            },
            {
              label: '항해포인트',
              img: cdn('/img/miner/mining_relic/mining_relic3.png'),
              revenue: simulationResult.evNavTotal + simulationResult.evMineCartTotal,
            },
            {
              label: '형광품',
              img: cdn('/img/miner/island/mining_candy.png'),
              revenue: simulationResult.evFluorescentTotal,
            },
          ].map(({ label, img, revenue }) => (
            <div key={label} className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5 text-white/70">
                <img src={img} alt={label} width={14} height={14} className="object-contain [image-rendering:pixelated]" />
                {label}
              </span>
              <span className="flex items-center gap-1.5 font-mono text-white">
                {Math.round(revenue).toLocaleString()}
                <CoinIcon size={9} />
                <span className="text-white/40 text-[10px] w-8 text-right">
                  {displayTotal > 0 ? `${Math.round((revenue / displayTotal) * 100)}%` : '0%'}
                </span>
              </span>
            </div>
          ))}
        </div>
        <p className="text-[10px] text-white/50">
          * 횃불 소모값이 이미 차감된 순수익입니다.{' '}
          세공품은 부재료 비용 차감 전 금액입니다.
          {showLifestoneProfit && ' * 라이프스톤 수익은 레시피 블록 재료 비용이 미반영된 금액입니다.'}
        </p>
      </div>
    </section>
  );
}

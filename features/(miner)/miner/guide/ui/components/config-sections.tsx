import { cn } from '@/lib/utils/format';
import { ORE_TYPES, OreType } from '@/lib/data/miner';
import Image from 'next/image';
import { ORE_COLORS } from './ore-colors';

// 1. Target Ore Selector
interface TargetOreSelectorProps {
  targetOre: OreType;
  updateConfig: (key: any, value: any) => void;
}

export function TargetOreSelector({ targetOre, updateConfig }: TargetOreSelectorProps) {
  return (
    <div>
      <label className="block text-sm font-bold mb-2">목표 광석 선택</label>
      <div className="grid grid-cols-3 gap-2">
        {(['corum', 'leaftone', 'serent'] as const).map((oreKey) => (
          <button
            key={oreKey}
            type="button"
            onClick={() => updateConfig('targetOre', oreKey)}
            className={cn(
              "py-2 px-1 rounded-lg text-sm font-bold transition-all border flex flex-col items-center",
              targetOre === oreKey
                ? ORE_COLORS[oreKey].selected
                : `bg-card text-muted-foreground border-border ${ORE_COLORS[oreKey].unselected}`
            )}
          >
            <Image
              src={ORE_COLORS[oreKey].img}
              alt={ORE_TYPES[oreKey].name}
              width={24}
              height={24}
              unoptimized
              className="mb-1 object-contain"
            />
            {ORE_TYPES[oreKey].name}
            <div
              className="text-[10px] mt-0.5 font-normal"
              style={{ color: targetOre === oreKey ? 'white' : 'var(--muted-foreground)' }}
            >
              횃불 {ORE_TYPES[oreKey].torches}개 필요
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// 2. Torch Config
interface TorchConfigProps {
  targetOre: OreType;
  isTorchSelfMade: boolean;
  torchStackPrice: number;
  updateConfig: (key: any, value: any) => void;
}

export function TorchConfig({ targetOre, isTorchSelfMade, torchStackPrice, updateConfig }: TorchConfigProps) {
  return (
    <div className="pt-4 border-t border-border">
      <label className="block text-sm text-foreground font-bold mb-2">횃불 조달</label>
      <div className="grid grid-cols-2 gap-2 mb-3">
        <button
          type="button"
          onClick={() => updateConfig('isTorchSelfMade', false)}
          className={cn(
            "py-2 px-2 rounded-lg text-sm font-medium transition-all border",
            !isTorchSelfMade
              ? 'bg-foreground text-background border-foreground'
              : 'bg-card text-muted-foreground border-border hover:border-muted-foreground'
          )}
        >
          구입
        </button>
        <button
          type="button"
          onClick={() => updateConfig('isTorchSelfMade', true)}
          className={cn(
            "py-2 px-2 rounded-lg text-sm font-medium transition-all border",
            isTorchSelfMade
              ? ORE_COLORS[targetOre].selected
              : `bg-card text-muted-foreground border-border ${ORE_COLORS[targetOre].unselected}`
          )}
        >
          자체 제작
        </button>
      </div>
      {!isTorchSelfMade && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-muted-foreground w-20 shrink-0">1세트(64개):</span>
            <input
              type="number"
              value={torchStackPrice}
              onChange={(e) => updateConfig('torchStackPrice', Number(e.target.value))}
              className="flex-1 p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-muted-foreground w-20 shrink-0">한상자 가격:</span>
            <input
              type="number"
              value={torchStackPrice * 54}
              onChange={(e) => updateConfig('torchStackPrice', Number(e.target.value) / 54)}
              className="flex-1 p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
            />
          </div>
        </div>
      )}
    </div>
  );
}

// 3. Market Price Config
interface MarketPriceConfigProps {
  ingotPrice: number;
  navPointPrice: number;
  updateConfig: (key: any, value: any) => void;
}

export function MarketPriceConfig({ ingotPrice, navPointPrice, updateConfig }: MarketPriceConfigProps) {
  return (
    <div className="pt-4 border-t border-border">
      <label className="block text-sm font-bold text-foreground mb-2">시세</label>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] text-muted-foreground mb-1">주괴 1개 가격</label>
          <input
            type="number"
            value={ingotPrice}
            onChange={(e) => updateConfig('ingotPrice', Number(e.target.value))}
            className="w-full p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
          />
        </div>
        <div>
          <label className="block text-[10px] text-muted-foreground mb-1">항해 100pt 가격</label>
          <input
            type="number"
            value={navPointPrice}
            onChange={(e) => updateConfig('navPointPrice', Number(e.target.value))}
            className="w-full p-2 border border-border rounded-lg text-sm font-mono text-right focus:outline-none focus:border-ring bg-card text-foreground"
          />
        </div>
      </div>
    </div>
  );
}

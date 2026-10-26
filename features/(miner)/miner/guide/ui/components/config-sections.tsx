import { cn } from '@/lib/utils/format';
import { ORE_TYPES, OreType } from '@/lib/data/miner';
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
            <img
              src={ORE_COLORS[oreKey].img}
              alt={ORE_TYPES[oreKey].name}
              width={24}
              height={24}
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
  updateConfig: (key: any, value: any) => void;
}

export function TorchConfig({ targetOre, isTorchSelfMade, updateConfig }: TorchConfigProps) {
  return (
    <div className="pt-4 border-t border-border">
      <label className="block text-sm text-foreground font-bold mb-2">강화 횃불</label>
      <div className="grid grid-cols-2 gap-2">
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
    </div>
  );
}


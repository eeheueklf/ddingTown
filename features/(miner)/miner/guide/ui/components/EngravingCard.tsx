import { MINER_ENGRAVING, MINER_INSCRIPTION_META } from '@/lib/data/inscription';
import { EngravingCard as SharedEngravingCard, GRADE_STYLES } from '@/shared/components/engraving-card';

import { cdn } from '@/lib/utils/cdn'
export { GRADE_STYLES };

export const ENGRAVING_KEYS = [
  { key: 'MINERAL_LUCK', simKey: 'mineralLuck', max: 4, customIcon: cdn('/img/shared/enchant_icon/engraving/lucky_miner.png') },
  { key: 'MINE_CART', simKey: 'mineCart', max: 5, customIcon: cdn('/img/shared/enchant_icon/engraving/tunnel.png') },
  { key: 'MINER_ROULETTE', simKey: 'minerRoulette', max: 5, customIcon: cdn('/img/shared/enchant_icon/engraving/surprise.png') },
  { key: 'GEM_KOBI', simKey: 'gemKobi', max: 5, customIcon: cdn('/img/shared/enchant_icon/engraving/flare.png') },
  { key: 'KOBI_SEARCH', simKey: 'kobiSearch', max: 3, customIcon: cdn('/img/shared/enchant_icon/engraving/scavenger.png') },
  { key: 'RELIC_SEARCH', simKey: 'relicSearch', max: 3, customIcon: cdn('/img/shared/enchant_icon/engraving/treasure_hunter.png') },
  { key: 'RADIANCE_SEARCH', simKey: 'radianceSearch', max: 4, customIcon: cdn('/img/shared/enchant_icon/engraving/treasure_hunter.png') },
] as const;

interface EngravingCardProps {
  engravingKey: keyof typeof MINER_ENGRAVING;
  value: number;
  max: number;
  pickaxeStage: number;
  isActive: boolean;
  onValueChange: (v: number) => void;
  customIcon?: string;
}

function getMinerEffectText(engravingKey: keyof typeof MINER_ENGRAVING, value: number): string {
  if (value === 0) return '효과 없음';
  const effectVal = MINER_ENGRAVING[engravingKey][value - 1]?.effect ?? 0;
  if (engravingKey === 'MINE_CART') return `광산 수레 등장 +${(effectVal / 10).toFixed(1)}%`;
  if (engravingKey === 'MINERAL_LUCK') return `추가 광물 획득 +${effectVal}%`;
  if (engravingKey === 'RELIC_SEARCH') return `유물 탐색 확률 +${effectVal}%`;
  if (engravingKey === 'KOBI_SEARCH') return `코비 등장 확률 +${effectVal}%`;
  if (engravingKey === 'GEM_KOBI') return `정동석 코비 변신 +${effectVal}%`;
  if (engravingKey === 'MINER_ROULETTE') return `룰렛 주사위 확률 +${effectVal}%`;
  if (engravingKey === 'RADIANCE_SEARCH') return `광채 원석 생성 +${effectVal}%`;
  return `효과 +${effectVal}%`;
}

export function EngravingCard({ engravingKey, value, max, isActive, onValueChange, customIcon }: EngravingCardProps) {
  return (
    <SharedEngravingCard
      meta={MINER_INSCRIPTION_META[engravingKey]}
      engravingData={MINER_ENGRAVING[engravingKey]}
      value={value}
      max={max}
      isActive={isActive}
      onValueChange={onValueChange}
      getEffectText={(v) => getMinerEffectText(engravingKey, v)}
      toolLabel="곡괭이"
      customIcon={customIcon}
    />
  );
}

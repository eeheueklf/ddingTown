import { cdn } from '@/lib/utils/cdn'

export type LifestoneMaterialId =
  | 'copper' | 'amethyst' | 'redstone' | 'lapis' | 'iron' | 'gold' | 'diamond'
  | 'corum' | 'leaftone' | 'serent'
  | 'cobble_bundle' | 'deep_bundle' | 'ability_stone'
  | 'lifestone_low' | 'lifestone_mid' | 'lifestone_high';

export interface LifestoneMaterialDef {
  id: LifestoneMaterialId;
  name: string;
  image?: string;
}

// 사용자가 직접 입력하는 재료 시세 그룹 (공유 시세 항목 제외)
export const LIFESTONE_MATERIAL_GROUPS: { label: string; ids: LifestoneMaterialId[]; unit: number }[] = [
  {
    label: '원석',
    ids: ['copper', 'amethyst', 'redstone', 'lapis', 'iron', 'gold', 'diamond'],
    unit: 64,
  },
  {
    label: '주괴',
    ids: ['corum', 'leaftone', 'serent'],
    unit: 1,
  },
  {
    label: '기타 재료',
    ids: ['cobble_bundle', 'deep_bundle'],
    unit: 64,
  },
];

export const LIFESTONE_MATERIALS: LifestoneMaterialDef[] = [
  { id: 'copper', name: '구리 블록', image: cdn('/img/miner/material/copper_block.webp') },
  { id: 'amethyst', name: '자수정 블록', image: cdn('/img/miner/material/amethyst_block.webp') },
  { id: 'redstone', name: '레드스톤 블록', image: cdn('/img/miner/material/redstone_block.webp') },
  { id: 'lapis', name: '청금석 블록', image: cdn('/img/miner/material/lapis_block.webp') },
  { id: 'iron', name: '철 블록', image: cdn('/img/miner/material/iron_block.webp') },
  { id: 'gold', name: '금 블록', image: cdn('/img/miner/material/gold_block.webp') },
  { id: 'diamond', name: '다이아몬드 블록', image: cdn('/img/miner/material/diamond_block.webp') },
  { id: 'corum', name: '코룸 주괴', image: cdn('/img/miner/island/corum_ingot.png') },
  { id: 'leaftone', name: '리프톤 주괴', image: cdn('/img/miner/island/leaftone_ingot.png') },
  { id: 'serent', name: '세렌트 주괴', image: cdn('/img/miner/island/serent_ingot.png') },
  { id: 'cobble_bundle', name: '조약돌 뭉치',       image: cdn('/img/miner/material/cobblestone_bundle.webp') },
  { id: 'deep_bundle',   name: '심층암 조약돌 뭉치', image: cdn('/img/miner/material/cobbled_deepslate_bundle.webp') },
  { id: 'ability_stone', name: '어빌리티스톤', image: cdn('/img/shared/ability_stone.png') },
  { id: 'lifestone_low', name: '하급 라이프스톤', image: cdn('/img/miner/enhance/low.png') },
  { id: 'lifestone_mid', name: '중급 라이프스톤', image: cdn('/img/miner/enhance/mid.png') },
  { id: 'lifestone_high', name: '상급 라이프스톤', image: cdn('/img/miner/enhance/high.png') },
];

export const LIFESTONE_MATERIAL_MAP = Object.fromEntries(
  LIFESTONE_MATERIALS.map(m => [m.id, m])
) as Record<LifestoneMaterialId, LifestoneMaterialDef>;

export interface LifestoneRecipeMaterial {
  id: LifestoneMaterialId;
  amount: number;
}

export interface LifestoneRecipe {
  output: LifestoneMaterialId;
  label: string;
  image: string;
  craftMinutes: number;
  materials: LifestoneRecipeMaterial[];
}

export const LIFESTONE_RECIPES: LifestoneRecipe[] = [
  {
    output: 'lifestone_low',
    label: '하급 라이프스톤',
    image: cdn('/img/miner/enhance/low.png'),
    craftMinutes: 1,
    materials: [
      { id: 'cobble_bundle', amount: 2 },
      { id: 'copper', amount: 8 },
      { id: 'redstone', amount: 3 },
      { id: 'corum', amount: 1 },
    ],
  },
  {
    output: 'lifestone_mid',
    label: '중급 라이프스톤',
    image: cdn('/img/miner/enhance/mid.png'),
    craftMinutes: 2,
    materials: [
      { id: 'deep_bundle', amount: 2 },
      { id: 'lapis', amount: 5 },
      { id: 'iron', amount: 5 },
      { id: 'diamond', amount: 3 },
      { id: 'leaftone', amount: 2 },
    ],
  },
  {
    output: 'lifestone_high',
    label: '상급 라이프스톤',
    image: cdn('/img/miner/enhance/high.png'),
    craftMinutes: 5,
    materials: [
      { id: 'copper', amount: 30 },
      { id: 'amethyst', amount: 20 },
      { id: 'iron', amount: 7 },
      { id: 'gold', amount: 7 },
      { id: 'diamond', amount: 5 },
      { id: 'serent', amount: 3 },
    ],
  },
  {
    output: 'ability_stone',
    label: '어빌리티스톤',
    image: cdn('/img/shared/ability_stone.png'),
    craftMinutes: 2,
    materials: [
      { id: 'corum', amount: 1 },
      { id: 'leaftone', amount: 1 },
      { id: 'serent', amount: 1 },
    ],
  },
];

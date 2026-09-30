import { cdn } from '@/lib/utils/cdn';

export type FluorescentGrade = 'NORMAL' | 'RARE' | 'EPIC' | 'LEGENDARY' | 'MYTHIC';

export const FLUORESCENT_CUBES = [
  '오르딘 큐브',
  '루미트 큐브',
  '크레온 큐브',
  '벨릭 큐브',
  '세르칸 큐브',
] as const;

export const ITEM_IMAGES: Record<string, string> = {
  // 큐브
  '오르딘 큐브': cdn('/img/miner/mini_cave/cube/ordin_cube.png'),
  '루미트 큐브': cdn('/img/miner/mini_cave/cube/lumit_cube.png'),
  '크레온 큐브': cdn('/img/miner/mini_cave/cube/creon_cube.png'),
  '벨릭 큐브': cdn('/img/miner/mini_cave/cube/velic_cube.png'),
  '세르칸 큐브': cdn('/img/miner/mini_cave/cube/serkan_cube.png'),

  // 제련품
  '오르딘 미니 망치': cdn('/img/miner/mini_cave/result/ordin_result.png'),
  '루미트 강철 방패': cdn('/img/miner/mini_cave/result/lumit_result.png'),
  '크레온 장인 석궁': cdn('/img/miner/mini_cave/result/creon_result.png'),
  '벨릭 사냥 스피어': cdn('/img/miner/mini_cave/result/velic_result.png'),
  '세르칸 초승달 단검': cdn('/img/miner/mini_cave/result/serkan_result.png'),

  // 재료 - mini_cave
  '사파이어 블록': cdn('/img/miner/mini_cave/material/sapphire_block.png'),
  '토파즈 블록': cdn('/img/miner/mini_cave/material/topaz_block.png'),
  '플래티넘 블록': cdn('/img/miner/mini_cave/material/platinum_block.png'),
  // 재료 - mining_relic
  '스킬 펄스': cdn('/img/miner/mining_relic/skill_pulse.png'),
  // 재료 - shared/vanilla
  '다이아몬드': cdn('/img/shared/vanilla/Diamond.webp'),
  '철 블록': cdn('/img/shared/vanilla/Iron_29.webp'),
  '안산암': cdn('/img/shared/vanilla/Andesite.webp'),
  '꽁꽁 언 얼음': cdn('/img/shared/vanilla/Packed_Ice.webp'),
  '청금석 블록': cdn('/img/shared/vanilla/lapis_block.png'),
  '응회암': cdn('/img/shared/vanilla/Tuff.webp'),
  '테라코타': cdn('/img/shared/vanilla/Terracotta.webp'),
  '금 블록': cdn('/img/shared/vanilla/gold_block.png'),
  '레드스톤 블록': cdn('/img/shared/vanilla/redstone_block.png'),
  '네더 석영': cdn('/img/shared/vanilla/Nether_Quartz.webp'),
  '네더랙': cdn('/img/shared/vanilla/Netherrack.webp'),
  '석탄 블록': cdn('/img/shared/vanilla/Block_of_Coal.webp'),
  '에메랄드': cdn('/img/shared/vanilla/Emerald.webp'),
  '이끼 블록': cdn('/img/shared/vanilla/Moss_Block.webp'),
  '구리 블록': cdn('/img/shared/vanilla/Copper_Block.webp'),
};

export type FluorescentRecipe = {
  id: string;
  name: string;
  grade: FluorescentGrade;
  salePrice: number;
  cube: string;
  materials: Record<string, number>;
};

export const FLUORESCENT_RECIPES: readonly FluorescentRecipe[] = [
  {
    id: 'ordin_mini_hammer',
    name: '오르딘 미니 망치',
    grade: 'NORMAL',
    salePrice: 55000,
    cube: '오르딘 큐브',
    materials: {
      '사파이어 블록': 1,
      '스킬 펄스': 1,
      '다이아몬드': 4,
      '철 블록': 2,
      '안산암': 32,
    },
  },
  {
    id: 'lumit_steel_shield',
    name: '루미트 강철 방패',
    grade: 'RARE',
    salePrice: 85000,
    cube: '루미트 큐브',
    materials: {
      '토파즈 블록': 1,
      '스킬 펄스': 1,
      '꽁꽁 언 얼음': 8,
      '청금석 블록': 8,
      '응회암': 32,
    },
  },
  {
    id: 'kreon_master_crossbow',
    name: '크레온 장인 석궁',
    grade: 'EPIC',
    salePrice: 150000,
    cube: '크레온 큐브',
    materials: {
      '플래티넘 블록': 1,
      '스킬 펄스': 2,
      '테라코타': 16,
      '금 블록': 2,
      '레드스톤 블록': 8,
    },
  },
  {
    id: 'velik_hunting_spear',
    name: '벨릭 사냥 스피어',
    grade: 'LEGENDARY',
    salePrice: 200000,
    cube: '벨릭 큐브',
    materials: {
      '토파즈 블록': 3,
      '스킬 펄스': 3,
      '네더 석영': 32,
      '네더랙': 32,
      '석탄 블록': 8,
    },
  },
  {
    id: 'sercan_crescent_dagger',
    name: '세르칸 초승달 단검',
    grade: 'MYTHIC',
    salePrice: 400000,
    cube: '세르칸 큐브',
    materials: {
      '플래티넘 블록': 5,
      '스킬 펄스': 5,
      '에메랄드': 2,
      '이끼 블록': 24,
      '구리 블록': 16,
    },
  },
] as const;

export const FLUORESCENT_SPECIAL_BLOCK_KEYS = ['토파즈 블록', '사파이어 블록', '플래티넘 블록'] as const;
export type FluorescentSpecialBlockKey = typeof FLUORESCENT_SPECIAL_BLOCK_KEYS[number];

export const FLUORESCENT_MATERIAL_CATEGORIES: { label: string; keys: string[] }[] = [
  {
    label: '특수 재료',
    keys: ['사파이어 블록', '토파즈 블록', '플래티넘 블록', '스킬 펄스'],
  },
  {
    label: '블록 재료',
    keys: ['다이아몬드', '철 블록', '꽁꽁 언 얼음', '청금석 블록', '금 블록', '레드스톤 블록', '석탄 블록', '에메랄드', '구리 블록', '이끼 블록'],
  },
  {
    label: '자연석',
    keys: ['안산암', '응회암', '테라코타', '네더 석영', '네더랙'],
  },
];

export const BASE_TAMING_RATE = 0.20;

export const FLUORESCENT_DROP_RATES: Record<FluorescentGrade, number> = {
  NORMAL: 0.45,
  RARE: 0.25,
  EPIC: 0.15,
  LEGENDARY: 0.10,
  MYTHIC: 0.05,
};

export const GRADE_STYLES: Record<FluorescentGrade, { border: string; bg: string; text: string; label: string }> = {
  NORMAL: { border: 'border-neutral-400', bg: 'bg-neutral-400/10', text: 'text-neutral-500', label: 'Normal' },
  RARE: { border: 'border-sky-400', bg: 'bg-sky-400/10', text: 'text-sky-500', label: 'Rare' },
  EPIC: { border: 'border-violet-400', bg: 'bg-violet-400/10', text: 'text-violet-500', label: 'Epic' },
  LEGENDARY: { border: 'border-amber-400', bg: 'bg-amber-400/10', text: 'text-amber-500', label: 'Legendary' },
  MYTHIC: { border: 'border-rose-400', bg: 'bg-rose-400/10', text: 'text-rose-500', label: 'Mythic' },
};

import { cdn } from '@/lib/utils/cdn'

export type AppraisalTier = 'low' | 'fine' | 'royal';

export const APPRAISAL_RATES: Record<AppraisalTier, number> = {
  low: 0.6,
  fine: 0.3,
  royal: 0.1,
};

export const APPRAISAL_LABELS: Record<AppraisalTier, string> = {
  low: '낮은 품질',
  fine: '우수 감정',
  royal: '황실 인증',
};

export const WARRANT_PRICE = 10000;
export const WARRANT_DAILY_LIMIT = 5;

export const MATERIAL_IMAGES: Record<string, string | null> = {
  '코룸 주괴':          cdn('/img/miner/island/corum_ingot.png'),
  '리프톤 주괴':        cdn('/img/miner/island/leaftone_ingot.png'),
  '세렌트 주괴':        cdn('/img/miner/island/serent_ingot.png'),
  '왕실 납품 보증서':   cdn('/img/miner/royal_item/royal_token.png'),
  '토파즈 블록':        cdn('/img/miner/royal_item/raw_topaz_block.png'),
  '사파이어 블록':      cdn('/img/miner/royal_item/raw_sapphire_block.png'),
  '플래티넘 블록':      cdn('/img/miner/royal_item/raw_platinum_block.png'),
  '레드스톤 블록':      cdn('/img/shared/vanilla/redstone_block.png'),
  '청금석 블록':        cdn('/img/shared/vanilla/lapis_block.png'),
  '금 블록':            cdn('/img/shared/vanilla/gold_block.png'),
  '섬록암':             null,
  '응회암':             null,
  '안산암':             null,
};

export const ORE_ITEM_BASE: Record<'corum' | 'leaftone' | 'serent', string> = {
  corum:    'topaz_gembox',
  leaftone: 'sapphire_statue',
  serent:   'platinum_crown',
};

export const TIER_IMAGE_SUFFIX: Record<AppraisalTier, number> = {
  low:   1,
  fine:  2,
  royal: 3,
};

export interface MinerCraftMaterial {
  name: string;
  amount: number;
  fixedPrice?: number;
}

export interface MinerCraftRecipe {
  name: string;
  ore: 'corum' | 'leaftone' | 'serent';
  prices: Record<AppraisalTier, number>;
  materials: MinerCraftMaterial[];
}

export const MINER_CRAFT_RECIPES: MinerCraftRecipe[] = [
  {
    name: '미감정 토파즈 보석함',
    ore: 'corum',
    prices: { low: 324500, fine: 454300, royal: 649000 },
    materials: [
      { name: '코룸 주괴', amount: 20},
      { name: '토파즈 블록', amount: 3 },
      { name: '레드스톤 블록', amount: 64 },
      { name: '청금석 블록', amount: 64 },
      { name: '금 블록', amount: 10 },
      { name: '섬록암', amount: 64 },
      { name: '왕실 납품 보증서', amount: 1, fixedPrice: WARRANT_PRICE },
    ],
  },
  {
    name: '미감정 사파이어 조각상',
    ore: 'leaftone',
    prices: { low: 327250, fine: 458150, royal: 654500 },
    materials: [
      { name: '리프톤 주괴', amount: 20},
      { name: '사파이어 블록', amount: 3 },
      { name: '레드스톤 블록', amount: 64 },
      { name: '청금석 블록', amount: 64 },
      { name: '금 블록', amount: 10 },
      { name: '응회암', amount: 64 },
      { name: '왕실 납품 보증서', amount: 1, fixedPrice: WARRANT_PRICE },
    ],
  },
  {
    name: '미감정 플래티넘 왕관',
    ore: 'serent',
    prices: { low: 330000, fine: 462000, royal: 660000 },
    materials: [
      { name: '세렌트 주괴', amount: 20},
      { name: '플래티넘 블록', amount: 3 },
      { name: '레드스톤 블록', amount: 64 },
      { name: '청금석 블록', amount: 64 },
      { name: '금 블록', amount: 10 },
      { name: '안산암', amount: 64 },
      { name: '왕실 납품 보증서', amount: 1, fixedPrice: WARRANT_PRICE },
    ],
  },
];

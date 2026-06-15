
export type CreatureGrade = 'COMMON' | 'NORMAL' | 'RARE' | 'EPIC' | 'LEGENDARY' | 'MYTHIC';
export type IngotType = 'topaz' | 'sapphire' | 'platinum';

export interface RecipeMaterial {
  name: string;
  amount: number;
}

export interface ProcessingVariant {
  grade: CreatureGrade;
  excellent: boolean;
  materials: RecipeMaterial[];
}

export type ProcessingOreType = 'corum' | 'leaftone' | 'serent';

export interface ProcessingRecipe {
  name: string;
  oreType: ProcessingOreType;
  ingotType: IngotType;
  image: string;
  variants: ProcessingVariant[];
}

export interface ToolVariant {
  tier: '하급' | '중급' | '상급';
  materials: RecipeMaterial[];
}

export interface ToolRecipe {
  name: string;
  image?: string;
  variants: ToolVariant[];
}

export const GRADE_STYLES: Record<CreatureGrade, { text: string; bg: string; border: string }> = {
  COMMON: { text: 'text-slate-500 dark:text-zinc-400', bg: 'bg-slate-500/10 dark:bg-zinc-500/15', border: 'border-slate-500/20 dark:border-zinc-500/30' },
  NORMAL: { text: 'text-slate-600 dark:text-slate-300', bg: 'bg-slate-500/10 dark:bg-slate-500/15', border: 'border-slate-500/20 dark:border-slate-500/30' },
  RARE: { text: 'text-blue-600 dark:text-blue-300', bg: 'bg-blue-500/10 dark:bg-blue-500/15', border: 'border-blue-500/20 dark:border-blue-500/30' },
  EPIC: { text: 'text-purple-600 dark:text-purple-300', bg: 'bg-purple-500/10 dark:bg-purple-500/15', border: 'border-purple-500/20 dark:border-purple-500/30' },
  LEGENDARY: { text: 'text-amber-600 dark:text-amber-300', bg: 'bg-amber-500/10 dark:bg-amber-500/15', border: 'border-amber-500/20 dark:border-amber-500/30' },
  MYTHIC: { text: 'text-rose-600 dark:text-rose-300', bg: 'bg-rose-500/10 dark:bg-rose-500/15', border: 'border-rose-500/20 dark:border-rose-500/30' },
};

export const INGOT_INFO: Record<IngotType, { label: string; img: string; text: string; bg: string; border: string }> = {
  topaz: { label: '토파즈 주괴', img: '/img/miner/ore_ingot/topaz_ingot.png', text: 'text-amber-600 dark:text-amber-300', bg: 'bg-amber-500/10 dark:bg-amber-500/15', border: 'border-amber-500/20 dark:border-amber-500/30' },
  sapphire: { label: '사파이어 주괴', img: '/img/miner/ore_ingot/sapphire_ingot.png', text: 'text-blue-600 dark:text-blue-300', bg: 'bg-blue-500/10 dark:bg-blue-500/15', border: 'border-blue-500/20 dark:border-blue-500/30' },
  platinum: { label: '플래티넘 주괴', img: '/img/miner/ore_ingot/platinum_ingot.png', text: 'text-slate-600 dark:text-slate-300', bg: 'bg-slate-500/10 dark:bg-slate-500/15', border: 'border-slate-500/20 dark:border-slate-500/30' },
};

export const MATERIAL_IMAGES: Record<string, string> = {
  '구리 블록':     '/img/miner/material/copper_block.webp',
  '레드스톤 블록': '/img/miner/material/redstone_block.webp',
  '청금석 블록':   '/img/miner/material/lapis_block.webp',
  '석탄 블록':     '/img/miner/material/coal_block.webp',
  '철 블록':       '/img/miner/material/iron_block.webp',
  '다이아몬드':    '/img/miner/material/diamond.webp',
  '에메랄드':      '/img/miner/material/emerald.webp',
  '금 주괴':       '/img/miner/material/gold_ingot.webp',
  '스킬 펄스':     '/img/miner/material/skill_pulse.png',
};

export const PROCESSING_RECIPES: ProcessingRecipe[] = [
  {
    name: '키론 오르골',
    oreType: 'corum',
    ingotType: 'topaz',
    image: '/img/miner/royal/코룸_귀_1.png',
    variants: [
      {
        grade: 'COMMON', excellent: false, materials: [
          { name: '키론(COMMON)', amount: 1 },
          { name: '토파즈 주괴', amount: 1 },
        ]
      },
      {
        grade: 'NORMAL', excellent: false, materials: [
          { name: '키론(NORMAL)', amount: 1 },
          { name: '토파즈 주괴', amount: 4 },
          { name: '구리 블록', amount: 3 },
          { name: '스킬 펄스', amount: 1 },
        ]
      },
      {
        grade: 'RARE', excellent: false, materials: [
          { name: '키론(RARE)', amount: 1 },
          { name: '토파즈 주괴', amount: 6 },
          { name: '구리 블록', amount: 6 },
          { name: '다이아몬드', amount: 3 },
          { name: '스킬 펄스', amount: 2 },
        ]
      },
      {
        grade: 'MYTHIC', excellent: true, materials: [
          { name: '탁월한 키론(MYTHIC)', amount: 1 },
          { name: '토파즈 주괴', amount: 32 },
          { name: '구리 블록', amount: 24 },
          { name: '다이아몬드', amount: 12 },
          { name: '소리 블록', amount: 1 },
          { name: '스킬 펄스', amount: 5 },
        ]
      },
    ],
  },
  {
    name: '테라온 축음기',
    oreType: 'corum',
    ingotType: 'sapphire',
    image: '/img/miner/royal/코룸_귀_2.png',
    variants: [
      {
        grade: 'NORMAL', excellent: false, materials: [
          { name: '테라온(NORMAL)', amount: 1 },
          { name: '사파이어 주괴', amount: 2 },
          { name: '스킬 펄스', amount: 1 },
        ]
      },
      {
        grade: 'RARE', excellent: false, materials: [
          { name: '테라온(RARE)', amount: 1 },
          { name: '사파이어 주괴', amount: 4 },
          { name: '레드스톤 블록', amount: 3 },
          { name: '스킬 펄스', amount: 2 },
        ]
      },
      {
        grade: 'EPIC', excellent: false, materials: [
          { name: '테라온(EPIC)', amount: 1 },
          { name: '사파이어 주괴', amount: 6 },
          { name: '레드스톤 블록', amount: 6 },
          { name: '금 주괴', amount: 4 },
          { name: '스킬 펄스', amount: 5 },
        ]
      },
      {
        grade: 'MYTHIC', excellent: true, materials: [
          { name: '탁월한 테라온(MYTHIC)', amount: 1 },
          { name: '사파이어 주괴', amount: 32 },
          { name: '레드스톤 블록', amount: 24 },
          { name: '금 주괴', amount: 16 },
          { name: '주크 박스', amount: 1 },
          { name: '스킬 펄스', amount: 5 },
        ]
      },
    ],
  },
  {
    name: '실바니움 만년필',
    oreType: 'corum',
    ingotType: 'platinum',
    image: '/img/miner/royal/코룸_귀_3.png',
    variants: [
      {
        grade: 'RARE', excellent: false, materials: [
          { name: '실바니움(RARE)', amount: 1 },
          { name: '플래티넘 주괴', amount: 2 },
          { name: '스킬 펄스', amount: 2 },
        ]
      },
      {
        grade: 'EPIC', excellent: false, materials: [
          { name: '실바니움(EPIC)', amount: 1 },
          { name: '플래티넘 주괴', amount: 4 },
          { name: '석탄 블록', amount: 1 },
          { name: '스킬 펄스', amount: 3 },
        ]
      },
      {
        grade: 'LEGENDARY', excellent: false, materials: [
          { name: '실바니움(LEGENDARY)', amount: 1 },
          { name: '플래티넘 주괴', amount: 6 },
          { name: '석탄 블록', amount: 2 },
          { name: '에메랄드', amount: 3 },
          { name: '스킬 펄스', amount: 5 },
        ]
      },
      {
        grade: 'MYTHIC', excellent: true, materials: [
          { name: '탁월한 실바니움(MYTHIC)', amount: 1 },
          { name: '플래티넘 주괴', amount: 32 },
          { name: '석탄 블록', amount: 8 },
          { name: '에메랄드', amount: 12 },
          { name: '숯', amount: 4 },
          { name: '스킬 펄스', amount: 5 },
        ]
      },
    ],
  },
  {
    name: '라온 만화경',
    oreType: 'leaftone',
    ingotType: 'sapphire',
    image: '/img/miner/royal/리프톤_귀_1.png',
    variants: [
      {
        grade: 'COMMON', excellent: false, materials: [
          { name: '라온(COMMON)', amount: 1 },
          { name: '사파이어 주괴', amount: 2 },
          { name: '스킬 펄스', amount: 1 },
        ]
      },
      {
        grade: 'NORMAL', excellent: false, materials: [
          { name: '라온(NORMAL)', amount: 1 },
          { name: '사파이어 주괴', amount: 4 },
          { name: '청금석 블록', amount: 3 },
          { name: '스킬 펄스', amount: 1 },
        ]
      },
      {
        grade: 'RARE', excellent: false, materials: [
          { name: '라온(RARE)', amount: 1 },
          { name: '사파이어 주괴', amount: 6 },
          { name: '청금석 블록', amount: 6 },
          { name: '에메랄드', amount: 3 },
          { name: '스킬 펄스', amount: 2 },
        ]
      },
      {
        grade: 'MYTHIC', excellent: true, materials: [
          { name: '탁월한 라온(MYTHIC)', amount: 1 },
          { name: '사파이어 주괴', amount: 32 },
          { name: '청금석 블록', amount: 24 },
          { name: '에메랄드', amount: 12 },
          { name: '망원경', amount: 1 },
          { name: '스킬 펄스', amount: 5 },
        ]
      },
    ],
  },
  {
    name: '제피르 라이터',
    oreType: 'leaftone',
    ingotType: 'platinum',
    image: '/img/miner/royal/리프톤_귀_2.png',
    variants: [
      {
        grade: 'NORMAL', excellent: false, materials: [
          { name: '제피르(NORMAL)', amount: 1 },
          { name: '플래티넘 주괴', amount: 2 },
          { name: '스킬 펄스', amount: 1 },
        ]
      },
      {
        grade: 'RARE', excellent: false, materials: [
          { name: '제피르(RARE)', amount: 1 },
          { name: '플래티넘 주괴', amount: 4 },
          { name: '석탄 블록', amount: 1 },
          { name: '스킬 펄스', amount: 2 },
        ]
      },
      {
        grade: 'EPIC', excellent: false, materials: [
          { name: '제피르(EPIC)', amount: 1 },
          { name: '플래티넘 주괴', amount: 6 },
          { name: '석탄 블록', amount: 2 },
          { name: '다이아몬드', amount: 3 },
          { name: '스킬 펄스', amount: 5 },
        ]
      },
      {
        grade: 'MYTHIC', excellent: true, materials: [
          { name: '탁월한 제피르(MYTHIC)', amount: 1 },
          { name: '플래티넘 주괴', amount: 32 },
          { name: '석탄 블록', amount: 8 },
          { name: '다이아몬드', amount: 12 },
          { name: '라이터', amount: 1 },
          { name: '스킬 펄스', amount: 5 },
        ]
      },
    ],
  },
  {
    name: '아스트랄 이어커프',
    oreType: 'leaftone',
    ingotType: 'topaz',
    image: '/img/miner/royal/리프톤_귀_3.png',
    variants: [
      {
        grade: 'RARE', excellent: false, materials: [
          { name: '아스트랄(RARE)', amount: 1 },
          { name: '토파즈 주괴', amount: 2 },
          { name: '스킬 펄스', amount: 2 },
        ]
      },
      {
        grade: 'EPIC', excellent: false, materials: [
          { name: '아스트랄(EPIC)', amount: 1 },
          { name: '토파즈 주괴', amount: 4 },
          { name: '철 블록', amount: 1 },
          { name: '스킬 펄스', amount: 3 },
        ]
      },
      {
        grade: 'LEGENDARY', excellent: false, materials: [
          { name: '아스트랄(LEGENDARY)', amount: 1 },
          { name: '토파즈 주괴', amount: 6 },
          { name: '철 블록', amount: 2 },
          { name: '금 주괴', amount: 4 },
          { name: '스킬 펄스', amount: 5 },
        ]
      },
      {
        grade: 'MYTHIC', excellent: true, materials: [
          { name: '탁월한 아스트랄(MYTHIC)', amount: 1 },
          { name: '토파즈 주괴', amount: 32 },
          { name: '철 블록', amount: 6 },
          { name: '금 주괴', amount: 16 },
          { name: '에메랄드', amount: 1 },
          { name: '스킬 펄스', amount: 5 },
        ]
      },
    ],
  },
  {
    name: '넬트 천체관측기',
    oreType: 'serent',
    ingotType: 'platinum',
    image: '/img/miner/royal/세렌트_귀_1.png',
    variants: [
      {
        grade: 'COMMON', excellent: false, materials: [
          { name: '넬트(COMMON)', amount: 1 },
          { name: '플래티넘 주괴', amount: 2 },
          { name: '스킬 펄스', amount: 1 },
        ]
      },
      {
        grade: 'NORMAL', excellent: false, materials: [
          { name: '넬트(NORMAL)', amount: 1 },
          { name: '플래티넘 주괴', amount: 4 },
          { name: '레드스톤 블록', amount: 3 },
          { name: '스킬 펄스', amount: 1 },
        ]
      },
      {
        grade: 'RARE', excellent: false, materials: [
          { name: '넬트(RARE)', amount: 1 },
          { name: '플래티넘 주괴', amount: 6 },
          { name: '레드스톤 블록', amount: 6 },
          { name: '금 주괴', amount: 4 },
          { name: '스킬 펄스', amount: 2 },
        ]
      },
      {
        grade: 'MYTHIC', excellent: true, materials: [
          { name: '탁월한 넬트(MYTHIC)', amount: 1 },
          { name: '플래티넘 주괴', amount: 32 },
          { name: '레드스톤 블록', amount: 24 },
          { name: '금 주괴', amount: 16 },
          { name: '나침반', amount: 1 },
          { name: '스킬 펄스', amount: 5 },
        ]
      },
    ],
  },
  {
    name: '세피아 회중시계',
    oreType: 'serent',
    ingotType: 'topaz',
    image: '/img/miner/royal/세렌트_귀_2.png',
    variants: [
      {
        grade: 'NORMAL', excellent: false, materials: [
          { name: '세피아(NORMAL)', amount: 1 },
          { name: '토파즈 주괴', amount: 2 },
          { name: '스킬 펄스', amount: 1 },
        ]
      },
      {
        grade: 'RARE', excellent: false, materials: [
          { name: '세피아(RARE)', amount: 1 },
          { name: '토파즈 주괴', amount: 4 },
          { name: '철 블록', amount: 1 },
          { name: '스킬 펄스', amount: 2 },
        ]
      },
      {
        grade: 'EPIC', excellent: false, materials: [
          { name: '세피아(EPIC)', amount: 1 },
          { name: '토파즈 주괴', amount: 6 },
          { name: '철 블록', amount: 2 },
          { name: '에메랄드', amount: 3 },
          { name: '스킬 펄스', amount: 5 },
        ]
      },
      {
        grade: 'MYTHIC', excellent: true, materials: [
          { name: '탁월한 세피아(MYTHIC)', amount: 1 },
          { name: '토파즈 주괴', amount: 32 },
          { name: '철 블록', amount: 6 },
          { name: '에메랄드', amount: 12 },
          { name: '시계', amount: 1 },
          { name: '스킬 펄스', amount: 5 },
        ]
      },
    ],
  },
  {
    name: '피로시아 단안경',
    oreType: 'serent',
    ingotType: 'sapphire',
    image: '/img/miner/royal/세렌트_귀_3.png',
    variants: [
      {
        grade: 'RARE', excellent: false, materials: [
          { name: '피로시아(RARE)', amount: 1 },
          { name: '사파이어 주괴', amount: 2 },
          { name: '스킬 펄스', amount: 2 },
        ]
      },
      {
        grade: 'EPIC', excellent: false, materials: [
          { name: '피로시아(EPIC)', amount: 1 },
          { name: '사파이어 주괴', amount: 4 },
          { name: '청금석 블록', amount: 3 },
          { name: '스킬 펄스', amount: 3 },
        ]
      },
      {
        grade: 'LEGENDARY', excellent: false, materials: [
          { name: '피로시아(LEGENDARY)', amount: 1 },
          { name: '사파이어 주괴', amount: 6 },
          { name: '청금석 블록', amount: 6 },
          { name: '다이아몬드', amount: 3 },
          { name: '스킬 펄스', amount: 5 },
        ]
      },
      {
        grade: 'MYTHIC', excellent: true, materials: [
          { name: '탁월한 피로시아(MYTHIC)', amount: 1 },
          { name: '사파이어 주괴', amount: 32 },
          { name: '청금석 블록', amount: 24 },
          { name: '다이아몬드', amount: 12 },
          { name: '유리판', amount: 4 },
          { name: '스킬 펄스', amount: 5 },
        ]
      },
    ],
  },
];

export const TOOL_RECIPES: ToolRecipe[] = [
  {
    name: '광채 생성기',
    image: '/img/miner/tool/광채생성기.png',
    variants: [
      {
        tier: '하급', materials: [
          { name: '발사기', amount: 1 },
          { name: '어빌리티 스톤', amount: 16 },
          { name: '에메랄드 블록', amount: 16 },
          { name: '레드스톤 블록', amount: 64 },
          { name: '석탄 블록', amount: 64 },
        ]
      },
      {
        tier: '중급', materials: [
          { name: '하급 광채 생성기', amount: 1 },
          { name: '어빌리티 스톤', amount: 32 },
          { name: '에메랄드 블록', amount: 32 },
          { name: '청금석 블록', amount: 64 },
          { name: '철 블록', amount: 64 },
          { name: '네더라이트 블록', amount: 4 },
        ]
      },
      {
        tier: '상급', materials: [
          { name: '중급 광채 생성기', amount: 1 },
          { name: '어빌리티 스톤', amount: 64 },
          { name: '에메랄드 블록', amount: 64 },
          { name: '금 블록', amount: 64 },
          { name: '다이아몬드 블록', amount: 64 },
          { name: '네더라이트 블록', amount: 8 },
          { name: '신호기', amount: 1 },
        ]
      },
    ],
  },
];

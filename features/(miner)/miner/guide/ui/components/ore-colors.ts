import { OreType } from '@/lib/data/miner';

import { cdn } from '@/lib/utils/cdn'
export const ORE_COLORS: Record<
  OreType,
  {
    selected: string;
    unselected: string;
    hex: string;
    img: string;
    oreImg: string;
    gemImg: string;
    luxuryImg: string;
    gradientClass: string;
  }
> = {
  corum: {
    selected: 'bg-[#DE9C4F] text-white border-[#DE9C4F] shadow-md',
    unselected: 'hover:border-[#DE9C4F]',
    hex: '#DE9C4F',
    img: cdn('/img/miner/island/corum_ingot.png'),
    oreImg: cdn('/img/miner/island/corum.png'),
    gemImg: cdn('/img/miner/island/geode_colom.png'),
    luxuryImg: cdn('/img/miner/luxury/luxury1_3.png'),
    gradientClass: 'bg-gradient-to-br from-amber-300 to-orange-600 border-amber-400/30',
  },
  leaftone: {
    selected: 'bg-[#58CE69] text-white border-[#58CE69] shadow-md',
    unselected: 'hover:border-[#58CE69]',
    hex: '#58CE69',
    img: cdn('/img/miner/island/leaftone_ingot.png'),
    oreImg: cdn('/img/miner/island/leaftone.png'),
    gemImg: cdn('/img/miner/island/geode_leafton.png'),
    luxuryImg: cdn('/img/miner/luxury/luxury4_3.png'),
    gradientClass: 'bg-gradient-to-br from-green-300 to-emerald-600 border-green-400/30',
  },
  serent: {
    selected: 'bg-[#6B9FD4] text-white border-[#6B9FD4] shadow-md',
    unselected: 'hover:border-[#6B9FD4]',
    hex: '#6B9FD4',
    img: cdn('/img/miner/island/serent_ingot.png'),
    oreImg: cdn('/img/miner/island/serent.png'),
    gemImg: cdn('/img/miner/island/geode_serent.png'),
    luxuryImg: cdn('/img/miner/luxury/luxury7_3.png'),
    gradientClass: 'bg-gradient-to-br from-blue-300 to-indigo-600 border-blue-400/30',
  },
};

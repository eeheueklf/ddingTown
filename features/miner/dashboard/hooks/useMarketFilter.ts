import { useState } from 'react';
import { PickaxeSellPosts, BuyPosts } from '@/types/pickaxe';

export type MarketMode = 'sell' | 'buy';
export type SortOption = 'price-low' | 'price-high' | 'newest';
export interface EnchantmentFilter { name: string; minLevel: number; }

export function useMarketFilter() {
  const [marketMode, setMarketMode] = useState<MarketMode>('sell');
  const [onlyMine, setOnlyMine] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [hideCompleted, setHideCompleted] = useState(false);
  const [showRemittance, setShowRemittance] = useState(true);
  const [enchantmentFilters, setEnchantmentFilters] = useState<EnchantmentFilter[]>([]);

  // 이름 생성 로직 (Buy용)
  const getBuyTitle = (listing: BuyPosts) => {
    const cat = '바닐라';
    if (listing.is_tick_item) return `${cat} (${listing.tick_type === 'stone' ? '돌' : '심층'} 1틱)`;
    if (listing.trade_type === 'exchange') return `${cat} ${listing.enhancement_level}강 (${listing.offer_level}강+@)`;
    return `${cat} ${listing.enhancement_level} 강`;
  };

  const sortByOption = <T extends { price: number; created_at: string }>() => {
    return (a: T, b: T) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    };
  };

  const applyFilters = (sellListings: PickaxeSellPosts[], buyListings: BuyPosts[]) => {
    if (marketMode === 'sell') {
      let result = sellListings?.filter(l => {
        if (hideCompleted && l.is_completed) return false;
        if (searchQuery) {
          const material = l.is_netherite ? '네더라이트' : '다이아몬드';
          const name = `${material} 곡괭이`;
          if (!name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
        }
        for (const f of enchantmentFilters) {
          if (!l.enchantments?.some(e => e.metadata.name === f.name && e.level >= f.minLevel)) return false;
        }
        return true;
      });
      return result?.sort(sortByOption<PickaxeSellPosts>());
    } else {
      let result = buyListings?.filter(l => {
        if (hideCompleted && l.is_completed) return false;
        if (searchQuery && !getBuyTitle(l).toLowerCase().includes(searchQuery.toLowerCase())) return false;
        return true;
      });
      return result?.sort(sortByOption<BuyPosts>());
    }
  };

  return {
    marketMode, setMarketMode,
    onlyMine, setOnlyMine,
    searchQuery, setSearchQuery,
    sortBy, setSortBy,
    hideCompleted, setHideCompleted,
    showRemittance, setShowRemittance,
    enchantmentFilters, setEnchantmentFilters,
    applyFilters,
  };
}

export type MarketFilterState = ReturnType<typeof useMarketFilter>
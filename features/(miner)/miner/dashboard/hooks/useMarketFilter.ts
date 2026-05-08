import { useState } from 'react';
import { TickType, PickaxeSellPosts, PickaxeBuyPosts } from '@/lib/types/pickaxe';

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
  const [tickType, setTickType] = useState<TickType | 'all'>('all');
  const [enchantmentFilters, setEnchantmentFilters] = useState<EnchantmentFilter[]>([]);

  const sortByOption = <T extends { price: number; created_at: string; bumped_at?: string | null}>() => {
    return (a: T, b: T) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      const bTime = new Date(b.bumped_at ?? b.created_at).getTime();
      const aTime = new Date(a.bumped_at ?? a.created_at).getTime();
      return bTime - aTime;
    };
  };

  const applyFilters = (sellListings: PickaxeSellPosts[], buyListings: PickaxeBuyPosts[]) => {
    if (marketMode === 'sell') {
      let result = sellListings?.filter(l => {
        if (hideCompleted && l.is_completed) return false;
        for (const f of enchantmentFilters) {
          if (!l.enchantments?.some(e => e.metadata.name === f.name && e.level >= f.minLevel)) return false;
        }
        return true;
      });
      return result?.sort(sortByOption<PickaxeSellPosts>());
    } else {
      let result = buyListings?.filter(l => {
        if (hideCompleted && l.is_completed) return false;
        if (tickType !== 'all' && l.tick_type !== tickType) return false;
        return true;
      });
      return result?.sort(sortByOption<PickaxeBuyPosts>());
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
    tickType, setTickType,
    applyFilters,
  };
}

export type MarketFilterState = ReturnType<typeof useMarketFilter>
import { useState } from 'react';
import { SageBuyPosts, SageSellPost, ToolType } from "@/types/sage"

export type MarketMode = 'sell' | 'buy';
export type SortOption = 'price-low' | 'price-high' | 'newest';
export interface EnchantmentFilter { name: string; minLevel: number; }

export function useMarketFilter() {
  const [marketMode, setMarketMode] = useState<MarketMode>('sell');
  const [onlyMine, setOnlyMine] = useState(false);
  const [toolType, setToolType] = useState<ToolType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [hideCompleted, setHideCompleted] = useState(false);
  const [showRemittance, setShowRemittance] = useState(true);
  const [enchantmentFilters, setEnchantmentFilters] = useState<EnchantmentFilter[]>([]);

  const sortByOption = <T extends { price: number; created_at: string }>() => {
    return (a: T, b: T) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    };
  };

  const applyFilters = (sellListings: SageSellPost[], buyListings: SageBuyPosts[]) => {
    if (marketMode === 'sell') {
      let result = sellListings?.filter(l => {
        if (hideCompleted && l.is_completed) return false;
        if (toolType !== 'all' && l.tool_type !== toolType) return false;
        return true;
      });
      return result?.sort(sortByOption<SageSellPost>());
    } else {
      let result = buyListings?.filter(l => {
        if (hideCompleted && l.is_completed) return false;
        if (toolType !== 'all' && l.tool_type !== toolType) return false;
        return true;
      });
      return result?.sort(sortByOption<SageBuyPosts>());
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
    toolType, setToolType,
    applyFilters,
  };
}

export type MarketFilterState = ReturnType<typeof useMarketFilter>
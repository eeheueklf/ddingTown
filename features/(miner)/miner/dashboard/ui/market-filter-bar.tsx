import { EnchantmentFilterPopover } from "./enchantment-filter-popover"
import type { MarketFilterState } from "../hooks/useMarketFilter"
import { FilterBarLayout } from "@/shared/components/market-filter-layout"
import { Tabs, TabsList, TabsTrigger } from "@/shared/ui/tabs"

interface FilterBarProps {
  filters: MarketFilterState
  isLoggedIn: boolean
  onLoginRequest: () => void
}

export function MarketFilterBar(props: FilterBarProps) {
  return (
    <FilterBarLayout
      {...props}
      extraFilters={
        props.filters.marketMode === 'sell' ? (
          <EnchantmentFilterPopover 
            filters={props.filters.enchantmentFilters} 
            onFilterChange={props.filters.setEnchantmentFilters} 
          />
        ) : (
          <Tabs value={props.filters.tickType} onValueChange={(v: any) => props.filters.setTickType(v)}>
            <TabsList className="h-9" >
              <TabsTrigger value="all" className="text-xs">전체</TabsTrigger>
              <TabsTrigger value="stone" className="text-xs">돌</TabsTrigger>
              <TabsTrigger value="deepslate" className="text-xs">심층암</TabsTrigger>
            </TabsList>
        </Tabs>
        )
      }
    />
  );
}
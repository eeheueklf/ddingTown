
import { Tabs, TabsList, TabsTrigger } from "@/features/not/ui/tabs"
import type { MarketFilterState } from "../hooks/useMarketFilter"
import { FilterBarLayout } from "@/shared/ui/market-filter-layout"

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
        <Tabs value={props.filters.toolType} onValueChange={(v: any) => props.filters.setToolType(v)}>
          <TabsList className="h-9" >
            <TabsTrigger value="all" className="text-xs">전체</TabsTrigger>
            <TabsTrigger value="pickaxe" className="text-xs">곡괭이</TabsTrigger>
            <TabsTrigger value="hoe" className="text-xs">괭이</TabsTrigger>
            <TabsTrigger value="stick" className="text-xs">낚싯대</TabsTrigger>
            <TabsTrigger value="sword" className="text-xs">대검</TabsTrigger>
          </TabsList>
        </Tabs>
      }
    />
  );
}

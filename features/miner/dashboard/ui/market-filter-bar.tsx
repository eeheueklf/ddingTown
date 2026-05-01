import { User, EyeOff, Percent } from "lucide-react"
import { Button } from "@/features/not/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/features/not/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/features/not/ui/select"
import { EnchantmentFilterPopover } from "./enchantment-filter-popover"
import type { MarketFilterState } from "../hooks/useMarketFilter"

interface FilterBarProps {
  filters: MarketFilterState
  isLoggedIn: boolean
  onLoginRequest: () => void
}

export function MarketFilterBar({ filters, isLoggedIn, onLoginRequest }: FilterBarProps) {
  const {
    marketMode, onlyMine, setOnlyMine, category, setCategory,
    sortBy, setSortBy, hideCompleted, setHideCompleted,
    showRemittance, setShowRemittance, enchantmentFilters, setEnchantmentFilters
  } = filters;

  const handleMineToggle = () => {
    if (!isLoggedIn) return onLoginRequest();
    setOnlyMine(!onlyMine);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant={onlyMine ? "default" : "outline"}
        size="sm"
        className={`h-9 gap-2 ${onlyMine ? 'bg-blue-600 text-white' : ''}`}
        onClick={handleMineToggle}
      >
        <User className="h-4 w-4" /> <span className="hidden sm:inline">내 매물</span>
      </Button>

      <Button variant={hideCompleted ? "default" : "outline"} size="sm" className="h-9 gap-2" onClick={() => setHideCompleted(!hideCompleted)}>
        <EyeOff className="h-4 w-4" /> <span className="hidden sm:inline">완료 숨기기</span>
      </Button>

      {marketMode === 'sell' && (
        <Button variant={showRemittance ? "default" : "outline"} size="sm" className="h-9 gap-2" onClick={() => setShowRemittance(!showRemittance)}>
          <Percent className="h-4 w-4" /> <span className="hidden sm:inline">수수료 포함</span>
        </Button>
      )}

      <div className="h-6 w-px bg-border mx-1 hidden sm:block" />

      <Tabs value={category} onValueChange={(v: any) => setCategory(v)}>
        <TabsList className="h-9">
          <TabsTrigger value="all" className="text-xs">전체</TabsTrigger>
          <TabsTrigger value="vanilla" className="text-xs">일반</TabsTrigger>
          <TabsTrigger value="sage" className="text-xs">세이지</TabsTrigger>
        </TabsList>
      </Tabs>

      <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
        <SelectTrigger className="w-[130px] h-9"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="newest">최신순</SelectItem>
          <SelectItem value="price-low">낮은가격순</SelectItem>
          <SelectItem value="price-high">높은가격순</SelectItem>
        </SelectContent>
      </Select>

      {marketMode === 'sell' && (
        <EnchantmentFilterPopover 
          filters={enchantmentFilters} 
          onFilterChange={setEnchantmentFilters} 
        />
      )}
    </div>
  );
}
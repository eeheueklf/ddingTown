import { Popover, PopoverContent, PopoverTrigger } from "@/features/not/ui/popover"
import { Button } from "@/features/not/ui/button"
import { Badge } from "@/features/not/ui/badge"
import { Label } from "@/features/not/ui/label"
import { Filter } from "lucide-react"
import { useEnchantMetadata } from "@/features/miner/dashboard/hooks/usePickaxe"
import { EnchantmentFilter } from "../hooks/useMarketFilter"

interface Props {
  filters: EnchantmentFilter[];
  onFilterChange: (filters: React.SetStateAction<EnchantmentFilter[]>) => void;
}

export function EnchantmentFilterPopover({ filters, onFilterChange }: Props) {
  const { data: metadata, isLoading } = useEnchantMetadata()

  const handleToggle = (name: string, level: number) => {
    onFilterChange(prev => {
      const exists = prev.some(f => f.name === name && f.minLevel === level);
      const withoutCurrentName = prev.filter(f => f.name !== name);
      return exists ? withoutCurrentName : [...withoutCurrentName, { name, minLevel: level }];
    });
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 gap-2">
          <Filter className="h-4 w-4" /> 필터 
          {filters.length > 0 && <Badge className="ml-1 h-4 w-4 p-0 flex justify-center">{filters.length}</Badge>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="space-y-4 max-h-[400px] overflow-y-auto">
          <h4 className="font-medium text-sm">인챈트 최소 레벨 설정</h4>
          {isLoading ? <p className="text-sm text-muted-foreground">로딩중...</p> : metadata?.map(ench => (
            <div key={ench.id} className="space-y-1">
              <Label className="text-[11px]">{ench.name}</Label>
              <div className="flex flex-wrap gap-1">
                {Array.from({ length: ench.max_level }, (_, i) => i + 1).map(lv => {
                  const isActive = filters.some(f => f.name === ench.name && f.minLevel === lv);
                  return (
                    <Button 
                      key={lv} 
                      size="sm" 
                      variant={isActive ? "default" : "outline"} 
                      className="h-6 w-7 text-[10px] p-0" 
                      onClick={() => handleToggle(ench.name, lv)}
                    >
                      {lv}
                    </Button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
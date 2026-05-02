import { Button } from "@/features/not/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/features/not/ui/select";
import { EyeOff, Percent, User } from "lucide-react";

interface FilterBarLayoutProps {
  filters: any; // 공통 필터 상태
  isLoggedIn: boolean;
  onLoginRequest: () => void;
  extraFilters?: React.ReactNode; // 도메인 특화 필터가 들어갈 자리 (Slot)
}

export function FilterBarLayout({ filters, isLoggedIn, onLoginRequest, extraFilters }: FilterBarLayoutProps) {
  const { onlyMine, setOnlyMine, sortBy, setSortBy, hideCompleted, setHideCompleted, showRemittance, setShowRemittance, marketMode } = filters;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* 1. 공통 버튼: 내 매물 */}
      <Button 
        variant={onlyMine ? "default" : "outline"}
        onClick={() => isLoggedIn ? setOnlyMine(!onlyMine) : onLoginRequest()}
        className={onlyMine ? 'bg-blue-600' : ''}
      >
        <User className="h-4 w-4" /> 내 매물
      </Button>

      {/* 2. 공통 버튼: 완료 숨기기 */}
      <Button variant={hideCompleted ? "default" : "outline"} onClick={() => setHideCompleted(!hideCompleted)}>
        <EyeOff className="h-4 w-4" /> 완료 숨기기
      </Button>

      {/* 3. 공통 버튼: 수수료 포함 (판매 모드일 때만) */}
      {marketMode === 'sell' && (
        <Button variant={showRemittance ? "default" : "outline"} onClick={() => setShowRemittance(!showRemittance)}>
          <Percent className="h-4 w-4" /> 수수료 포함
        </Button>
      )}

      <div className="h-6 w-px bg-border mx-1 hidden sm:block" />

      {/* 4. Slot: 여기에 도구 탭이나 인챈트 필터가 들어옴 */}
      {extraFilters}

      {/* 5. 공통 Select: 정렬 */}
      <Select value={sortBy} onValueChange={setSortBy}>
        <SelectTrigger className="w-[130px] h-9"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="newest">최신순</SelectItem>
          <SelectItem value="price-low">낮은가격순</SelectItem>
          <SelectItem value="price-high">높은가격순</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
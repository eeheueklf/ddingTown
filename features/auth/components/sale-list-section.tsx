import PickaxeCard from '@/features/miner/dashboard/pickaxe-cards';
import { Button } from "@/features/not/ui/button";
import { CheckCircle2, Loader2 } from 'lucide-react';

interface SaleListSectionProps {
  listings: any[];
  isLoading: boolean;
  sellCompleted: (id: string) => void;
  isUpdating: boolean;
}

export default function SaleListSection({ listings, isLoading, sellCompleted, isUpdating }: SaleListSectionProps) {
  if (isLoading) {
    return <div className="text-center py-10 animate-pulse text-muted-foreground text-sm">내역을 불러오는 중...</div>;
  }

  if (listings.length === 0) {
    return <div className="text-center py-10 text-muted-foreground text-sm">등록한 매물이 없습니다.</div>;
  }

  return (
    <div className="space-y-3">
      {listings.map((listing) => (
        <div key={listing.id} className="relative group">
          <PickaxeCard item={listing} showRemittance={false} />
          {!listing.is_completed && (
            <div className="absolute bottom-0 right-2">
              <Button 
                variant="none" 
                size="sm" 
                className="h-8 gap-1.5 text-[11px] font-bold text-muted-foreground hover:text-success"
                onClick={() => sellCompleted(listing.id)}
                disabled={isUpdating}
              >
                {isUpdating ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5 text-success" />}
                판매 완료 처리하기
              </Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
import BuyCard from '@/features/miner/dashboard/ui/buy-card';
import { Button } from "@/features/not/ui/button";
import { CheckCircle2, Loader2 } from 'lucide-react';

interface BuyListSectionProps {
  listings: any[];
  isLoading: boolean;
  buyCompleted: (id: string) => void;
  isUpdating: boolean;
}

export default function BuyListSection({ listings, isLoading, buyCompleted, isUpdating}: BuyListSectionProps) {
  if (isLoading) {
    return <div className="text-center py-10 animate-pulse text-muted-foreground text-sm">내역을 불러오는 중...</div>;
  }

  if (listings.length === 0) {
    return <div className="text-center py-10 text-muted-foreground text-sm">구매한 내역이 없습니다.</div>;
  }

  return (
    <div className="space-y-3">
      {listings.map((listing) => (
        <div key={listing.id} className="relative group">
          <BuyCard item={listing} showRemittance={false} />
          {!listing.is_completed && (
            <div className="absolute bottom-0 right-2">
              <Button 
                variant="none" 
                size="sm" 
                className="h-8 gap-1.5 text-[11px] font-bold text-muted-foreground hover:text-success"
                onClick={() => buyCompleted(listing.id)}
                disabled={isUpdating}
              >
                {isUpdating ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5 text-success" />}
                구매 완료 처리하기
              </Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
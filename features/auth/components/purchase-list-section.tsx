import BuyCard from '@/features/miner/dashboard/buy-card';

interface PurchaseListSectionProps {
  listings: any[];
  isLoading: boolean;
}

export default function PurchaseListSection({ listings, isLoading }: PurchaseListSectionProps) {
  if (isLoading) {
    return <div className="text-center py-10 animate-pulse text-muted-foreground text-sm">내역을 불러오는 중...</div>;
  }

  if (listings.length === 0) {
    return <div className="text-center py-10 text-muted-foreground text-sm">구매한 내역이 없습니다.</div>;
  }

  return (
    <div className="space-y-3">
      {listings.map((item) => (
        <BuyCard key={item.id} item={item} />
      ))}
    </div>
  );
}
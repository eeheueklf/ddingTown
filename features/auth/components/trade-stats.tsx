interface StatItemProps { label: string; count: number}

function StatItem({ label, count }: StatItemProps) {
  return (
    <div className="flex flex-col items-center justify-center p-3 border border-border/50 rounded-xl bg-background">
      <span className="text-[10px] text-muted-foreground mb-1">{label}</span>
      <div className="flex items-baseline gap-1">
        <span className="text-sm font-bold text-primary">{count}</span>
        <span className="text-[10px] text-foreground">개</span>
      </div>
    </div>
  );
}

export function TradeStats({ selling, buying }: { selling: number; buying: number }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <StatItem label="판매 중" count={selling}/>
      <StatItem label="사는 중" count={buying}/>
    </div>
  )
}
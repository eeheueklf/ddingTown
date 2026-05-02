interface CoinAmountProps {
  amount: number;
}

export function CoinAmount({ amount }: CoinAmountProps) {
  return (
    <span className="inline-flex items-center gap-1 font-medium">
      {Math.floor(amount).toLocaleString('ko-KR')}
      <img src="/img/coin.png" alt="coin" className="h-3 w-3 inline-block mb-0.5" />
    </span>
  );
}
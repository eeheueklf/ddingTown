"use client";

import { useEffect, useState } from "react";

interface CountdownBadgeProps {
  endDate: string; // "YYYY-MM-DD"
}

function calcCountdown(endDate: string) {
  const now = new Date();
  const end = new Date(endDate);
  end.setHours(9, 0, 0, 0);
  const diff = end.getTime() - now.getTime();

  if (diff <= 0) return { label: "종료", done: true };

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  const hms = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  if (days === 0) return { label: `D-DAY ${hms}`, done: false };
  return { label: `D-${days} ${hms}`, done: false };
}

export function CountdownBadge({ endDate }: CountdownBadgeProps) {
  // 1. 초기값은 null로 설정하여 서버와 클라이언트의 첫 결과물을 일치시킵니다.
  const [countdown, setCountdown] = useState<{ label: string; done: boolean } | null>(null);

  useEffect(() => {
    // 2. 마운트되자마자 즉시 시간을 한 번 계산합니다.
    setCountdown(calcCountdown(endDate));

    const timer = setInterval(() => {
      setCountdown(calcCountdown(endDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [endDate]);

  if (!countdown) {
    return (
      <div className="inline-flex items-center rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-bold text-amber-950 opacity-0">
        00:00:00
      </div>
    );
  }

  return (
    <div className="inline-flex items-center rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-bold text-amber-950 tabular-nums">
      {countdown.label}
    </div>
  );
}
"use client";

import { useEffect, useState } from "react";

const TARGET = new Date("2026-08-13T09:00:00+09:00").getTime();

function useCountdown() {
  const [diff, setDiff] = useState(() => TARGET - Date.now());

  useEffect(() => {
    const id = setInterval(() => setDiff(TARGET - Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (diff <= 0) return null;

  const totalSec = Math.floor(diff / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  return { h, m };
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function SummerEventBanner() {
  const countdown = useCountdown();
  if (countdown === null) return null;

  return (
    <div
      className="relative overflow-hidden rounded-xl py-2 px-3 sm:py-2.5 sm:px-5 shadow-lg border border-cyan-300/30 transition-all duration-300 hover:shadow-cyan-500/20"
      style={{
        background: "linear-gradient(135deg, #0284c7 0%, #06b6d4 25%, #2563eb 50%, #0891b2 75%, #0284c7 100%)",
        backgroundSize: "250% 250%",
        animation: "summer-bg-shift 10s ease infinite",
      }}
    >
      <div
        aria-hidden="true"
        className="absolute -top-8 -left-8 w-32 h-32 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(56,189,248,0.45) 0%, transparent 70%)" }}
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-8 -right-8 w-32 h-32 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(251,191,36,0.35) 0%, transparent 70%)" }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-y-0 w-[25%] pointer-events-none"
        style={{
          background: "linear-gradient(to right, transparent, rgba(255,255,255,0.18), transparent)",
          animation: "banner-shine 6s ease-in-out infinite",
        }}
      />

      <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-1.5 sm:gap-4 text-center sm:text-left">
        <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-start">
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-black tracking-wider bg-white/20 backdrop-blur-md border border-white/30 text-white shadow-sm shrink-0">
            <span className="text-amber-300">🌴</span>
            <span className="drop-shadow">SUMMER</span>
            <span className="text-cyan-200">🌊</span>
          </div>
          <h2
            className="text-sm sm:text-base font-black tracking-wider text-white whitespace-nowrap"
            style={{
              textShadow: "0 1px 6px rgba(0,40,120,0.6), 0 0 16px rgba(56,189,248,0.7)",
              animation: "summer-text-glow 2.8s ease-in-out infinite",
            }}
          >
            ☀️ SUMMER 띵타이쿤! 🏖️
          </h2>
        </div>

        <div className="flex items-center justify-center gap-1 sm:gap-1.5 shrink-0">
          <span className="text-white/80 text-[11px] font-semibold whitespace-nowrap">이벤트 종료까지</span>
          <div className="flex items-center gap-0.5 bg-white/20 backdrop-blur-md border border-white/35 rounded-lg px-2 py-0.5 text-white font-black shadow-sm">
            <span className="text-xs sm:text-sm tabular-nums">{pad(countdown.h)}</span>
            <span className="text-[10px] text-cyan-100/90 font-bold ml-0.5">시</span>
          </div>
          <span className="text-white/70 font-black text-xs sm:text-sm">:</span>
          <div className="flex items-center gap-0.5 bg-white/20 backdrop-blur-md border border-white/35 rounded-lg px-2 py-0.5 text-white font-black shadow-sm">
            <span className="text-xs sm:text-sm tabular-nums">{pad(countdown.m)}</span>
            <span className="text-[10px] text-cyan-100/90 font-bold ml-0.5">분</span>
          </div>
        </div>
      </div>
    </div>
  );
}

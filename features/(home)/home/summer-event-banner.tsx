"use client";

import { useEffect, useState } from "react";

const SPARKLES = [
  { left: "3%",  top: "30%", char: "✦", color: "rgba(186,230,255,0.95)", dur: "2.3s", delay: "0.0s", size: "12px" },
  { left: "12%", top: "65%", char: "✧", color: "rgba(255,255,255,0.85)", dur: "3.2s", delay: "1.1s", size: "9px" },
  { left: "22%", top: "25%", char: "✶", color: "rgba(147,210,255,0.9)",  dur: "2.8s", delay: "0.5s", size: "10px" },
  { left: "75%", top: "68%", char: "✦", color: "rgba(147,210,255,0.85)", dur: "3.4s", delay: "1.6s", size: "10px" },
  { left: "86%", top: "22%", char: "✧", color: "rgba(255,255,255,0.9)",  dur: "2.9s", delay: "1.3s", size: "10px" },
  { left: "95%", top: "40%", char: "✦", color: "rgba(186,230,255,0.95)", dur: "2.4s", delay: "1.0s", size: "12px" },
];

const BUBBLES = [
  { left: "8%",  size: "12px", dur: "4.0s", delay: "0.2s" },
  { left: "24%", size: "10px", dur: "3.5s", delay: "1.5s" },
  { left: "76%", size: "13px", dur: "4.2s", delay: "0.7s" },
  { left: "90%", size: "11px", dur: "3.7s", delay: "1.8s" },
];

// 2026-08-13 09:00 KST
const TARGET = new Date("2026-08-13T09:00:00+09:00").getTime();

function useCountdown() {
  const [diff, setDiff] = useState(() => TARGET - Date.now());

  useEffect(() => {
    const id = setInterval(() => setDiff(TARGET - Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (diff <= 0) return null;

  const totalSec = Math.floor(diff / 1000);
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return { d, h, m, s };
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
      {/* 래디얼 글로우 오버레이 */}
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

      {/* 빛 스윕 애니메이션 */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 w-[25%] pointer-events-none"
        style={{
          background: "linear-gradient(to right, transparent, rgba(255,255,255,0.18), transparent)",
          animation: "banner-shine 6s ease-in-out infinite",
        }}
      />

      {/* 수중 기포 파티클 */}
      {BUBBLES.map((b, i) => (
        <span
          key={`bubble-${i}`}
          aria-hidden="true"
          className="absolute bottom-0 pointer-events-none select-none text-white/50"
          style={{
            left: b.left,
            fontSize: b.size,
            animation: `bubble-rise ${b.dur} ease-in-out ${b.delay} infinite`,
          }}
        >
          🫧
        </span>
      ))}

      {/* 반짝이는 별빛 파티클 */}
      {SPARKLES.map((s, i) => (
        <span
          key={`sparkle-${i}`}
          aria-hidden="true"
          className="absolute pointer-events-none select-none"
          style={{
            left: s.left,
            top: s.top,
            fontSize: s.size,
            color: s.color,
            textShadow: `0 0 8px ${s.color}`,
            animation: `twinkle-star ${s.dur} ease-in-out ${s.delay} infinite`,
          }}
        >
          {s.char}
        </span>
      ))}

      {/* 슬림 컴팩트 가로 배치 레이아웃 */}
      <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-1.5 sm:gap-4 text-center sm:text-left">
        {/* Left: 뱃지 + 타이틀 */}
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

        {/* Right: 컴팩트 인라인 카운트다운 박스 */}
        <div className="flex items-center justify-center gap-1 sm:gap-1.5 shrink-0">
          {/* DAYS */}
          <div className="flex items-center gap-0.5 bg-white/20 backdrop-blur-md border border-white/35 rounded-lg px-2 py-0.5 text-white font-black shadow-sm">
            <span className="text-xs sm:text-sm tabular-nums">{pad(countdown.d)}</span>
            <span className="text-[10px] text-cyan-100/90 font-bold ml-0.5">일</span>
          </div>

          <span className="text-white/70 font-black text-xs sm:text-sm">:</span>

          {/* HOURS */}
          <div className="flex items-center gap-0.5 bg-white/20 backdrop-blur-md border border-white/35 rounded-lg px-2 py-0.5 text-white font-black shadow-sm">
            <span className="text-xs sm:text-sm tabular-nums">{pad(countdown.h)}</span>
            <span className="text-[10px] text-cyan-100/90 font-bold ml-0.5">시</span>
          </div>

          <span className="text-white/70 font-black text-xs sm:text-sm">:</span>

          {/* MINUTES */}
          <div className="flex items-center gap-0.5 bg-white/20 backdrop-blur-md border border-white/35 rounded-lg px-2 py-0.5 text-white font-black shadow-sm">
            <span className="text-xs sm:text-sm tabular-nums">{pad(countdown.m)}</span>
            <span className="text-[10px] text-cyan-100/90 font-bold ml-0.5">분</span>
          </div>

          <span className="text-white/70 font-black text-xs sm:text-sm">:</span>

          {/* SECONDS */}
          <div className="flex flex-row items-center gap-0.5 bg-white/20 backdrop-blur-md border border-white/35 rounded-lg px-2 py-0.5 text-amber-200 font-black shadow-sm">
            <span className="text-xs sm:text-sm tabular-nums">{pad(countdown.s)}</span>
            <span className="text-[10px] text-cyan-100/90 font-bold ml-0.5">초</span>
          </div>
        </div>
      </div>
    </div>
  );
}

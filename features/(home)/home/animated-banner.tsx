'use client';

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";

const BANNERS = [
  "/img/home/banner/WEBBANNER2.png",
  "/img/home/banner/WEBBANNER.png",
];

const SPARKS = [
  { left: "4%", bottom: "0%", size: 3, color: "rgba(255,210,60,0.95)", glow: "rgba(255,180,0,0.7)", dur: "2.9s", delay: "0.0s", anim: "float-spark-drift" },
  { left: "10%", bottom: "6%", size: 2, color: "rgba(255,255,190,0.9)", glow: "rgba(255,255,120,0.5)", dur: "3.5s", delay: "2.3s", anim: "float-spark" },
  { left: "18%", bottom: "0%", size: 5, color: "rgba(255,220,50,0.9)", glow: "rgba(255,200,0,0.6)", dur: "2.6s", delay: "0.7s", anim: "float-spark" },
  { left: "27%", bottom: "12%", size: 2, color: "rgba(255,255,255,0.8)", glow: "rgba(255,255,255,0.45)", dur: "3.8s", delay: "1.5s", anim: "float-spark-drift" },
  { left: "36%", bottom: "0%", size: 3, color: "rgba(255,200,50,0.95)", glow: "rgba(255,160,0,0.6)", dur: "3.1s", delay: "0.3s", anim: "float-spark" },
  { left: "45%", bottom: "8%", size: 2, color: "rgba(255,255,200,0.85)", glow: "rgba(255,240,150,0.45)", dur: "2.7s", delay: "2.0s", anim: "float-spark-drift" },
  { left: "54%", bottom: "0%", size: 4, color: "rgba(255,215,40,0.9)", glow: "rgba(255,190,0,0.6)", dur: "3.3s", delay: "0.5s", anim: "float-spark" },
  { left: "63%", bottom: "10%", size: 2, color: "rgba(255,255,255,0.75)", glow: "rgba(255,255,255,0.4)", dur: "3.6s", delay: "1.8s", anim: "float-spark" },
  { left: "71%", bottom: "0%", size: 3, color: "rgba(255,205,55,0.95)", glow: "rgba(255,170,0,0.65)", dur: "2.8s", delay: "0.9s", anim: "float-spark-drift" },
  { left: "79%", bottom: "7%", size: 2, color: "rgba(255,255,185,0.9)", glow: "rgba(255,250,120,0.5)", dur: "3.2s", delay: "1.4s", anim: "float-spark" },
  { left: "86%", bottom: "0%", size: 5, color: "rgba(255,212,0,0.95)", glow: "rgba(255,180,0,0.7)", dur: "2.5s", delay: "0.2s", anim: "float-spark-drift" },
  { left: "92%", bottom: "9%", size: 2, color: "rgba(255,255,255,0.85)", glow: "rgba(255,255,255,0.45)", dur: "3.4s", delay: "2.5s", anim: "float-spark" },
  { left: "97%", bottom: "0%", size: 3, color: "rgba(255,205,60,0.9)", glow: "rgba(255,165,0,0.55)", dur: "3.0s", delay: "1.1s", anim: "float-spark" },
];

const STARS = [
  { left: "6%", top: "22%", color: "rgba(255,230,100,0.95)", dur: "3.1s", delay: "0.5s", char: "✦", size: "12px" },
  { left: "22%", top: "14%", color: "rgba(255,255,220,0.85)", dur: "2.8s", delay: "1.9s", char: "✧", size: "14px" },
  { left: "42%", top: "20%", color: "rgba(255,215,0,0.95)", dur: "3.6s", delay: "0.7s", char: "✦", size: "11px" },
  { left: "61%", top: "12%", color: "rgba(255,255,200,0.8)", dur: "3.3s", delay: "2.2s", char: "✶", size: "13px" },
  { left: "78%", top: "24%", color: "rgba(255,225,80,0.95)", dur: "2.9s", delay: "1.0s", char: "✦", size: "12px" },
  { left: "92%", top: "17%", color: "rgba(255,255,220,0.85)", dur: "3.5s", delay: "1.6s", char: "✧", size: "14px" },
];

export function AnimatedWebBanner() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setIndex(Math.floor(Math.random() * BANNERS.length));
    setVisible(true);

    const id = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIndex(prev => (prev + 1) % BANNERS.length);
        setVisible(true);
      }, 800);
    }, 7000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative overflow-hidden rounded-lg">
      {/* Link 오버레이 */}
      <Link href="/home/hof" className="absolute inset-0 z-10" aria-label="명예의 전당" />

      <Image
        src={BANNERS[index]}
        alt="명예의 전당 배너"
        width={900}
        height={300}
        priority
        className="w-full h-auto transition-opacity duration-[800ms] ease-in-out"
        style={{ opacity: visible ? 1 : 0 }}
      />

      {/* 광택 스윕 */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 w-[28%] pointer-events-none"
        style={{
          background: "linear-gradient(to right, transparent, rgba(255,255,255,0.09), transparent)",
          animation: "banner-shine 5s ease-in-out 0.8s infinite",
        }}
      />

      {SPARKS.map((s, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="absolute rounded-full pointer-events-none"
          style={{
            left: s.left,
            bottom: s.bottom,
            width: s.size,
            height: s.size,
            background: s.color,
            boxShadow: `0 0 ${s.size * 3}px ${s.glow}`,
            animation: `${s.anim} ${s.dur} ease-in-out ${s.delay} infinite`,
          }}
        />
      ))}

      {STARS.map((s, i) => (
        <span
          key={i}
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
    </div>
  );
}

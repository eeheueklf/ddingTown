"use client";

import Image from "next/image";
import { PickaxeIcon, Gem, TrendingUp } from "lucide-react";
import { CoinIcon } from "@/shared/components/coin-icon";
import { Label } from "@/shared/ui/label";
import { SliderInput } from "@/shared/components/slider-input";
import { SKILL_DATA, MINING_TOOL_DATA } from "@/lib/data/miner";
import { useMiningSimulator } from "../../guide/hooks/useMiningSimulator";
import { useMemo } from "react";

type SkillEntry = { lv: number; gold: number; stone: number; effect: number; amt?: number; point?: number };
type SkillKey = "sparkle" | "dazzle" | "lucky" | "fiery" | "preciousPrice";

const SKILL_META: {
  key: SkillKey;
  label: string;
  desc: string;
  image: string;
  data: SkillEntry[];
  color: string;
  max: number;
}[] = [
    {
      key: "sparkle",
      label: "반짝임의 시작",
      desc: "보석 추가 드롭 확률 · 추가 개수",
      image: "/img/miner/m6.png",
      data: SKILL_DATA.SPARKLE as SkillEntry[],
      color: "text-yellow-600 dark:text-yellow-400",
      max: 3,
    },
    {
      key: "dazzle",
      label: "반짝반짝 눈이부셔",
      desc: "보석 판매가 증가",
      image: "/img/miner/m13.png",
      data: SKILL_DATA.DAZZLE as SkillEntry[],
      color: "text-amber-600 dark:text-amber-400",
      max: 6,
    },
    {
      key: "lucky",
      label: "럭키히트",
      desc: "광석 추가 드롭 확률 · 추가 개수",
      image: "/img/miner/m5.png",
      data: SKILL_DATA.LUCKY_HIT as SkillEntry[],
      color: "text-emerald-600 dark:text-emerald-400",
      max: 10,
    },
    {
      key: "fiery",
      label: "불붙은 곡괭이",
      desc: "주괴 추가 드롭 확률",
      image: "/img/miner/m8.png",
      data: SKILL_DATA.FIERY as SkillEntry[],
      color: "text-orange-600 dark:text-orange-400",
      max: 10,
    },
    {
      key: "preciousPrice",
      label: "귀하신 몸값",
      desc: "귀중품 판매가 증가",
      image: "/img/miner/h6.png",
      data: SKILL_DATA.PRECIOUS_PRICE as SkillEntry[],
      color: "text-violet-600 dark:text-violet-400",
      max: 6,
    },
  ];

function formatEffect(entry: SkillEntry) {
  if (entry.amt !== undefined) return `+${entry.effect}% · ${entry.amt}개`;
  return `+${entry.effect}%`;
}

export function MinerSettingClient() {
  const { sparkle, dazzle, lucky, fiery, preciousPrice, pickaxeStage, updateConfig } = useMiningSimulator();

  const levels: Record<SkillKey, number> = { sparkle, dazzle, lucky, fiery, preciousPrice };

  const skillCosts = useMemo(() => {
    let totalGold = 0;
    let totalStone = 0;
    let totalPoint = 0;
    const entries: [number, SkillEntry[]][] = [
      [sparkle, SKILL_DATA.SPARKLE as SkillEntry[]],
      [dazzle, SKILL_DATA.DAZZLE as SkillEntry[]],
      [lucky, SKILL_DATA.LUCKY_HIT as SkillEntry[]],
      [fiery, SKILL_DATA.FIERY as SkillEntry[]],
      [preciousPrice, SKILL_DATA.PRECIOUS_PRICE as SkillEntry[]],
    ];
    for (const [level, data] of entries) {
      for (let i = 0; i < level; i++) {
        totalGold += data[i].gold;
        totalStone += data[i].stone;
        totalPoint += data[i].point ?? 0;
      }
    }
    return { totalGold, totalStone, totalPoint };
  }, [sparkle, dazzle, lucky, fiery, preciousPrice]);

  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* 좌측: 스펙 입력 */}
          <div className="lg:col-span-5 space-y-4">
            <section className="bg-card p-6 rounded-2xl shadow-sm border border-border">
              <h2 className="text-lg font-bold mb-5">설정 및 스펙 입력</h2>

              <div className="space-y-5 p-4 rounded-xl bg-secondary/30 border border-border">

                <div className="text-sm font-bold text-muted-foreground mb-2 flex items-center gap-1">
                  <Gem className="w-3.5 h-3.5" /> 채광 스킬
                </div>

                {SKILL_META.map(skill => (
                  <SliderInput
                    key={skill.key}
                    label={skill.label}
                    value={levels[skill.key]}
                    setter={(v) => updateConfig(skill.key, v)}
                    max={skill.max}
                    icon={<img src={skill.image} alt="" className="w-4 h-4 object-contain" />}
                  />
                ))}

                <div className="pt-4 border-t border-border space-y-1.5">
                  <Label className="text-sm font-semibold flex items-center gap-1">
                    <PickaxeIcon className="w-3.5 h-3.5 text-amber-400" /> 세이지 곡괭이 강화 단계
                  </Label>
                  <select
                    value={pickaxeStage}
                    onChange={(e) => updateConfig("pickaxeStage", Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-md text-sm bg-card border border-border text-foreground focus:ring-2 focus:ring-amber-500 outline-none"
                  >
                    <option value={0}>장착 안함 / 0강 (기본 스탯)</option>
                    {MINING_TOOL_DATA.map(tool => (
                      <option key={tool.lv} value={tool.lv}>
                        {tool.lv}강 (기본 드롭 {tool.drop}개 · 공속 {tool.speed}초)
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>
          </div>

          {/* 우측: 스킬 정보 + 투자 비용 */}
          <div className="lg:col-span-7 space-y-4">

            <section className="bg-card p-5 rounded-2xl shadow-sm border border-border">
              <h2 className="text-base font-bold mb-4">스킬 상세 정보</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {SKILL_META.map(skill => {
                  const level = levels[skill.key];
                  const currentEntry = level > 0 ? skill.data[level - 1] : null;
                  const nextEntry = level < skill.data.length ? skill.data[level] : null;
                  const isActive = level > 0;

                  return (
                    <div
                      key={skill.key}
                      className={`p-4 rounded-xl flex flex-col justify-between transition-colors ${isActive
                        ? "bg-background border border-border shadow-sm"
                        : "bg-muted/30 border border-dashed border-border/70"
                        }`}
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <div className={`shrink-0 p-1.5 rounded-lg border ${isActive ? "bg-secondary/50 border-border" : "bg-background border-border/50 shadow-sm"}`}>
                          <img
                            src={skill.image}
                            alt={skill.label}
                            className={`w-6 h-6 object-contain ${isActive ? "" : "opacity-70 grayscale-[20%]"}`}
                          />
                        </div>
                        <div className="flex-1 min-w-0 pt-0.5">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="text-sm font-bold truncate">{skill.label}</span>
                            {currentEntry ? (
                              <span className={`font-mono font-bold text-sm shrink-0 ml-1 ${skill.color}`}>
                                {formatEffect(currentEntry)}
                              </span>
                            ) : (
                              <span className="text-[11px] font-medium text-muted-foreground">미적용</span>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground leading-tight">{skill.desc}</div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-border/60">
                        {nextEntry ? (
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-semibold text-muted-foreground flex items-center gap-1">
                              <TrendingUp className="w-3 h-3" /> 다음 레벨 필요
                            </span>
                            <div className="flex items-center gap-1">
                              <span className="flex items-center gap-0.5 text-[10px] font-mono bg-yellow-50 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-300 px-1.5 py-0.5 rounded border border-yellow-200 dark:border-yellow-800 font-bold">
                                <CoinIcon size={10} />{nextEntry.gold.toLocaleString()}
                              </span>
                              <span className="flex items-center gap-0.5 text-[10px] font-mono bg-purple-50 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300 px-1.5 py-0.5 rounded border border-purple-200 dark:border-purple-800 font-bold">
                                <img src="/img/shared/ability_stone.png" alt="" className="w-3 h-3 object-contain [image-rendering:pixelated]" />
                                {nextEntry.stone.toLocaleString()}
                              </span>
                              {nextEntry.point !== undefined && (
                                <span className="flex items-center gap-0.5 text-[10px] font-mono bg-blue-50 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 px-1.5 py-0.5 rounded border border-blue-200 dark:border-blue-800 font-bold">
                                  <img src="/img/shared/skill_arc.png" alt="" className="w-3 h-3 object-contain [image-rendering:pixelated]" />
                                  {nextEntry.point.toLocaleString()}
                                </span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="flex justify-end">
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 border border-emerald-200 dark:bg-emerald-900/50 dark:text-emerald-300 dark:border-emerald-800 px-2 py-0.5 rounded">
                              ✓ MAX LEVEL 달성
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="bg-card p-5 rounded-2xl border border-border shadow-sm">
              <h3 className="text-base font-semibold mb-4">스킬 투자 비용</h3>
              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900">
                  <CoinIcon size={15} />
                  <span className="text-xs font-medium text-muted-foreground">골드</span>
                  <span className="font-bold text-sm text-yellow-700 dark:text-yellow-400">
                    {skillCosts.totalGold.toLocaleString()}
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900">
                  <Image src="/img/shared/ability_stone.png" alt="어빌리티스톤" width={20} height={20} className="object-contain" />
                  <span className="text-xs font-medium text-muted-foreground">어빌리티스톤</span>
                  <span className="font-bold text-sm text-purple-700 dark:text-purple-400">
                    {skillCosts.totalStone.toLocaleString()}
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900">
                  <Image src="/img/shared/skill_arc.png" alt="스킬포인트" width={20} height={20} className="object-contain" />
                  <span className="text-xs font-medium text-muted-foreground">스킬포인트</span>
                  <span className="font-bold text-sm text-blue-700 dark:text-blue-400">
                    {skillCosts.totalPoint.toLocaleString()}
                  </span>
                </div>
              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}

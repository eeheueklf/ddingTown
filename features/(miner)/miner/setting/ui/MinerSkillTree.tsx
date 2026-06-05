"use client";

import React from 'react';
import { SKILL_DATA } from '@/lib/data/miner';
import type { MinerExpertConfig } from '../hooks/useMinerSimulator';

interface NodeDef {
  key: keyof MinerExpertConfig;
  name: string;
  data: { lv: number; point: number; gold: number; stone: number; effect: number; amt?: number }[];
  unit: string;
  max: number;
  category: 'island' | 'wild' | 'ship' | 'slot';
}

function skillImg(num: number) {
  return `/img/miner/expert/skill_mining_${num}.png`;
}
export const MINER_SKILL: Record<number, NodeDef> = {
  1: { key: 'miningStudy', name: '채광학개론', data: SKILL_DATA.MINING_STUDY, unit: '%', max: 7, category: 'island' },
  2: { key: 'dancingOre', name: '춤추는 광석', data: SKILL_DATA.DANCING_ORE, unit: '%', max: 7, category: 'wild' },
  3: { key: 'kobiTime', name: '코비 타임', data: SKILL_DATA.KOBI_TIME, unit: '%', max: 7, category: 'island' },
  4: { key: 'ingotPrice', name: '주괴 좀 사주괴', data: SKILL_DATA.INGOT_PRICE, unit: '%', max: 6, category: 'island' },
  5: { key: 'sparkle', name: '반짝임의 시작', data: SKILL_DATA.SPARKLE, unit: '%', max: 3, category: 'island' },
  6: { key: 'furnaceSpeed', name: '초고속 용광로', data: SKILL_DATA.FURNACE_SPEED, unit: '%', max: 5, category: 'slot' },
  7: { key: 'sweepMine', name: '쓸어담는 광질', data: SKILL_DATA.SWEEP_MINE, unit: '초', max: 5, category: 'island' },
  8: { key: 'luckyHit', name: '럭키 히트', data: SKILL_DATA.LUCKY_HIT, unit: '%', max: 10, category: 'island' },
  9: { key: 'dazzle', name: '반짝반짝 눈이부셔', data: SKILL_DATA.DAZZLE, unit: '%', max: 6, category: 'island' },
  10: { key: 'lightShip', name: '가벼운 항해선', data: SKILL_DATA.LIGHT_SHIP, unit: '%', max: 5, category: 'ship' },
  11: { key: 'fiery', name: '불붙은 곡괭이', data: SKILL_DATA.FIERY, unit: '%', max: 10, category: 'island' },
  12: { key: 'pickaxeWide', name: '곡괭이 나가신다!', data: SKILL_DATA.PICKAXE_WIDE, unit: '초', max: 10, category: 'wild' },
  13: { key: 'preciousPrice', name: '귀하신 몸값', data: SKILL_DATA.PRECIOUS_PRICE, unit: '%', max: 6, category: 'island' },
  14: { key: 'fastReturn', name: '스피드 복귀 항로', data: SKILL_DATA.FAST_RETURN, unit: '%', max: 5, category: 'ship' },
  15: { key: 'furnaceSlot', name: '용광로 풀가동!', data: SKILL_DATA.FURNACE_SLOT, unit: '개', max: 5, category: 'slot' },
  16: { key: 'craftSlot', name: '장인의 손놀림', data: SKILL_DATA.CRAFT_SLOT, unit: '개', max: 5, category: 'slot' },
  17: { key: 'drillWild', name: '광물을 "드릴"게요', data: SKILL_DATA.DRILL_WILD, unit: '%', max: 6, category: 'wild' },
};

// ── Layout ─────────────────────────────────────────────────────────────────
// 4열 6행 그리드 (해양과 동일한 구조):
//   row0 :                 1(채광학개론)
//   row1 : 2(춤추는광석)   4(주괴좀사주괴)   3(코비타임)
//   row2 : 5(반짝임)       8(럭키히트)       6(초고속용광로)  7(쓸어담는광질)
//   row3 : 9(반짝반짝)    11(불붙은곡괭이)  12(곡괭이나가신다) 10(가벼운항해선)
//   row4 :13(귀하신몸값)  15(용광로풀가동)  16(장인의손놀림)  14(스피드복귀항로)
//   row5 :17(광물드릴게요)
const NW = 72;
const NH = 76;
const GAP_Y = 24;

const ROW = (r: number) => r * (NH + GAP_Y);
const C4 = [55, 165, 275, 385];

const LAYOUT: Record<number, { top: number; cx: number }> = {
  1:  { top: ROW(0), cx: 220 },         // 채광학개론 (root)
  2:  { top: ROW(1), cx: C4[0] },       // 춤추는광석
  4:  { top: ROW(1), cx: 220 },         // 주괴좀사주괴
  3:  { top: ROW(1), cx: C4[3] },       // 코비타임
  5:  { top: ROW(2), cx: C4[0] },       // 반짝임의시작
  8:  { top: ROW(2), cx: C4[1] },       // 럭키히트
  6:  { top: ROW(2), cx: C4[2] },       // 초고속용광로
  7:  { top: ROW(2), cx: C4[3] },       // 쓸어담는광질
  9:  { top: ROW(3), cx: C4[0] },       // 반짝반짝눈이부셔
  11: { top: ROW(3), cx: C4[1] },       // 불붙은곡괭이
  12: { top: ROW(3), cx: C4[2] },       // 곡괭이나가신다
  10: { top: ROW(3), cx: C4[3] },       // 가벼운항해선
  13: { top: ROW(4), cx: C4[0] },       // 귀하신몸값
  15: { top: ROW(4), cx: C4[1] },       // 용광로풀가동
  16: { top: ROW(4), cx: C4[2] },       // 장인의손놀림
  14: { top: ROW(4), cx: C4[3] },       // 스피드복귀항로
  17: { top: ROW(5), cx: C4[0] },       // 광물드릴게요
};

const EDGES: [number, number][] = [
  [1, 2], [1, 4], [1, 3],
  [2, 5],
  [4, 8],
  [3, 6], [3, 7],
  [5, 9], [8, 11], [8, 12], [6, 10], [7, 10],
  [9, 13], [11, 15], [12, 16], [10, 14],
  [13, 17],
];

const CONTAINER_W = 490;
const CONTAINER_H = ROW(5) + NH + 10;

// ── Helpers ────────────────────────────────────────────────────────────────
function edgeStyle(parentLv: number, childLv: number) {
  if (parentLv === 0) return { stroke: '#78350f', strokeOpacity: 0.4, strokeDasharray: '4 4', glow: false };
  if (childLv === 0) return { stroke: '#f59e0b', strokeOpacity: 0.55, strokeDasharray: undefined, glow: false };
  return { stroke: '#f59e0b', strokeOpacity: 0.95, strokeDasharray: undefined, glow: true };
}

function bezier(fx: number, fy: number, tx: number, ty: number) {
  const my = (fy + ty) / 2;
  return `M${fx},${fy} C${fx},${my} ${tx},${my} ${tx},${ty}`;
}

// ── Node ───────────────────────────────────────────────────────────────────
interface SkillNodeProps {
  def: NodeDef;
  num: number;
  level: number;
  selected: boolean;
  dimmed: boolean;
  onClick?: () => void;
}

function SkillNode({ def, num, level, selected, dimmed, onClick }: SkillNodeProps) {
  const active = level > 0;
  const maxed = level >= def.max;

  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={`relative flex flex-col items-center justify-center transition-all duration-300 focus:outline-none select-none group ${dimmed && !selected ? 'opacity-25' : ''} ${!onClick ? 'cursor-default' : ''}`}
      style={{ width: NW, height: NH }}
    >
      <div className="relative flex items-center justify-center transition-all duration-300">
        <img
          src={skillImg(num)}
          alt={def.name}
          className={`w-9 h-9 object-contain [image-rendering:pixelated] transition-transform duration-300 group-hover:scale-110 rounded-sm ring-2
            ${selected
              ? 'ring-rose-400/80 scale-105 border-rose-500 bg-rose-950/40 shadow-[0_0_15px_rgba(239,68,68,0.5),inset_0_1.5px_3px_rgba(0,0,0,0.6)] ring-2 ring-rose-500/20'
              : active
                ? 'ring-amber-400/90 shadow-[0_0_4px_rgba(251,191,36,0.5)]'
                : 'ring-amber-400/20'
            }
            ${!active && !selected ? 'opacity-40 grayscale-[15%]' : ''}`}
        />
        <span
          className={`
            absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full text-[8px] font-black border leading-none shadow-xs font-mono
            ${maxed
              ? 'bg-amber-400 border-amber-300 text-amber-950'
              : active
                ? 'bg-orange-600 border-orange-400 text-white'
                : 'bg-zinc-800 border-zinc-700 text-zinc-400'
            }
          `}
        >
          {maxed ? 'MAX' : level}
        </span>
      </div>
      <span
        className={`
          text-[9px] mt-1 truncate max-w-full px-0.5 text-center transition-colors duration-200 leading-tight drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.95)]
          ${selected
            ? 'text-rose-300 font-black'
            : active
              ? 'text-white font-extrabold'
              : 'text-slate-200/80 font-bold'
          }
        `}
      >
        {def.name}
      </span>
    </button>
  );
}

// ── Tree ───────────────────────────────────────────────────────────────────
interface Props {
  levels: Record<string, number>;
  selectedSkillKey?: keyof MinerExpertConfig;
  onSelectSkill?: (key: keyof MinerExpertConfig) => void;
  highlightCategory?: 'all' | 'island' | 'wild' | 'ship' | 'slot';
}

export function MinerSkillTree({ levels, selectedSkillKey, onSelectSkill, highlightCategory = 'all' }: Props) {
  return (
    <div className="flex flex-col">
      <div
        className="overflow-x-auto select-none rounded-xl border border-border/40 p-4 flex justify-center custom-scrollbar relative"
        style={{ backgroundImage: 'url(/img/background/expert.jpeg)', backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-stone-950/65 via-amber-950/30 to-stone-950/75 pointer-events-none rounded-xl" />

        <div className="relative z-10" style={{ width: CONTAINER_W, height: CONTAINER_H }}>
          <svg className="absolute inset-0 pointer-events-none overflow-visible" width={CONTAINER_W} height={CONTAINER_H}>
            <defs>
              <filter id="miner-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {EDGES.map(([pn, cn], i) => {
              const p = LAYOUT[pn];
              const c = LAYOUT[cn];
              const pLv = levels[MINER_SKILL[pn].key] ?? 0;
              const cLv = levels[MINER_SKILL[cn].key] ?? 0;
              const style = edgeStyle(pLv, cLv);
              const pY = p.top + 54;
              const cY = c.top + 4;
              const pathD = bezier(p.cx, pY, c.cx, cY);

              return (
                <React.Fragment key={i}>
                  {style.glow && (
                    <path d={pathD} stroke="#f59e0b" strokeOpacity={0.25} strokeWidth={4.5} fill="none" strokeLinecap="round" filter="url(#miner-glow)" />
                  )}
                  <path
                    d={pathD}
                    stroke={style.stroke}
                    strokeOpacity={style.strokeOpacity}
                    strokeWidth={style.glow ? 2.2 : 1.5}
                    strokeDasharray={style.strokeDasharray}
                    fill="none"
                    strokeLinecap="round"
                    className="transition-all duration-300"
                  />
                </React.Fragment>
              );
            })}
          </svg>

          {Object.entries(LAYOUT).map(([numStr, { top, cx }]) => {
            const num = Number(numStr);
            const def = MINER_SKILL[num];
            const level = levels[def.key] ?? 0;
            const isSelected = selectedSkillKey === def.key;
            const isDimmed = highlightCategory !== 'all' && def.category !== highlightCategory;

            return (
              <div key={num} className="absolute transition-transform duration-300" style={{ left: cx - NW / 2, top: top }}>
                <SkillNode
                  def={def}
                  num={num}
                  level={level}
                  selected={isSelected}
                  dimmed={isDimmed}
                  onClick={onSelectSkill ? () => onSelectSkill(def.key) : undefined}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

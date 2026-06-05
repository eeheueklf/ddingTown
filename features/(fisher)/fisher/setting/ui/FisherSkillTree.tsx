"use client";

import React from 'react';
import { FISHER_SKILL_DATA } from '@/lib/data/fisher_info';
import type { FisherConfig } from '../hooks/useFisherSimulator';

interface NodeDef {
  key: keyof FisherConfig;
  name: string;
  data: { lv: number; point: number; gold: number; stone: number; effect: number }[];
  unit: string;
  max: number;
  category: 'island' | 'banilla' | 'common' | 'fish' | 'craft' | 'ship';
}

function skillImg(num: number) {
  return `/img/fisher/expert/skill_ocean_${num}.png`;
}

export const SKILL: Record<number, NodeDef> = {
  1: { key: 'oceanStudy', name: '해양학개론', data: FISHER_SKILL_DATA.OCEAN_STUDY, unit: '%', max: 7, category: 'island' },
  2: { key: 'doubleCatch', name: '일타쌍피', data: FISHER_SKILL_DATA.DOUBLE_CATCH, unit: '%', max: 3, category: 'fish' },
  3: { key: 'deepSea', name: '심해채집꾼', data: FISHER_SKILL_DATA.DEEP_SEA, unit: '%', max: 5, category: 'craft' },
  4: { key: 'nightLegend', name: '달밤의 대어', data: FISHER_SKILL_DATA.NIGHT_LEGEND, unit: '%', max: 3, category: 'fish' },
  5: { key: 'bait', name: '떡밥을 뿌려라!', data: FISHER_SKILL_DATA.BAIT, unit: '%', max: 10, category: 'common' },
  6: { key: 'craftPrice', name: '조개 좀 사조개', data: FISHER_SKILL_DATA.CRAFT_PRICE, unit: '%', max: 8, category: 'craft' },
  7: { key: 'alchemyPrice', name: '프리미엄 한정가', data: FISHER_SKILL_DATA.ALCHEMY_PRICE, unit: '%', max: 8, category: 'craft' },
  8: { key: 'fishPrice', name: '치솟는 생선값', data: FISHER_SKILL_DATA.FISH_PRICE, unit: '%', max: 5, category: 'fish' },
  9: { key: 'tropicalFish', name: '열대어를 찾아서', data: FISHER_SKILL_DATA.TROPICAL_FISH, unit: '%', max: 3, category: 'common' },
  10: { key: 'timeReduction', name: '물 흐르듯 술술', data: FISHER_SKILL_DATA.TIME_REDUCTION, unit: '%', max: 5, category: 'craft' },
  11: { key: 'starStar', name: '별별별!', data: FISHER_SKILL_DATA.STAR_STAR, unit: '%', max: 6, category: 'craft' },
  12: { key: 'keyFragment', name: '낚싯줄에 걸린 비밀', data: FISHER_SKILL_DATA.KEY_FRAGMENT, unit: '%', max: 8, category: 'fish' },
  13: { key: 'stormFisher', name: '폭풍의 낚시꾼', data: FISHER_SKILL_DATA.STORM_FISHER, unit: '%', max: 5, category: 'fish' },
  14: { key: 'clamRefill', name: '조개 무한리필', data: FISHER_SKILL_DATA.CLAM_REFILL, unit: '%', max: 10, category: 'craft' },
  15: { key: 'craftSlot', name: '바다처럼 넓은', data: FISHER_SKILL_DATA.CRAFT_SLOT, unit: '개', max: 5, category: 'craft' },
  16: { key: 'oceanOrder', name: '오션오더 더 더!', data: FISHER_SKILL_DATA.OCEAN_ORDER, unit: '회', max: 5, category: 'banilla' },
  17: { key: 'treasureHunter', name: '보물 사냥꾼', data: FISHER_SKILL_DATA.TREASURE_HUNTER, unit: '%', max: 8, category: 'fish' },
  18: { key: 'alchemySlot', name: '증류실 확장 공사', data: FISHER_SKILL_DATA.ALCHEMY_SLOT, unit: '개', max: 5, category: 'craft' },
  19: { key: 'precisionAlchemySlot', name: '연금은 계속된다', data: FISHER_SKILL_DATA.PRECISION_ALCHEMY_SLOT, unit: '개', max: 5, category: 'craft' },
  20: { key: 'shipRepair', name: '수리수리 마수리!', data: FISHER_SKILL_DATA.SHIP_REPAIR, unit: '회', max: 5, category: 'fish' },
  21: { key: 'shipGrade', name: '탐나는 탐사선', data: FISHER_SKILL_DATA.SHIP_GRADE, unit: '%', max: 2, category: 'ship' },
  22: { key: 'shipCount', name: '다다익 "선"', data: FISHER_SKILL_DATA.SHIP_COUNT, unit: '개', max: 3, category: 'ship' },
};

// ── Layout Config ──────────────────────────────────────────────────────────
const NW = 72;
const NH = 76;
const GAP_Y = 24;
const ROWS = 7;

function rowTop(r: number) {
  return r * (NH + GAP_Y);
}

// Column centers for each row
const C4 = [55, 165, 275, 385];                      // rows 2-5 (4 nodes)
const C2 = [(C4[0] + C4[1]) / 2, (C4[2] + C4[3]) / 2];      // row 1  (2 nodes)
const C1 = [(C2[0] + C2[1]) / 2];                         // row 0  (root)

const LAYOUT: Record<number, { row: number; cx: number }> = {
  1: { row: 0, cx: C1[0] },
  2: { row: 1, cx: C2[0] }, 3: { row: 1, cx: C2[1] },
  4: { row: 2, cx: C4[0] }, 5: { row: 2, cx: C4[1] }, 6: { row: 2, cx: C4[2] }, 7: { row: 2, cx: C4[3] },
  8: { row: 3, cx: C4[0] }, 9: { row: 3, cx: C4[1] }, 10: { row: 3, cx: C4[2] }, 11: { row: 3, cx: C4[3] },
  12: { row: 4, cx: C4[0] }, 13: { row: 4, cx: C4[1] }, 14: { row: 4, cx: C4[2] }, 15: { row: 4, cx: C4[3] },
  16: { row: 5, cx: C4[0] }, 17: { row: 5, cx: C4[1] }, 18: { row: 5, cx: C4[2] }, 19: { row: 5, cx: C4[3] },
  // 20 → under 17 (C4[1]=165), 21+22 → split under 19 (C4[3]=385)
  20: { row: 6, cx: C4[1] }, 21: { row: 6, cx: C4[3] - 50 }, 22: { row: 6, cx: C4[3] + 50 },
};

// [parent, child]
const EDGES: [number, number][] = [
  [1, 2], [1, 3],
  [2, 4], [2, 5], [3, 6], [3, 7],
  [4, 8], [5, 9], [6, 10], [7, 11],
  [8, 12], [9, 13], [10, 14], [11, 15],
  [12, 16], [13, 17], [14, 18], [15, 19],
  [17, 20], [19, 21], [19, 22],
];

const CONTAINER_W = 490;
const CONTAINER_H = rowTop(ROWS - 1) + NH + 10;

// ── Helpers ────────────────────────────────────────────────────────────────
function edgeStyle(parentLv: number, childLv: number) {
  // Inactive lines are cyan-blue, active lines are yellow/gold
  if (parentLv === 0) return { stroke: '#0284c7', strokeOpacity: 0.35, strokeDasharray: '4 4', glow: false };
  if (childLv === 0) return { stroke: '#fbbf24', strokeOpacity: 0.55, strokeDasharray: undefined, glow: false };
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
      {/* Circle aura outer container */}
      <div
        className={`
          relative flex items-center justify-center rounded-full border-2 transition-all duration-300
          ${selected
            ? 'w-14 h-14 scale-105 border-rose-500 bg-rose-950/40 shadow-[0_0_15px_rgba(239,68,68,0.5),inset_0_1.5px_3px_rgba(0,0,0,0.6)] ring-2 ring-rose-500/20'
            : active
              ? maxed
                ? 'w-13 h-13 border-amber-400 bg-amber-950/40 shadow-[0_0_12px_rgba(245,158,11,0.45),inset_0_1.5px_3px_rgba(0,0,0,0.6)]'
                : 'w-13 h-13 border-blue-400 bg-blue-950/40 shadow-[0_0_10px_rgba(56,189,248,0.4),inset_0_1.5px_3px_rgba(0,0,0,0.6)]'
              : 'w-13 h-13 border-slate-700/60 bg-slate-950/80 shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.6)] hover:opacity-90 hover:border-slate-500 hover:bg-slate-900/90'
          }
        `}
      >
        <img
          src={skillImg(num)}
          alt={def.name}
          className={`w-7 h-7 object-contain [image-rendering:pixelated] transition-transform duration-300 group-hover:scale-110 ${!active && !selected ? 'opacity-40 grayscale-[15%]' : ''}`}
        />

        {/* Level badge */}
        <span
          className={`
            absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full text-[8px] font-black border leading-none shadow-xs font-mono
            ${maxed
              ? 'bg-amber-400 border-amber-300 text-amber-950'
              : active
                ? 'bg-blue-600 border-blue-400 text-white'
                : 'bg-zinc-800 border-zinc-700 text-zinc-400'
            }
          `}
        >
          {maxed ? 'MAX' : level}
        </span>
      </div>

      {/* Label under circle - with drop shadows for readability on any background image */}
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
  selectedSkillKey?: keyof FisherConfig;
  onSelectSkill?: (key: keyof FisherConfig) => void;
  onUpdate?: (key: keyof FisherConfig, value: number) => void;
  highlightCategory?: 'all' | 'island' | 'banilla' | 'common' | 'fish' | 'craft' | 'ship';
}

export function FisherSkillTree({ levels, selectedSkillKey, onSelectSkill, highlightCategory = 'all' }: Props) {
  return (
    <div className="flex flex-col">
      <div
        className="overflow-x-auto select-none rounded-xl border border-border/40 p-4 flex justify-center custom-scrollbar relative"
        style={{ backgroundImage: 'url(/img/background/expert.jpeg)', backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        {/* Dark oceanic overlay layer to ensure maximum node/text contrast on the background image */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-blue-950/25 to-slate-950/60 pointer-events-none rounded-xl" />

        <div className="relative z-10" style={{ width: CONTAINER_W, height: CONTAINER_H }}>
          {/* Connector Paths */}
          <svg
            className="absolute inset-0 pointer-events-none overflow-visible"
            width={CONTAINER_W} height={CONTAINER_H}
          >
            <defs>
              <filter id="active-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {EDGES.map(([pn, cn], i) => {
              const p = LAYOUT[pn];
              const c = LAYOUT[cn];
              const pLv = levels[SKILL[pn].key] ?? 0;
              const cLv = levels[SKILL[cn].key] ?? 0;
              const style = edgeStyle(pLv, cLv);

              // Connect from bottom-center of parent circle to top-center of child circle
              const pY = rowTop(p.row) + 54;
              const cY = rowTop(c.row) + 4;
              const pathD = bezier(p.cx, pY, c.cx, cY);

              return (
                <React.Fragment key={i}>
                  {style.glow && (
                    <path
                      d={pathD}
                      stroke="#fbbf24"
                      strokeOpacity={0.25}
                      strokeWidth={4.5}
                      fill="none"
                      strokeLinecap="round"
                      filter="url(#active-glow)"
                    />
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

          {/* Node Components */}
          {Object.entries(LAYOUT).map(([numStr, { row, cx }]) => {
            const num = Number(numStr);
            const def = SKILL[num];
            const level = levels[def.key] ?? 0;
            const isSelected = selectedSkillKey === def.key;
            const isDimmed = highlightCategory !== 'all' && def.category !== highlightCategory;

            return (
              <div
                key={num}
                className="absolute transition-transform duration-300"
                style={{ left: cx - NW / 2, top: rowTop(row) }}
              >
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

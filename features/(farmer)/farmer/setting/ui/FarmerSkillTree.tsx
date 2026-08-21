"use client";


import { cdn } from '@/lib/utils/cdn'
import React from 'react';
import { FARMER_SKILL_DATA } from '@/lib/data/farmer_info';
import { SkillNode, FARMER_NODE_THEME } from '@/shared/components/skill-node';
import type { FarmerConfig } from '../hooks/useFarmerSimulator';

interface NodeDef {
  key: keyof FarmerConfig;
  name: string;
  data: { lv: number; point: number; gold: number; stone: number; effect: number }[];
  unit: string;
  max: number;
  category: 'harvest' | 'kitchen' | 'coffee' | 'serenity';
}

export function skillImg(num: number) {
  return cdn(`/img/farmer/expert/skill_cultivation_${num}.png`);
}

export const SKILL: Record<number, NodeDef> = {
  1: { key: 'farmStudy', name: '재배학개론', data: FARMER_SKILL_DATA.FARM_STUDY, unit: '%', max: 7, category: 'harvest' },
  2: { key: 'woodcutting', name: '난 아직 베고파', data: FARMER_SKILL_DATA.WOODCUTTING, unit: '%', max: 4, category: 'harvest' },
  3: { key: 'fruitParty', name: '후르츠 파티', data: FARMER_SKILL_DATA.FRUIT_PARTY, unit: '%', max: 5, category: 'harvest' },
  4: { key: 'fireUp', name: '불 더 올려!', data: FARMER_SKILL_DATA.FIRE_UP, unit: '%', max: 5, category: 'kitchen' },
  5: { key: 'natureGift', name: '자연이 주는 선물', data: FARMER_SKILL_DATA.NATURE_GIFT, unit: '%', max: 10, category: 'harvest' },
  6: { key: 'harvestBonus', name: '오늘도 풍년이다!', data: FARMER_SKILL_DATA.HARVEST_BONUS, unit: '%', max: 7, category: 'harvest' },
  7: { key: 'sweep', name: '쓸어담는 맛', data: FARMER_SKILL_DATA.SWEEP, unit: '초', max: 5, category: 'harvest' },
  8: { key: 'bulkCook', name: '한 솥 가득', data: FARMER_SKILL_DATA.BULK_COOK, unit: '%', max: 5, category: 'kitchen' },
  9: { key: 'foodPrice', name: '돈 좀 벌어볼까?', data: FARMER_SKILL_DATA.FOOD_PRICE, unit: '%', max: 10, category: 'kitchen' },
  10: { key: 'kingCrop', name: '왕 크니까 왕 좋아', data: FARMER_SKILL_DATA.KING_CROP, unit: '%', max: 4, category: 'harvest' },
  11: { key: 'seedBonus', name: '씨앗은 덤이야', data: FARMER_SKILL_DATA.SEED_BONUS, unit: '%', max: 10, category: 'harvest' },
  12: { key: 'kitchenSlot', name: '5성급 주방', data: FARMER_SKILL_DATA.KITCHEN_SLOT, unit: '개', max: 5, category: 'kitchen' },
  13: { key: 'baseDrop', name: '불붙은 괭이', data: FARMER_SKILL_DATA.BASE_DROP, unit: '%', max: 10, category: 'harvest' },
  14: { key: 'harvestRange', name: '수확은 한방에!', data: FARMER_SKILL_DATA.HARVEST_RANGE, unit: '칸', max: 2, category: 'harvest' },
  25: { key: 'humanTractor', name: '인간 트랙터', data: FARMER_SKILL_DATA.HUMAN_TRACTOR, unit: '칸', max: 4, category: 'harvest' },
  15: { key: 'processSlot', name: '가공의 신', data: FARMER_SKILL_DATA.PROCESS_SLOT, unit: '개', max: 5, category: 'kitchen' },
  16: { key: 'seedPlant', name: '씨앗 장전 완료!', data: FARMER_SKILL_DATA.SEED_PLANT, unit: '칸', max: 2, category: 'harvest' },
  17: { key: 'freshKeep', name: '신선함 유지 기술', data: FARMER_SKILL_DATA.FRESH_KEEP, unit: '일', max: 3, category: 'kitchen' },
  18: { key: 'milkSlot', name: '몽글몽글', data: FARMER_SKILL_DATA.MILK_SLOT, unit: '개', max: 4, category: 'coffee' },
  19: { key: 'coffeePrice', name: '커피값이 밥값', data: FARMER_SKILL_DATA.COFFEE_PRICE, unit: '%', max: 10, category: 'coffee' },
  20: { key: 'coffeeTray', name: '오늘 좀 한가하네?', data: FARMER_SKILL_DATA.COFFEE_TRAY, unit: '개', max: 5, category: 'coffee' },
  21: { key: 'barista', name: '프로 바리스타', data: FARMER_SKILL_DATA.BARISTA, unit: 'Lv', max: 3, category: 'coffee' },
  22: { key: 'coffeeKeep', name: '풍미 유지 기술', data: FARMER_SKILL_DATA.COFFEE_KEEP, unit: '일', max: 3, category: 'coffee' },
  24: { key: 'fastWarm', name: '빠르고 따뜻하게', data: FARMER_SKILL_DATA.FAST_WARM, unit: '%', max: 3, category: 'coffee' },
  23: { key: 'coffeeClick', name: '식은 커피 먹기지', data: FARMER_SKILL_DATA.COFFEE_CLICK, unit: '%', max: 3, category: 'coffee' },
  26: { key: 'floristIntro', name: '플로리스트 입문', data: FARMER_SKILL_DATA.FLORIST_INTRO, unit: '%', max: 4, category: 'serenity' },
  27: { key: 'fragranceHandler', name: '향기를 다루는 사람', data: FARMER_SKILL_DATA.FRAGRANCE_HANDLER, unit: '회', max: 5, category: 'serenity' },
  28: { key: 'beautyPeak', name: '아름다움의 극치', data: FARMER_SKILL_DATA.BEAUTY_PEAK, unit: '%', max: 10, category: 'serenity' },
  29: { key: 'sparkleKeep', name: '반짝임 유지 기술', data: FARMER_SKILL_DATA.SPARKLE_KEEP, unit: '일', max: 4, category: 'serenity' },
};

const NW = 72;
const NH = 50;
const GAP_Y = 20;
const ROWS = 13;

const ROW_TOP: readonly number[] = (() => {
  const tops = [8];
  for (let r = 1; r <= 13; r++) {
    const gap = (r >= 3 && r <= 8) ? 0 : GAP_Y;
    tops.push(tops[r - 1] + NH + gap);
  }
  return tops;
})();

function rowTop(r: number) { return ROW_TOP[r] ?? 0; }

const C4 = [55, 165, 275, 385];
const C2 = [(C4[0] + C4[1]) / 2, (C4[2] + C4[3]) / 2];
const C1 = [(C2[0] + C2[1]) / 2];
const C5 = C4[3] + (C4[1] - C4[0]);

const LAYOUT: Record<number, { row: number; cx: number }> = {
  1: { row: 0, cx: C4[2] },
  2: { row: 1, cx: C2[0] }, 3: { row: 1, cx: C4[3] },
  4: { row: 2, cx: C4[1] }, 5: { row: 2, cx: C4[3] },
  6: { row: 3, cx: C4[0] }, 7: { row: 3, cx: C4[2] },
  26: { row: 3, cx: C5 },
  8: { row: 4, cx: C4[1] }, 9: { row: 4, cx: C4[3] },
  10: { row: 5, cx: C4[0] }, 11: { row: 5, cx: C4[2] },
  27: { row: 5, cx: C5 },
  12: { row: 6, cx: C4[1] }, 13: { row: 6, cx: C4[3] },
  14: { row: 7, cx: C4[0] }, 15: { row: 7, cx: C4[2] },
  28: { row: 7, cx: C5 },
  29: { row: 10, cx: C4[0] },
  25: { row: 9, cx: C4[0] },
  16: { row: 8, cx: C4[1] }, 17: { row: 8, cx: C4[3] },
  18: { row: 9, cx: C1[0] }, 19: { row: 9, cx: C2[1] },
  20: { row: 10, cx: C1[0] },
  22: { row: 11, cx: C4[2] },
  21: { row: 11, cx: C4[1] },
  23: { row: 12, cx: C4[1] },
  24: { row: 12, cx: C4[2] },
};

const EDGES: [number, number][] = [
  [1, 2], [1, 3],
  [2, 4], [2, 6],
  [3, 5], [3, 7], [3, 26],
  [4, 8], [5, 9],
  [6, 10], [8, 12], [7, 11], [9, 13],
  [10, 14], [12, 16], [11, 15], [13, 17],
  [14, 25],
  [26, 27], [27, 28],
  [25, 29],
  [15, 18], [15, 19],
  [18, 20],
  [20, 21], [20, 22],
  [21, 23], [22, 24],
];

const CONTAINER_W = 600;
const CONTAINER_H = rowTop(ROWS - 1) + NH + 10;

// ── Helpers ────────────────────────────────────────────────────────────────
function edgeStyle(parentLv: number, childLv: number) {
  if (parentLv === 0) return { stroke: '#14532d', strokeOpacity: 0.4, strokeDasharray: '4 4', glow: false };
  if (childLv === 0) return { stroke: '#22c55e', strokeOpacity: 0.55, strokeDasharray: undefined, glow: false };
  return { stroke: '#22c55e', strokeOpacity: 0.95, strokeDasharray: undefined, glow: true };
}

function bezier(fx: number, fy: number, tx: number, ty: number) {
  const my = (fy + ty) / 2;
  return `M${fx},${fy} C${fx},${my} ${tx},${my} ${tx},${ty}`;
}

// ── Tree ───────────────────────────────────────────────────────────────────
interface Props {
  levels: Record<string, number>;
  selectedSkillKey?: keyof FarmerConfig;
  onSelectSkill?: (key: keyof FarmerConfig) => void;
  onUpdate?: (key: keyof FarmerConfig, value: number) => void;
  highlightCategory?: 'all' | 'harvest' | 'kitchen' | 'coffee' | 'serenity';
}

export function FarmerSkillTree({ levels, selectedSkillKey, onSelectSkill, highlightCategory = 'all' }: Props) {
  return (
    <div className="flex flex-col">
      <div className="overflow-x-auto select-none rounded-xl border border-green-500/40 custom-scrollbar">
        <div
          className="w-full min-w-max p-4 flex justify-center relative"
          style={{ backgroundImage: `url(${cdn('/img/shared/background/expert.jpeg')})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
        >
          <div className="absolute inset-0 pointer-events-none" />
          <div className="absolute inset-0 bg-green-800/10 pointer-events-none" />

          <div className="relative z-10" style={{ width: CONTAINER_W, height: CONTAINER_H }}>
            <svg
              className="absolute inset-0 pointer-events-none overflow-visible"
              width={CONTAINER_W} height={CONTAINER_H}
            >
              <defs>
                <filter id="farmer-active-glow" x="-20%" y="-20%" width="140%" height="140%">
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

                const pY = rowTop(p.row) + NH - 6;
                const cY = rowTop(c.row) + 4;
                const pathD = bezier(p.cx, pY, c.cx, cY);

                return (
                  <React.Fragment key={i}>
                    {style.glow && (
                      <path
                        d={pathD}
                        stroke="#22c55e"
                        strokeOpacity={0.25}
                        strokeWidth={4.5}
                        fill="none"
                        strokeLinecap="round"
                        filter="url(#farmer-active-glow)"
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
                    name={def.name}
                    imgSrc={skillImg(num)}
                    level={level}
                    max={def.max}
                    selected={isSelected}
                    dimmed={isDimmed}
                    theme={FARMER_NODE_THEME}
                    width={NW}
                    height={NH}
                    onClick={onSelectSkill ? () => onSelectSkill(def.key) : undefined}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

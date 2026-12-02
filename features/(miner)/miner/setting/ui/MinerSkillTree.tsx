"use client";


import { cdn } from '@/lib/utils/cdn'
import React from 'react';
import { SKILL_DATA } from '@/lib/data/miner';
import { SkillNode, MINER_NODE_THEME } from '@/shared/components/skill-node';
import type { MinerExpertConfig } from '../hooks/useMinerSimulator';

interface NodeDef {
  key: keyof MinerExpertConfig;
  name: string;
  data: { lv: number; point: number; gold: number; stone: number; effect: number; amt?: number }[];
  unit: string;
  max: number;
  category: 'island' | 'wild' | 'ship' | 'slot';
}

export function skillImg(num: number) {
  return cdn(`/img/miner/expert/skill_mining_${num}.png`);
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
  18: { key: 'gemGod', name: '세공의 신', data: SKILL_DATA.GEM_GOD, unit: '%', max: 4, category: 'island' },
  19: { key: 'candyDrop', name: '아이원츄캔디!', data: SKILL_DATA.CANDY_DROP, unit: '%', max: 7, category: 'island' },
  20: { key: 'laborOffice', name: '인력사무소', data: SKILL_DATA.LABOR_OFFICE, unit: '%', max: 6, category: 'wild' },
  21: { key: 'fluorescentPainting', name: '내가그린형광그림', data: SKILL_DATA.FLUORESCENT_PAINTING, unit: '%', max: 9, category: 'island' },
  22: { key: 'golemVisit', name: '골렘의 가정방문', data: SKILL_DATA.GOLEM_VISIT, unit: '%', max: 5, category: 'wild' },
};

// ── Layout ─────────────────────────────────────────────────────────────────
// 4열 6행 그리드 (해양과 동일한 구조):
//   row0 :                 1(채광학개론)
//   row1 : 2(춤추는광석)   4(주괴좀사주괴)   3(코비타임)
//   row2 : 5(반짝임)       8(럭키히트)       6(초고속용광로)  7(쓸어담는광질)
//   row3 : 9(반짝반짝)    11(불붙은곡괭이)  12(곡괭이나가신다) 10(가벼운항해선)
//   row4 :13(귀하신몸값)  15(용광로풀가동)  16(장인의손놀림)  14(스피드복귀항로)
//   row5 :17(광물드릴게요) 19(아이원츄캔디!) 20(인력사무소)
//   row6 :18(세공의신)    22(골렘의가정방문) 21(내가그린형광그림)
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
  18: { top: ROW(6), cx: C4[0] },       // 세공의신
  19: { top: ROW(5), cx: C4[1] },       // 아이원츄캔디!
  20: { top: ROW(5), cx: C4[2] },       // 인력사무소
  21: { top: ROW(6), cx: C4[2] },       // 내가그린형광그림
  22: { top: ROW(6), cx: C4[1] },       // 골렘의가정방문
};

const EDGES: [number, number][] = [
  [1, 2], [1, 4], [1, 3],
  [2, 5],
  [4, 8],
  [3, 6], [3, 7],
  [5, 9], [8, 11], [8, 12], [6, 10], [7, 10],
  [9, 13], [11, 15], [12, 16], [10, 14],
  [13, 17],
  [17, 18],
  [19, 22],
  [20, 21],
];

// 용광로풀가동(15) + 장인의손놀림(16)이 합류했다가 아이원츄캔디!(19) + 인력사무소(20)로 분기하는 지점
const JUNCTION = { cx: (C4[1] + C4[2]) / 2, cy: ROW(4) + NH + Math.floor(GAP_Y / 2) };

const CONTAINER_W = 490;
const CONTAINER_H = ROW(6) + NH + 10;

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

function JunctionEdges({ levels }: { levels: Record<string, number> }) {
  const lv15 = levels[MINER_SKILL[15].key] ?? 0;
  const lv16 = levels[MINER_SKILL[16].key] ?? 0;
  const lv19 = levels[MINER_SKILL[19].key] ?? 0;
  const lv20 = levels[MINER_SKILL[20].key] ?? 0;
  const jLv = lv15 > 0 && lv16 > 0 ? 1 : 0;
  const { cx: jx, cy: jy } = JUNCTION;

  const segments = [
    { fx: LAYOUT[15].cx, fy: LAYOUT[15].top + 54, tx: jx, ty: jy, pLv: lv15, cLv: jLv },
    { fx: LAYOUT[16].cx, fy: LAYOUT[16].top + 54, tx: jx, ty: jy, pLv: lv16, cLv: jLv },
    { fx: jx, fy: jy, tx: LAYOUT[19].cx, ty: LAYOUT[19].top + 4, pLv: jLv, cLv: lv19 },
    { fx: jx, fy: jy, tx: LAYOUT[20].cx, ty: LAYOUT[20].top + 4, pLv: jLv, cLv: lv20 },
  ];

  return (
    <>
      {segments.map((seg, i) => {
        const style = edgeStyle(seg.pLv, seg.cLv);
        const pathD = bezier(seg.fx, seg.fy, seg.tx, seg.ty);
        return (
          <React.Fragment key={`j${i}`}>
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
      <circle
        cx={jx} cy={jy} r={3.5}
        fill={jLv > 0 ? '#f59e0b' : '#78350f'}
        opacity={jLv > 0 ? 0.95 : 0.45}
        className="transition-all duration-300"
      />
    </>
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
      <div className="overflow-x-auto select-none rounded-xl border border-amber-500/40 custom-scrollbar">
        <div
          className="w-full min-w-max p-4 flex justify-center relative"
          style={{ backgroundImage: `url(${cdn('/img/shared/background/expert.jpeg')})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-stone-950/65 via-amber-950/30 to-stone-950/75 pointer-events-none" />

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

              {/* 합류 분기: 15(용광로)+16(장인) → junction → 19(아이원츄)+20(인력사무소) */}
              <JunctionEdges levels={levels} />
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
                    name={def.name}
                    imgSrc={skillImg(num)}
                    level={level}
                    max={def.max}
                    selected={isSelected}
                    dimmed={isDimmed}
                    theme={MINER_NODE_THEME}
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

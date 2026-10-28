"use client";


import { cdn } from '@/lib/utils/cdn'
import React from 'react';
import { HUNTER_SKILL_DATA } from '@/lib/data/hunter_info';
import { SkillNode, HUNTER_NODE_THEME } from '@/shared/components/skill-node';
import type { HunterConfig } from '../hooks/useHunterSimulator';

interface NodeDef {
  key: keyof HunterConfig;
  name: string;
  data: { lv: number; point: number; gold: number; stone: number; effect: number }[];
  unit: string;
  max: number;
  category: 'hunt' | 'combo' | 'soul' | 'capture';
}

export function skillImg(num: number) {
  return cdn(`/img/hunter/expert/skill_hunting_${num}.png`);
}

export const SKILL: Record<number, NodeDef> = {
  1: { key: 'huntStudy', name: '사냥학개론', data: HUNTER_SKILL_DATA.HUNT_STUDY, unit: '%', max: 7, category: 'hunt' },
  2: { key: 'comboMax', name: '끝까지 간다!', data: HUNTER_SKILL_DATA.COMBO_MAX, unit: '콤보', max: 5, category: 'combo' },
  3: { key: 'beastHeart', name: '야수의 심장', data: HUNTER_SKILL_DATA.BEAST_HEART, unit: '%', max: 7, category: 'hunt' },
  4: { key: 'soulPrice', name: '값어치 증명', data: HUNTER_SKILL_DATA.SOUL_PRICE, unit: '%', max: 6, category: 'soul' },
  5: { key: 'comboTime', name: '흐름 유지', data: HUNTER_SKILL_DATA.COMBO_TIME, unit: '초', max: 10, category: 'combo' },
  6: { key: 'speedBuff', name: '누구보다 빠르게', data: HUNTER_SKILL_DATA.SPEED_BUFF, unit: '초', max: 7, category: 'combo' },
  7: { key: 'lootDrop', name: '추가 손질', data: HUNTER_SKILL_DATA.LOOT_DROP, unit: '%', max: 7, category: 'hunt' },
  8: { key: 'soulCraftTime', name: '고속 영혼 가공기', data: HUNTER_SKILL_DATA.SOUL_CRAFT_TIME, unit: '%', max: 5, category: 'soul' },
  9: { key: 'comboLoot', name: '남들과는 다르게', data: HUNTER_SKILL_DATA.COMBO_LOOT, unit: '%', max: 7, category: 'combo' },
  10: { key: 'soulDrop', name: '변종 개체', data: HUNTER_SKILL_DATA.SOUL_DROP, unit: '%', max: 10, category: 'soul' },
  11: { key: 'soulCraftSlot', name: '가공실 증설', data: HUNTER_SKILL_DATA.SOUL_CRAFT_SLOT, unit: '개', max: 5, category: 'soul' },
  12: { key: 'predatorSpawn', name: '피 냄새가 나', data: HUNTER_SKILL_DATA.PREDATOR_SPAWN, unit: '%', max: 3, category: 'hunt' },
  13: { key: 'engraveSuccess', name: '검증된 방식', data: HUNTER_SKILL_DATA.ENGRAVE_SUCCESS, unit: '%', max: 4, category: 'capture' },
  14: { key: 'capturePrice', name: '상태 좋네!', data: HUNTER_SKILL_DATA.CAPTURE_PRICE, unit: '%', max: 6, category: 'capture' },
  15: { key: 'trapSuccess', name: '넌 내 거야!', data: HUNTER_SKILL_DATA.TRAP_SUCCESS, unit: '%', max: 6, category: 'capture' },
  19: { key: 'delicateHandling', name: '섬세한 손질', data: HUNTER_SKILL_DATA.DELICATE_HANDLING, unit: '%', max: 5, category: 'capture' },
  16: { key: 'paymentTime', name: '언제까지 기다려?', data: HUNTER_SKILL_DATA.PAYMENT_TIME, unit: '%', max: 5, category: 'capture' },
  17: { key: 'wraithPrice', name: '원혼 사냥꾼', data: HUNTER_SKILL_DATA.WRAITH_PRICE, unit: '%', max: 10, category: 'soul' },
  18: { key: 'instaKill', name: '일격필살', data: HUNTER_SKILL_DATA.INSTA_KILL, unit: '%', max: 3, category: 'hunt' },
  20: { key: 'beastStock', name: '맹수 대량 입고', data: HUNTER_SKILL_DATA.BEAST_STOCK, unit: '개', max: 4, category: 'capture' },
  21: { key: 'bountyHunter', name: '현상금 사냥꾼', data: HUNTER_SKILL_DATA.BOUNTY_HUNTER, unit: '%', max: 5, category: 'hunt' },
  22: { key: 'craftsmanDignity', name: '장인의 품격', data: HUNTER_SKILL_DATA.CRAFTSMAN_DIGNITY, unit: '%', max: 9, category: 'soul' },
  23: { key: 'oneTouchSand', name: '원터치 모래', data: HUNTER_SKILL_DATA.ONE_TOUCH_SAND, unit: '', max: 1, category: 'capture' },
  24: { key: 'giftReady', name: '널 위해 준비했어', data: HUNTER_SKILL_DATA.GIFT_READY, unit: '개', max: 2, category: 'capture' },
};

const NW = 72;
const NH = 76;
const GAP_Y = 24;

const ROW = (r: number) => r * (NH + GAP_Y);
const C4 = [55, 165, 275, 385];

const LAYOUT: Record<number, { top: number; cx: number }> = {
  1: { top: ROW(0), cx: 220 }, // 사냥학개론
  2: { top: ROW(1), cx: C4[0] }, // 끝까지 간다!
  3: { top: ROW(1), cx: C4[3] }, // 값어치 증명
  4: { top: ROW(1), cx: 220 }, // 야수의 심장
  5: { top: ROW(2), cx: C4[0] }, // 흐름 유지
  6: { top: ROW(2), cx: C4[1] }, // 고속 영혼 가공기
  7: { top: ROW(2), cx: C4[3] }, // 추가 손질
  8: { top: ROW(2), cx: C4[2] }, // 누구보다 빠르게
  9: { top: ROW(3), cx: C4[0] }, // 남들과는 다르게
  10: { top: ROW(3), cx: C4[3] }, // 변종 개체
  11: { top: ROW(3), cx: 220 }, // 가공실 증설
  12: { top: ROW(4), cx: C4[0] }, // 피 냄새가 나
  13: { top: ROW(4), cx: C4[3] }, // 검증된 방식
  14: { top: ROW(4), cx: C4[1] }, // 상태 좋네!
  15: { top: ROW(4), cx: C4[2] }, // 넌 내 거야!
  19: { top: ROW(5), cx: C4[2] }, // 섬세한 손질
  16: { top: ROW(5), cx: C4[3] }, // 언제까지 기다려?
  17: { top: ROW(5), cx: C4[0] }, // 원혼 사냥꾼
  18: { top: ROW(6), cx: C4[0] }, // 일격필살
  20: { top: ROW(6), cx: C4[3] }, // 맹수 대량 입고
  21: { top: ROW(5), cx: C4[1] }, // 현상금 사냥꾼
  22: { top: ROW(6), cx: C4[1] }, // 장인의 품격
  23: { top: ROW(7), cx: C4[0] }, // 원터치 모래
  24: { top: ROW(7), cx: C4[3] }, // 널 위해 준비했어
};

const EDGES: [number, number][] = [
  [1, 2], [1, 3], [1, 4],
  [2, 5], [2, 6], [3, 7],
  [5, 9], [6, 9], [4, 8],
  [8, 11], [9, 12], [11, 14], [11, 15],
  [15, 19],
  [7, 10], [10, 13], [13, 16], [16, 20],
  [12, 17], [17, 18],
  [14, 21], [21, 22],
  [18, 23], [20, 24]
];

const CONTAINER_W = 490;
const CONTAINER_H = ROW(8) + NH + 10;

// ── Helpers ────────────────────────────────────────────────────────────────
function edgeStyle(parentLv: number, childLv: number) {
  if (parentLv === 0) return { stroke: '#4c0519', strokeOpacity: 0.4, strokeDasharray: '4 4', glow: false };
  if (childLv === 0) return { stroke: '#f43f5e', strokeOpacity: 0.55, strokeDasharray: undefined, glow: false };
  return { stroke: '#f43f5e', strokeOpacity: 0.95, strokeDasharray: undefined, glow: true };
}

function bezier(fx: number, fy: number, tx: number, ty: number) {
  const my = (fy + ty) / 2;
  return `M${fx},${fy} C${fx},${my} ${tx},${my} ${tx},${ty}`;
}

interface Props {
  levels: Record<string, number>;
  selectedSkillKey?: keyof HunterConfig;
  onSelectSkill?: (key: keyof HunterConfig) => void;
  onUpdate?: (key: keyof HunterConfig, value: number) => void;
  highlightCategory?: 'all' | 'hunt' | 'combo' | 'soul' | 'capture';
}

export function HunterSkillTree({ levels, selectedSkillKey, onSelectSkill, onUpdate, highlightCategory = 'all' }: Props) {
  return (
    <div className="overflow-x-auto select-none rounded-xl border border-rose-500/40 custom-scrollbar">
      <div
        className="w-full min-w-max p-4 flex justify-center relative"
        style={{ backgroundImage: `url(${cdn('/img/shared/background/expert.jpeg')})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-stone-950/65 via-rose-950/30 to-stone-950/75 pointer-events-none" />

        <div className="relative z-10" style={{ width: CONTAINER_W, height: CONTAINER_H }}>
          <svg className="absolute inset-0 pointer-events-none overflow-visible" width={CONTAINER_W} height={CONTAINER_H}>
            <defs>
              <filter id="hunter-glow" x="-20%" y="-20%" width="140%" height="140%">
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

              const pY = p.top + 54;
              const cY = c.top + 4;
              const pathD = bezier(p.cx, pY, c.cx, cY);

              return (
                <React.Fragment key={i}>
                  {style.glow && (
                    <path
                      d={pathD}
                      stroke="#f43f5e"
                      strokeOpacity={0.25}
                      strokeWidth={4.5}
                      fill="none"
                      strokeLinecap="round"
                      filter="url(#hunter-glow)"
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

          {Object.entries(LAYOUT).map(([numStr, { top, cx }]) => {
            const num = Number(numStr);
            const def = SKILL[num];
            const level = levels[def.key] ?? 0;
            const isSelected = selectedSkillKey === def.key;
            const isDimmed = highlightCategory !== 'all' && def.category !== highlightCategory;

            return (
              <div
                key={num}
                className="absolute transition-transform duration-300"
                style={{ left: cx - NW / 2, top }}
              >
                <SkillNode
                  name={def.name}
                  imgSrc={skillImg(num)}
                  level={level}
                  max={def.max}
                  selected={isSelected}
                  dimmed={isDimmed}
                  theme={HUNTER_NODE_THEME}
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
  );
}

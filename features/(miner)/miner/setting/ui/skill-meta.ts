import { MINER_SKILL, skillImg } from './MinerSkillTree';
import type { MinerExpertConfig } from '../hooks/useMinerSimulator';

const byKey = new Map(
  Object.entries(MINER_SKILL).map(([numStr, s]) => [s.key, { ...s, num: Number(numStr) }])
);

const m = (key: keyof MinerExpertConfig, desc: string) => {
  const info = byKey.get(key);
  if (!info) throw new Error(`Skill with key "${key}" not found in MINER_SKILL`);
  const { num, ...rest } = info;
  return {
    ...rest,
    desc,
    image: skillImg(num),
  };
};

export const SKILL_META = [
  // 아일랜드
  m('miningStudy',   '아일랜드 채광 시 획득 경험치 증가'),
  m('kobiTime',      '아일랜드 채광 시 코비 등장 확률 증가'),
  m('ingotPrice',    '주괴 상점/무역 판매가 증가'),
  m('sparkle',       '아일랜드 채광 시 보석 추가 드롭 확률 및 개수 증가'),
  m('sweepMine',     '아일랜드 광석 한번에 캐기 지속 시간 증가 (쉬프트 우클릭)'),
  m('luckyHit',      '아일랜드 채광 시 광석 추가 드롭 확률 및 개수 증가'),
  m('dazzle',        '보석 상점/무역 판매가 증가'),
  m('fiery',         '채광 시 주괴 추가 드롭 확률 증가'),
  m('preciousPrice', '귀중품 상점 판매가 증가'),
  // 야생
  m('dancingOre',    '야생 채광 시 광석 골렘 등장 확률 증가'),
  m('pickaxeWide',   '야생 3x3 범위 채광 지속 시간 증가 (쉬프트 우클릭)'),
  m('drillWild',     '야생 특수 광석 채광 시 광물 추가 드롭 확률 증가'),
  // 슬롯/가공
  m('furnaceSpeed',  '채광물 가공/강화 제작 시설 제작 시간 감소'),
  m('furnaceSlot',   '채광물 가공 시설 대기 슬롯 증가'),
  m('craftSlot',     '강화 제작 시설 대기 슬롯 증가'),
  // 항해
  m('lightShip',     '항해 포인트 증가 (항해도에 반영)'),
  m('fastReturn',    '항해선 복귀 시간 감소 (항해도에 반영)'),
];

export type MinerSkillMeta = typeof SKILL_META[number];

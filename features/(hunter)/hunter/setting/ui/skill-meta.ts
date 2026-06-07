import { SKILL, skillImg } from './HunterSkillTree';
import type { HunterConfig } from '../hooks/useHunterSimulator';

const byKey = new Map(
  Object.entries(SKILL).map(([numStr, s]) => [s.key, { ...s, num: Number(numStr) }])
);

const m = (key: keyof HunterConfig, desc: string) => {
  const info = byKey.get(key);
  if (!info) throw new Error(`Skill with key "${key}" not found in SKILL`);
  const { num, ...rest } = info;
  return {
    ...rest,
    desc,
    image: skillImg(num),
  };
};

export const SKILL_META = [
  // 사냥
  m('huntStudy',      '아일랜드에서 사냥 시 오르는 경험치 증가'),
  m('beastHeart',     '야생에서 몬스터 사냥 시 심장 추가 드롭 확률 증가'),
  m('predatorSpawn',  '아일랜드에서 초식 동물 사냥 시 육식 동물 등장 확률 증가'),
  m('lootDrop',       '초식 동물 사냥 시 전리품 추가 드롭 확률 증가'),
  // 콤보
  m('comboMax',       '아일랜드에서 초식 동물 사냥 시 달성 가능한 최대 콤보 수 증가'),
  m('comboTime',      '콤보 유지 시간 증가'),
  m('comboLoot',      '콤보 활성화 시 전리품 추가 드롭 확률 보너스 증가'),
  m('speedBuff',      '콤보 시 신속 효과 부여 시간 증가'),
  // 영혼
  m('soulDrop',       '사냥 시 동물에 맞는 영혼 추가 드롭 확률 증가'),
  m('soulPrice',      '영혼의 상점 및 무역 판매가 증가'),
  m('soulCraftTime',  '영혼 가공 시설의 제작 시간 감소'),
  m('soulCraftSlot',  '영혼 가공 시설의 대기 슬롯 수 증가'),
  // 포획
  m('engraveSuccess', '수상한 각인석 조사 성공 확률 증가'),
  m('capturePrice',   '포획물의 상점 판매가 증가'),
  m('trapSuccess',    '덫으로 육식 동물 포획 시 성공 확률 증가'),
  m('paymentTime',    '수렵꾼에게 포획물 납품 후 대금 지급 시간 감소'),
];

export type HunterSkillMeta = typeof SKILL_META[number];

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
  m('huntStudy', '세레니티에서 사냥 시 오르는 경험치가 x% 증가합니다.'),
  m('beastHeart', '야생에서 몬스터 사냥 시 x% 확률로 심장 n개를 추가 드롭합니다.'),
  m('predatorSpawn', '초식 동물 사냥 시 x% 확률로 육식 동물 소환 알을 획득합니다.'),
  m('lootDrop', '초식 동물 사냥 시 x% 확률로 전리품 n개를 추가 드롭합니다.'),
  m('bountyHunter', '세레니티에서 초식 동물 사냥 시 x% 확률로 혼이 깃든 가죽을 드롭합니다.'),
  // 콤보
  m('comboMax', '세레니티에서 초식 동물 사냥 시 최대 x콤보까지 달성할 수 있습니다.'),
  m('comboTime', '콤보 유지 시간이 x초로 증가합니다.'),
  m('comboLoot', '콤보 활성화 시 전리품 추가 드롭 확률이 x% 증가합니다.'),
  m('speedBuff', '초식 동물 사냥 중 콤보 발동 시 신속 과 힘 을 x초간 부여합니다.'),
  // 영혼
  m('soulDrop', '사냥 시 x% 확률로 동물에 맞는 영혼 1개를 추가로 드롭합니다.'),
  m('soulPrice', '영혼의 판매가가 x% 증가합니다.'),
  m('craftsmanDignity', '영혼 명품(가죽 명품)의 판매가가 x% 증가합니다. 상점에서 계산되어 보입니다.'),
  m('soulCraftTime', '영혼 가공 시설의 제작 시간이 x% 감소합니다.'),
  m('soulCraftSlot', '영혼 가공 시설의 대기 슬롯이 x개로 증가합니다.'),
  // 포획
  m('engraveSuccess', '수상한 각인석의 조사 성공 확률이 x%로 증가합니다.'),
  m('capturePrice', '수렵물의 판매가가 n% 증가합니다. 상점에서 계산되어 보입니다. 즉시 판매 시에는 적용되지 않습니다.'),
  m('trapSuccess', '육식 동물을 덫으로 포획 시 성공 확률이 x%로 증가합니다.'),
  m('delicateHandling', '세레니티에서 육식 동물 공격 시 x% 확률로 동물이 죽지 않습니다.'),
  m('paymentTime', '수렵꾼에게 포획물을 납품한 후 대금 지급 시간이 x% 감소합니다.'),
  m('beastStock', '수렵꾼 판매의 대기 슬롯이 최대 x개로 증가합니다.'),
  m('oneTouchSand', '솔을 든 채로 쉬프트 우클릭 시 수상한 모래 조사가 즉시 완료됩니다.'),
  m('giftReady', '하루에 수렵꾼에게 줄 수 있는 호감도 아이템의 개수를 x개로 증가합니다.'),
  // 화석
  m('wraithPrice', '원혼의 판매가가 x% 증가합니다.'),
  m('instaKill', '세레니티에서 공룡 사냥 시 x% 확률로 공룡을 즉시 처형합니다.'),
];

export type HunterSkillMeta = typeof SKILL_META[number];

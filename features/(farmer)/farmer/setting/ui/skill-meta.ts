import { SKILL, skillImg } from './FarmerSkillTree';
import type { FarmerConfig } from '../hooks/useFarmerSimulator';

const byKey = new Map(
  Object.entries(SKILL).map(([numStr, s]) => [s.key, { ...s, num: Number(numStr) }])
);

const m = (key: keyof FarmerConfig, desc: string) => {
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
  // 수확
  m('farmStudy',    '아일랜드에서 채집 시 오르는 경험치 증가'),
  m('harvestBonus', '마을에서 수확 시 아일랜드 농작물 추가 드롭 확률 증가'),
  m('natureGift',   '아일랜드에서 채집 시 씨앗 추가 드롭 확률 증가'),
  m('seedBonus',    '마을에서 수확 시 아일랜드 씨앗 드롭 확률 증가'),
  m('woodcutting',  '원목 및 자루 벌목 시 해당 아이템 추가 드롭 확률 증가'),
  m('fruitParty',   '아일랜드에서 과일 채집 시 추가 드롭 확률 증가'),
  m('sweep',        '일정 시간 동안 과일을 한 번에 채집 (손으로 쉬프트 우클릭)'),
  m('kingCrop',     '마을에서 수확 시 대왕 작물 등장 확률 증가'),
  m('baseDrop',     '채집 시 작물에 맞는 베이스 추가 드롭 확률 증가'),
  m('harvestRange', '범위 경작지에 자란 아일랜드 농작물을 한 번에 수확'),
  m('seedPlant',    '범위 경작지에 아일랜드 씨앗을 한 번에 심기'),
  // 가공/요리
  m('foodPrice',    '요리의 상점 및 무역 판매가 증가'),
  m('bulkCook',     '요리를 한 번에 3세트 이상 판매 시 보너스 수익 증가'),
  m('fireUp',       '농작물 가공과 요리 제작 시설의 제작 시간 감소'),
  m('kitchenSlot',  '요리 제작 시설의 대기 슬롯 개수 증가'),
  m('processSlot',  '농작물 가공 시설의 대기 슬롯 개수 증가'),
  m('freshKeep',    '농작물, 베이스, 요리의 유통기한 증가'),
  // 커피
  m('coffeePrice',  '커피의 상점 판매가 증가'),
  m('coffeeTray',   '손님에게 판매할 수 있는 커피 트레이 슬롯 증가'),
  m('coffeeClick',  '커피 그라인더와 믹서기 미니게임의 클릭 횟수 감소'),
  m('coffeeKeep',   '원두, 커피 가루, 커피의 유통기한 증가'),
  m('milkSlot',     '우유 스티머 모듈의 대기 슬롯 개수 증가'),
  m('barista',      'NPC에게 커피를 판매하고 고급 레시피북을 획득할 수 있음'),
];

export type FarmerSkillMeta = typeof SKILL_META[number];

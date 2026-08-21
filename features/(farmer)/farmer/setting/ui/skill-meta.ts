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
  m('farmStudy', '세레니티에서 채집 시 오르는 경험치가 x% 증가합니다.'),
  m('harvestBonus', '수확 시 x% 확률로 아일랜드 농작물 n개를 추가 드롭합니다.'),
  m('natureGift', '세레니티에서 채집 시 x% 확률로 씨앗 n개를 추가 드롭합니다.'),
  m('seedBonus', '마을에서 수확 시 x% 확률로 세레니티 씨앗 n개를 드롭합니다.'),
  m('woodcutting', '원목 및 자루 벌목 시 x% 확률로 해당 아이템 n개를 추가 드롭합니다.'),
  m('fruitParty', '세레니티에서 과일 채집 시 x% 확률로 과일 n개를 추가 드롭합니다.'),
  m('sweep', 'n초 간 과일을 한 번에 채집합니다. 세이지 괭이를 들고 쉬프트 우클릭합니다.'),
  m('kingCrop', '마을에서 수확 시 대왕 작물이 등장할 확률이 x%로 증가합니다.'),
  m('baseDrop', '채집 시 x% 확률로 작물에 맞는 베이스 n개를 추가로 드롭합니다.'),
  m('harvestRange', '범위 x 경작지에 자란 세레니티 농작물을 한 번에 캡니다.'),
  m('humanTractor', '범위 5×x 흙을 한 번에 경작합니다. 괭이를 들고 쉬프트 우클릭합니다.'),
  m('seedPlant', '범위 x 경작지에 세레니티 씨앗을 한 번에 심습니다.'),
  // 가공/요리
  m('foodPrice', '요리의 판매가가 x% 증가합니다. 상점과 무역에서 계산되어 보입니다.'),
  m('bulkCook', '요리를 한 번에 3세트 이상 판매 시 x%의 보너스가 들어옵니다.'),
  m('fireUp', '농작물 가공과 요리 제작 시설의 제작 시간이 x% 감소합니다.'),
  m('kitchenSlot', '요리 제작 시설의 대기 슬롯이 x개로 증가합니다.'),
  m('processSlot', '농작물 가공 시설의 대기 슬롯이 x개로 증가합니다.'),
  m('freshKeep', '농작물, 베이스 그리고 요리의 유통기한이 x일로 증가합니다.'),
  // 커피
  m('coffeePrice', '커피의 판매가가 x% 증가합니다. 상점에서 계산되어 보입니다.'),
  m('coffeeTray', '손님에게 판매할 수 있는 커피 트레이의 슬롯이 x개로 증가합니다.'),
  m('coffeeClick', '커피 그라인더와 믹서기 미니 게임의 클릭 횟수가 x% 감소합니다.'),
  m('coffeeKeep', '원두, 커피 가루 그리고 커피의 유통기한이 x일로 증가합니다.'),
  m('fastWarm', '우유 스티머 모듈의 제작 시간이 x% 감소합니다.'),
  m('milkSlot', '우유 스티머 모듈의 대기 슬롯이 x개로 증가합니다.'),
  m('barista', '빈센트->웬디->아이비에게 커피를 판매할 수 있으며, 에픽->전설->신화 레시피북을 획득할 수 있습니다.'),
  // 세레니티
  m('floristIntro', '세레니티에서 채집 시 x% 확률로 향기로운 이슬을 드롭합니다.'),
  m('fragranceHandler', '꽃 채집 시 향기로운 이슬 주입 횟수가 x회로 감소합니다.'),
  m('beautyPeak', '향장품의 판매가가 x% 증가합니다. 상점에서 계산되어 보입니다.'),
  m('sparkleKeep', '금 가루 그리고 식용 금 가루의 유통기한이 x일로 증가합니다.'),
];

export type FarmerSkillMeta = typeof SKILL_META[number];

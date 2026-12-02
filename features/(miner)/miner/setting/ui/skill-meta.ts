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
  m('miningStudy', '세레니티에서 채광 시 오르는 경험치가 x% 증가합니다.'),
  m('kobiTime', '세레니티에서 채광 시 코비가 등장할 확률이 x% 증가합니다.'),
  m('ingotPrice', '주괴의 판매가가 x% 증가합니다. 상점과 무역에서 계산되어 보입니다.'),
  m('sparkle', '세레니티에서 채광 시 x% 확률로 광석에 맞는 정동석을 n개 드롭합니다.'),
  m('sweepMine', 'x초 간 광석을 한 번에 캡니다. 곡괭이를 들고 쉬프트 우클릭합니다.'),
  m('luckyHit', '세레니티에서 채광 시 x% 확률로 광석 n개를 추가 드롭합니다.'),
  m('dazzle', '정동석의 판매가가 x% 증가합니다. 상점과 무역에서 계산되어 보입니다.'),
  m('fiery', '채광 시 x% 확률로 광석에 맞는 주괴 1개를 추가로 드롭합니다.'),
  m('preciousPrice', '귀중품의 판매가가 x% 증가합니다. 상점에서 계산되어 보입니다.'),
  // 야생
  m('dancingOre', '야생에서 채광 시 광석 골렘이 등장할 확률이 x%로 증가합니다.'),
  m('pickaxeWide', 'x초 간 3x3 범위를 부실 수 있습니다. 곡괭이를 들고 쉬프트 우클릭합니다.'),
  m('drillWild', '야생에서 특수 광석 채광 시 x% 확률로 광물 1개를 추가 드롭합니다.'),
  m('golemVisit', '광석 골렘 쿨타임 시간이 x% 감소합니다. 멤버십 효과도 같이 적용됩니다.'),
  m('gemGod', '모든 요소를 100%로 세공 시 x% 확률로 탁월한 보석이 등장합니다.'),
  // 슬롯/가공
  m('furnaceSpeed', '채광물 가공과 강화 제작 시설의 제작 시간이 x% 감소합니다. 제작 시작 시 자동 적용됩니다.'),
  m('furnaceSlot', '채광물 가공 시설의 대기 슬롯이 x개로 증가합니다.'),
  m('craftSlot', '강화 제작 시설의 대기 슬롯이 x개로 증가합니다.'),
  m('candyDrop', '세레니티에서 채광 시, 광물 캔디 드롭 확률이 x%로 증가합니다.'),
  m('laborOffice', '광물 캔디로 광석 골렘을 길들일 확률이 x%로 증가합니다.'),
  m('fluorescentPainting', '형광 제련품의 판매가가 x% 증가합니다. 판매가는 상점에서 계산되어 보입니다.'),
  // 항해
  m('lightShip', '항해 포인트가 x% 높게 책정됩니다. 항해도에서 계산되어 보입니다.'),
  m('fastReturn', '항해선이 돌아오는 시간이 x% 감소합니다. 항해도에서 반영되어 보입니다.'),
];

export type MinerSkillMeta = typeof SKILL_META[number];

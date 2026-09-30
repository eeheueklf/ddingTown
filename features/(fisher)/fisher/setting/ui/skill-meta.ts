import { SKILL, skillImg } from './FisherSkillTree';
import type { FisherConfig } from '../hooks/useFisherSimulator';

const byKey = new Map(
  Object.entries(SKILL).map(([numStr, s]) => [s.key, { ...s, num: Number(numStr) }])
);

const m = (key: keyof FisherConfig, desc: string) => {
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
  // 아일랜드
  m('oceanStudy', '세레니티에서 낚시 및 수중 어획 시 오르는 경험치가 x% 증가합니다.'),
  // 낚시 공통
  m('oceanOrder', '오션오더 일일 횟수가 x회로 증가합니다.'),
  m('bait', '찌를 던진 후 물고기의 입질 대기 시간 및 낚싯대 접근 시간이 x% 감소합니다.'),
  m('tropicalFish', '해양 탐사 구역 낚시 시 열대어 낚시 확률이 x% 증가합니다.'),
  // 아일랜드 낚시
  m('doubleCatch', '낚시 성공 시 x% 확률로 물고기 두 마리가 동시에 잡힙니다.'),
  m('nightLegend', '오후 8시 ~ 오전 6시 사이 전설 등급 물고기 낚시 확률이 x% 증가합니다.'),
  m('fishPrice', '물고기 상점 판매 시 기본 판매가가 x% 증가합니다.'),
  m('keyFragment', '낚시 성공 시 열쇠 조각 낚시 확률이 x% 증가합니다.'),
  m('stormFisher', '날씨가 비/뇌우일 때 신화 등급 물고기 낚시 확률이 x% 증가합니다.'),
  m('treasureHunter', '낚시 성공 시 녹슨 상자 낚을 확률이 x% 증가합니다.'),
  m('shipRepair', '낚시 어선 일일 수리 제한 횟수가 x회로 증가합니다.'),
  // 연금/공예
  m('deepSea', '어패류 채집 시 x% 확률로 어패류를 추가로 드롭합니다.'),
  m('starStar', '어패류 채집 시 3성 어패류 등장 확률이 x% 증가합니다.'),
  m('clamRefill', '수중 탐사 구역 채집 시 조개 등장 확률이 x% 증가합니다.'),
  m('craftPrice', '해양 제작 시설 공예품 제작 시 상점 판매가가 x% 증가합니다.'),
  m('craftSlot', '해양 제작 시설 공예 작업대 대기 슬롯이 x개로 증가합니다.'),
  m('alchemyPrice', '해양 제작 시설 연금품 제작 시 상점 판매가가 x% 증가합니다.'),
  m('timeReduction', '해양 제작 시설 제작 시간이 x% 단축됩니다.'),
  m('alchemySlot', '해양 제작 시설 연금 증류기 대기 슬롯이 x개로 증가합니다.'),
  m('precisionAlchemySlot', '해양 제작 시설 정밀 연금 증류기 대기 슬롯이 x개로 증가합니다.'),
  // 탐사
  m('shipGrade', '고급 등급의 해양 탐사선이 x% 확률로 항구에 도착하기 시작합니다.'),
  m('shipCount', '해양 탐사선의 수가 x개로 증가합니다. 해금 이후부터 고대 주화가 등장합니다.'),
  // 세레니티
  m('raiseMe', '수중 어획 시 x% 확률로 반려 물고기가 등장합니다.'),
  m('waterQuality', '반려 물고기의 스탯 하락 주기가 x분으로 증가합니다.'),
  m('noblyRaised', '반려어 방생 대금이 x% 증가합니다. (방생 진행 시 계산되어 보입니다.)'),
  m('denseZone', '반려 물고기를 최대 x마리까지 수족관에서 기를 수 있습니다.'),
];

export type FisherSkillMeta = typeof SKILL_META[number];

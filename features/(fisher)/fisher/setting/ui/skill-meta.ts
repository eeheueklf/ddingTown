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
  m('oceanStudy',            '낚시 및 수중 컨텐츠 획득 경험치 증가'),
  // 낚시 공통
  m('oceanOrder',            '오션오더 게시판 일일 퀘스트 수령 제한 횟수 증가'),
  m('bait',                  '찌를 던진 후 물고기의 입질 대기 시간 감소'),
  m('tropicalFish',          '해양 탐사 구역 낚시 시 열대어 낚시 확률 증가'),
  // 아일랜드 낚시
  m('doubleCatch',           '물고기 낚시 시 두 마리가 동시에 잡힐 확률 증가'),
  m('nightLegend',           '오후 8시 ~ 오전 6시 사이 전설 물고기 낚시 확률 증가'),
  m('fishPrice',             '물고기 상점 판매 시 기본 판매가 증가'),
  m('keyFragment',           '낚시 성공 시 황동 / 강철 열쇠 조각 낚시 확률 증가'),
  m('stormFisher',           '날씨가 비 / 뇌우 일 때 신화 등급 물고기 낚시 확률 증가'),
  m('treasureHunter',        '낚시 성공 시 녹슨 상자 낚시 확률 증가'),
  m('shipRepair',            '낚시 어선 일일 수리 제한 횟수 증가'),
  // 연금/공예
  m('deepSea',               '어패류 채집 시 어패류 추가 드롭 확률 증가'),
  m('starStar',              '어패류 채집 시 3성 어패류 등장 확률 증가'),
  m('clamRefill',            '수중 탐사 구역 채집 시 조개 등장 확률 증가'),
  m('craftPrice',            '해양 제작 시설 공예품 제작 시 상점 판매가 증가'),
  m('craftSlot',             '해양 제작 시설 공예 작업대 대기 슬롯 개수 증가'),
  m('alchemyPrice',          '해양 제작 시설 연금품 제작 시 상점 판매가 증가'),
  m('timeReduction',         '해양 제작 시설 제작 시간 단축'),
  m('alchemySlot',           '해양 제작 시설 연금 증류기 대기 슬롯 개수 증가'),
  m('precisionAlchemySlot',  '해양 제작 시설 정밀 연금 증류기 대기 슬롯 개수 증가'),
  // 탐사
  m('shipGrade',             '탐사선 출항 관리 시 높은 등급의 탐사선 등장 확률 증가'),
  m('shipCount',             '해양 영지에서 보유 가능한 탐사선 최대 개수 증가'),
];

export type FisherSkillMeta = typeof SKILL_META[number];

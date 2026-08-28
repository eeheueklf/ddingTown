export const HUNTER_SKILL_DATA = {
  // [아일랜드] 사냥학개론 (경험치 증가 %)
  HUNT_STUDY: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 1 },
    { lv: 2, point: 2, gold: 10000, stone: 4, effect: 2 },
    { lv: 3, point: 5, gold: 25000, stone: 10, effect: 3 },
    { lv: 4, point: 10, gold: 100000, stone: 20, effect: 5 },
    { lv: 5, point: 25, gold: 400000, stone: 50, effect: 7 },
    { lv: 6, point: 30, gold: 2000000, stone: 60, effect: 9 },
    { lv: 7, point: 50, gold: 5000000, stone: 100, effect: 15 },
  ],

  // [아일랜드] 끝까지 간다! (초식 동물 최대 콤보 수)
  COMBO_MAX: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 5 },
    { lv: 2, point: 15, gold: 150000, stone: 30, effect: 7 },
    { lv: 3, point: 50, gold: 1000000, stone: 100, effect: 10 },
    { lv: 4, point: 70, gold: 10000000, stone: 140, effect: 15 },
    { lv: 5, point: 100, gold: 15000000, stone: 200, effect: 20 },
  ],

  // [아일랜드] 값어치 증명 (영혼 판매가 증가 %)
  SOUL_PRICE: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 5 },
    { lv: 2, point: 3, gold: 15000, stone: 6, effect: 7 },
    { lv: 3, point: 5, gold: 200000, stone: 10, effect: 10 },
    { lv: 4, point: 30, gold: 1000000, stone: 60, effect: 20 },
    { lv: 5, point: 60, gold: 5000000, stone: 120, effect: 30 },
    { lv: 6, point: 80, gold: 7000000, stone: 160, effect: 50 },
  ],

  // [야생] 야수의 심장 (몬스터 사냥 시 심장 추가 드롭 확률 %)
  BEAST_HEART: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 1, amt: 1 },
    { lv: 2, point: 3, gold: 10000, stone: 6, effect: 2, amt: 1 },
    { lv: 3, point: 7, gold: 25000, stone: 14, effect: 3, amt: 1 },
    { lv: 4, point: 15, gold: 75000, stone: 30, effect: 4, amt: 1 },
    { lv: 5, point: 40, gold: 500000, stone: 80, effect: 5, amt: 1 },
    { lv: 6, point: 100, gold: 5000000, stone: 200, effect: 7, amt: 2 },
    { lv: 7, point: 150, gold: 7000000, stone: 300, effect: 10, amt: 2 },
  ],

  // [아일랜드] 흐름 유지 (콤보 유지 시간 초)
  COMBO_TIME: [
    { lv: 1, point: 1, gold: 10000, stone: 2, effect: 3.5 },
    { lv: 2, point: 3, gold: 30000, stone: 6, effect: 4 },
    { lv: 3, point: 7, gold: 50000, stone: 14, effect: 4.5 },
    { lv: 4, point: 15, gold: 300000, stone: 30, effect: 5 },
    { lv: 5, point: 30, gold: 1000000, stone: 60, effect: 5.5 },
    { lv: 6, point: 50, gold: 2000000, stone: 100, effect: 6 },
    { lv: 7, point: 60, gold: 3000000, stone: 120, effect: 15 },
    { lv: 8, point: 70, gold: 5000000, stone: 140, effect: 30 },
    { lv: 9, point: 80, gold: 10000000, stone: 160, effect: 60 },
    { lv: 10, point: 100, gold: 15000000, stone: 200, effect: 120 },
  ],

  // [아일랜드] 누구보다 빠르게 (콤보 시 신속 부여 시간 초)
  SPEED_BUFF: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 1 },
    { lv: 2, point: 3, gold: 10000, stone: 6, effect: 1.5 },
    { lv: 3, point: 7, gold: 25000, stone: 14, effect: 2 },
    { lv: 4, point: 50, gold: 250000, stone: 100, effect: 2.5 },
    { lv: 5, point: 100, gold: 500000, stone: 200, effect: 3 },
    { lv: 6, point: 150, gold: 7000000, stone: 300, effect: 4 },
    { lv: 7, point: 200, gold: 12500000, stone: 400, effect: 5 },
  ],

  // [아일랜드] 추가 손질 (초식 동물 전리품 추가 드롭 확률 %)
  LOOT_DROP: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 1, amt: 1 },
    { lv: 2, point: 3, gold: 10000, stone: 6, effect: 2, amt: 1 },
    { lv: 3, point: 7, gold: 25000, stone: 14, effect: 3, amt: 1 },
    { lv: 4, point: 15, gold: 75000, stone: 30, effect: 4, amt: 1 },
    { lv: 5, point: 40, gold: 500000, stone: 80, effect: 5, amt: 1 },
    { lv: 6, point: 100, gold: 5000000, stone: 200, effect: 7, amt: 2 },
    { lv: 7, point: 150, gold: 7000000, stone: 300, effect: 10, amt: 2 },
  ],

  // [아일랜드] 고속 영혼 가공기 (영혼 가공 시설 제작 시간 감소 %)
  SOUL_CRAFT_TIME: [
    { lv: 1, point: 10, gold: 5000, stone: 20, effect: 10 },
    { lv: 2, point: 30, gold: 1000000, stone: 60, effect: 30 },
    { lv: 3, point: 50, gold: 3000000, stone: 100, effect: 40 },
    { lv: 4, point: 70, gold: 5000000, stone: 140, effect: 60 },
    { lv: 5, point: 100, gold: 7000000, stone: 200, effect: 80 },
  ],

  // [아일랜드] 남들과는 다르게 (콤보 활성화 시 전리품 추가 드롭 확률 %)
  COMBO_LOOT: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 3 },
    { lv: 2, point: 3, gold: 10000, stone: 6, effect: 5 },
    { lv: 3, point: 7, gold: 25000, stone: 14, effect: 7 },
    { lv: 4, point: 50, gold: 250000, stone: 100, effect: 10 },
    { lv: 5, point: 100, gold: 500000, stone: 200, effect: 15 },
    { lv: 6, point: 150, gold: 7000000, stone: 300, effect: 20 },
    { lv: 7, point: 200, gold: 12500000, stone: 400, effect: 30 },
  ],

  // [아일랜드] 변종 개체 (사냥 시 영혼 추가 드롭 확률 %)
  SOUL_DROP: [
    { lv: 1, point: 1, gold: 10000, stone: 2, effect: 1 },
    { lv: 2, point: 3, gold: 30000, stone: 6, effect: 2 },
    { lv: 3, point: 7, gold: 50000, stone: 14, effect: 3 },
    { lv: 4, point: 10, gold: 300000, stone: 20, effect: 4 },
    { lv: 5, point: 20, gold: 700000, stone: 40, effect: 5 },
    { lv: 6, point: 35, gold: 1000000, stone: 70, effect: 6 },
    { lv: 7, point: 70, gold: 2000000, stone: 140, effect: 7 },
    { lv: 8, point: 100, gold: 3000000, stone: 200, effect: 8 },
    { lv: 9, point: 120, gold: 5000000, stone: 240, effect: 9 },
    { lv: 10, point: 150, gold: 7000000, stone: 300, effect: 15 },
  ],

  // [아일랜드] 가공실 증설 (영혼 가공 시설 대기 슬롯)
  SOUL_CRAFT_SLOT: [
    { lv: 1, point: 10, gold: 10000, stone: 20, effect: 5 },
    { lv: 2, point: 30, gold: 500000, stone: 60, effect: 6 },
    { lv: 3, point: 50, gold: 1000000, stone: 100, effect: 7 },
    { lv: 4, point: 70, gold: 3000000, stone: 140, effect: 8 },
    { lv: 5, point: 100, gold: 5000000, stone: 200, effect: 9 },
  ],

  // [아일랜드] 피 냄새가 나 (초식 동물 사냥 시 육식 동물 등장 확률 %)
  PREDATOR_SPAWN: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 3 },
    { lv: 2, point: 30, gold: 1000000, stone: 60, effect: 7 },
    { lv: 3, point: 50, gold: 5000000, stone: 100, effect: 10 },
  ],

  // [아일랜드] 검증된 방식 (수상한 각인석 조사 성공 확률 %)
  ENGRAVE_SUCCESS: [
    { lv: 1, point: 30, gold: 1000000, stone: 60, effect: 35 },
    { lv: 2, point: 50, gold: 5000000, stone: 100, effect: 40 },
    { lv: 3, point: 100, gold: 10000000, stone: 200, effect: 45 },
    { lv: 4, point: 250, gold: 15000000, stone: 500, effect: 50 },
  ],

  // [아일랜드] 상태 좋네! (포획물 판매가 증가 %)
  CAPTURE_PRICE: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 5 },
    { lv: 2, point: 3, gold: 15000, stone: 6, effect: 7 },
    { lv: 3, point: 5, gold: 200000, stone: 10, effect: 10 },
    { lv: 4, point: 50, gold: 3000000, stone: 100, effect: 20 },
    { lv: 5, point: 80, gold: 7000000, stone: 160, effect: 30 },
    { lv: 6, point: 100, gold: 10000000, stone: 200, effect: 50 },
  ],

  // [아일랜드] 넌 내 거야! (육식 동물 덫 포획 성공 확률 %)
  TRAP_SUCCESS: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 12 },
    { lv: 2, point: 35, gold: 300000, stone: 10, effect: 15 },
    { lv: 3, point: 10, gold: 1000000, stone: 20, effect: 17 },
    { lv: 4, point: 50, gold: 3000000, stone: 100, effect: 20 },
    { lv: 5, point: 100, gold: 5000000, stone: 200, effect: 25 },
    { lv: 6, point: 150, gold: 7000000, stone: 300, effect: 30 },
  ],

  // [아일랜드] 언제까지 기다려? (포획물 납품 대금 지급 시간 감소 %)
  PAYMENT_TIME: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 10 },
    { lv: 2, point: 5, gold: 300000, stone: 10, effect: 20 },
    { lv: 3, point: 30, gold: 3000000, stone: 60, effect: 30 },
    { lv: 4, point: 70, gold: 5000000, stone: 140, effect: 50 },
    { lv: 5, point: 90, gold: 7000000, stone: 180, effect: 70 },
  ],

  // [아일랜드] 원혼 사냥꾼 (원혼 판매가 증가 %)
  WRAITH_PRICE: [
    { lv: 1, point: 1, gold: 10000, stone: 2, effect: 1 },
    { lv: 2, point: 2, gold: 25000, stone: 4, effect: 2 },
    { lv: 3, point: 5, gold: 50000, stone: 10, effect: 3 },
    { lv: 4, point: 7, gold: 250000, stone: 14, effect: 4 },
    { lv: 5, point: 10, gold: 500000, stone: 20, effect: 5 },
    { lv: 6, point: 15, gold: 700000, stone: 30, effect: 6 },
    { lv: 7, point: 25, gold: 1000000, stone: 50, effect: 10 },
    { lv: 8, point: 30, gold: 2000000, stone: 60, effect: 15 },
    { lv: 9, point: 40, gold: 5000000, stone: 80, effect: 30 },
    { lv: 10, point: 50, gold: 7000000, stone: 100, effect: 50 },
  ],

  // [세레니티] 섬세한 손질 (육실 동물 공격 시 동물이 죽지 않는 확률 %)
  DELICATE_HANDLING: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 20 },
    { lv: 2, point: 5, gold: 300000, stone: 10, effect: 40 },
    { lv: 3, point: 30, gold: 3000000, stone: 60, effect: 60 },
    { lv: 4, point: 70, gold: 5000000, stone: 140, effect: 80 },
    { lv: 5, point: 90, gold: 7000000, stone: 180, effect: 100 },
  ],

  // [세레니티] 맹수 대량 입고 (수렵꾼 판매 대기 슬롯 개)
  BEAST_STOCK: [
    { lv: 1, point: 10, gold: 10000, stone: 20, effect: 2 },
    { lv: 2, point: 30, gold: 3000000, stone: 60, effect: 3 },
    { lv: 3, point: 50, gold: 5000000, stone: 100, effect: 4 },
    { lv: 4, point: 70, gold: 7000000, stone: 140, effect: 5 },
  ],

  // [아일랜드] 일격필살 (세레니티 공룡 즉시 처형 확률 %)
  INSTA_KILL: [
    { lv: 1, point: 10, gold: 1000000, stone: 20, effect: 1 },
    { lv: 2, point: 15, gold: 2000000, stone: 30, effect: 3 },
    { lv: 3, point: 30, gold: 4000000, stone: 60, effect: 5 },
  ],
};

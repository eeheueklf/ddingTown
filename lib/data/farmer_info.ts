export const FARMER_SKILL_DATA = {
  // [아일랜드] 재배학개론 (경험치 증가 %)
  FARM_STUDY: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 1 },
    { lv: 2, point: 2, gold: 10000, stone: 4, effect: 2 },
    { lv: 3, point: 5, gold: 25000, stone: 10, effect: 3 },
    { lv: 4, point: 10, gold: 100000, stone: 20, effect: 5 },
    { lv: 5, point: 25, gold: 400000, stone: 50, effect: 7 },
    { lv: 6, point: 30, gold: 2000000, stone: 60, effect: 9 },
    { lv: 7, point: 50, gold: 5000000, stone: 100, effect: 15 },
  ],

  // [야생] 난 아직 베고파 (원목/자루 추가 드롭 확률 %)
  WOODCUTTING: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 10, amt: 1 },
    { lv: 2, point: 2, gold: 30000, stone: 4, effect: 30, amt: 1 },
    { lv: 3, point: 5, gold: 300000, stone: 10, effect: 50, amt: 2 },
    { lv: 4, point: 10, gold: 500000, stone: 20, effect: 70, amt: 2 },
  ],

  // [아일랜드] 후르츠 파티 (과일 추가 드롭 확률 %)
  FRUIT_PARTY: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 1, amt: 1 },
    { lv: 2, point: 5, gold: 300000, stone: 10, effect: 3, amt: 1 },
    { lv: 3, point: 10, gold: 500000, stone: 20, effect: 5, amt: 1 },
    { lv: 4, point: 20, gold: 1000000, stone: 40, effect: 10, amt: 2 },
    { lv: 5, point: 30, gold: 3000000, stone: 60, effect: 30, amt: 2 },
  ],

  // [아일랜드] 불 더 올려! (제작 시간 감소 %)
  FIRE_UP: [
    { lv: 1, point: 10, gold: 10000, stone: 20, effect: 10 },
    { lv: 2, point: 30, gold: 1000000, stone: 60, effect: 30 },
    { lv: 3, point: 50, gold: 3000000, stone: 100, effect: 40 },
    { lv: 4, point: 70, gold: 5000000, stone: 140, effect: 60 },
    { lv: 5, point: 100, gold: 7000000, stone: 200, effect: 80 },
  ],

  // [아일랜드] 자연이 주는 선물 (씨앗 추가 드롭 확률 %)
  NATURE_GIFT: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 1, amt: 1 },
    { lv: 2, point: 2, gold: 10000, stone: 4, effect: 2, amt: 1 },
    { lv: 3, point: 5, gold: 30000, stone: 10, effect: 3, amt: 1 },
    { lv: 4, point: 8, gold: 50000, stone: 16, effect: 4, amt: 1 },
    { lv: 5, point: 15, gold: 100000, stone: 30, effect: 5, amt: 2 },
    { lv: 6, point: 25, gold: 250000, stone: 50, effect: 6, amt: 2 },
    { lv: 7, point: 40, gold: 700000, stone: 80, effect: 7, amt: 3 },
    { lv: 8, point: 50, gold: 1500000, stone: 100, effect: 8, amt: 4 },
    { lv: 9, point: 60, gold: 3000000, stone: 120, effect: 9, amt: 5 },
    { lv: 10, point: 100, gold: 7000000, stone: 200, effect: 10, amt: 8 },
  ],

  // [마을] 오늘도 풍년이다! (농작물 추가 드롭 확률 %)
  HARVEST_BONUS: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 1, amt: 1 },
    { lv: 2, point: 3, gold: 10000, stone: 6, effect: 2, amt: 1 },
    { lv: 3, point: 7, gold: 25000, stone: 14, effect: 3, amt: 1 },
    { lv: 4, point: 15, gold: 75000, stone: 30, effect: 4, amt: 1 },
    { lv: 5, point: 40, gold: 500000, stone: 80, effect: 5, amt: 2 },
    { lv: 6, point: 100, gold: 5000000, stone: 200, effect: 7, amt: 2 },
    { lv: 7, point: 150, gold: 7000000, stone: 300, effect: 10, amt: 3 },
  ],

  // [아일랜드] 쓸어담는 맛 (과일 일괄 채집 지속 시간 초)
  SWEEP: [
    { lv: 1, point: 1, gold: 10000, stone: 2, effect: 10 },
    { lv: 2, point: 3, gold: 100000, stone: 6, effect: 30 },
    { lv: 3, point: 7, gold: 500000, stone: 14, effect: 50 },
    { lv: 4, point: 15, gold: 2000000, stone: 30, effect: 60 },
    { lv: 5, point: 30, gold: 5000000, stone: 60, effect: 90 },
  ],

  // [아일랜드] 한 솥 가득 (요리 3세트 이상 판매 보너스 %)
  BULK_COOK: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 1 },
    { lv: 2, point: 15, gold: 150000, stone: 30, effect: 2 },
    { lv: 3, point: 50, gold: 1000000, stone: 100, effect: 3 },
    { lv: 4, point: 70, gold: 10000000, stone: 140, effect: 4 },
    { lv: 5, point: 100, gold: 15000000, stone: 200, effect: 7 },
  ],

  // [아일랜드] 돈 좀 벌어볼까? (요리 판매가 증가 %)
  FOOD_PRICE: [
    { lv: 1, point: 1, gold: 10000, stone: 2, effect: 1 },
    { lv: 2, point: 3, gold: 30000, stone: 6, effect: 2 },
    { lv: 3, point: 7, gold: 50000, stone: 14, effect: 3 },
    { lv: 4, point: 15, gold: 300000, stone: 30, effect: 4 },
    { lv: 5, point: 30, gold: 1000000, stone: 60, effect: 5 },
    { lv: 6, point: 50, gold: 2000000, stone: 100, effect: 6 },
    { lv: 7, point: 60, gold: 3000000, stone: 120, effect: 10 },
    { lv: 8, point: 70, gold: 5000000, stone: 140, effect: 15 },
    { lv: 9, point: 80, gold: 10000000, stone: 160, effect: 30 },
    { lv: 10, point: 100, gold: 15000000, stone: 200, effect: 50 },
  ],

  // [마을] 왕 크니까 왕 좋아 (대왕 작물 등장 확률 %)
  KING_CROP: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 0.5 },
    { lv: 2, point: 5, gold: 50000, stone: 10, effect: 1 },
    { lv: 3, point: 20, gold: 700000, stone: 40, effect: 3 },
    { lv: 4, point: 50, gold: 5000000, stone: 100, effect: 5 },
  ],

  // [마을] 씨앗은 덤이야 (씨앗 드롭 확률 %)
  SEED_BONUS: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 1 },
    { lv: 2, point: 2, gold: 15000, stone: 4, effect: 2 },
    { lv: 3, point: 5, gold: 30000, stone: 10, effect: 3 },
    { lv: 4, point: 8, gold: 50000, stone: 16, effect: 4 },
    { lv: 5, point: 15, gold: 100000, stone: 30, effect: 5 },
    { lv: 6, point: 25, gold: 250000, stone: 50, effect: 6 },
    { lv: 7, point: 40, gold: 1000000, stone: 80, effect: 7 },
    { lv: 8, point: 80, gold: 3000000, stone: 160, effect: 9 },
    { lv: 9, point: 100, gold: 5000000, stone: 200, effect: 12 },
    { lv: 10, point: 150, gold: 7000000, stone: 300, effect: 15 },
  ],

  // [아일랜드] 5성급 주방 (요리 제작 시설 대기 슬롯)
  KITCHEN_SLOT: [
    { lv: 1, point: 10, gold: 10000, stone: 20, effect: 5 },
    { lv: 2, point: 30, gold: 500000, stone: 60, effect: 6 },
    { lv: 3, point: 50, gold: 1000000, stone: 100, effect: 7 },
    { lv: 4, point: 70, gold: 3000000, stone: 140, effect: 8 },
    { lv: 5, point: 100, gold: 5000000, stone: 200, effect: 9 },
  ],

  // [아일랜드] 불붙은 괭이 (베이스 추가 드롭 확률 %)
  BASE_DROP: [
    { lv: 1, point: 1, gold: 10000, stone: 2, effect: 1, amt: 1 },
    { lv: 2, point: 3, gold: 30000, stone: 6, effect: 2, amt: 1 },
    { lv: 3, point: 7, gold: 50000, stone: 14, effect: 3, amt: 2 },
    { lv: 4, point: 10, gold: 300000, stone: 20, effect: 4, amt: 2 },
    { lv: 5, point: 20, gold: 700000, stone: 40, effect: 5, amt: 2 },
    { lv: 6, point: 35, gold: 1000000, stone: 70, effect: 6, amt: 3 },
    { lv: 7, point: 70, gold: 2000000, stone: 140, effect: 7, amt: 3 },
    { lv: 8, point: 100, gold: 3000000, stone: 200, effect: 8, amt: 5 },
    { lv: 9, point: 120, gold: 5000000, stone: 240, effect: 9, amt: 5 },
    { lv: 10, point: 150, gold: 7000000, stone: 300, effect: 15, amt: 7 },
  ],

  // [마을] 수확은 한방에! (범위 수확 칸 수)
  HARVEST_RANGE: [
    { lv: 1, point: 50, gold: 5000000, stone: 100, effect: 15 },
    { lv: 2, point: 100, gold: 10000000, stone: 200, effect: 75 },
  ],

  // [아일랜드] 가공의 신 (농작물 가공 시설 대기 슬롯)
  PROCESS_SLOT: [
    { lv: 1, point: 10, gold: 10000, stone: 20, effect: 5 },
    { lv: 2, point: 30, gold: 500000, stone: 60, effect: 6 },
    { lv: 3, point: 50, gold: 1000000, stone: 100, effect: 7 },
    { lv: 4, point: 70, gold: 3000000, stone: 140, effect: 8 },
    { lv: 5, point: 100, gold: 5000000, stone: 200, effect: 9 },
  ],

  // [마을] 씨앗 장전 완료! (범위 씨앗 심기 칸 수)
  SEED_PLANT: [
    { lv: 1, point: 50, gold: 5000000, stone: 100, effect: 15 },
    { lv: 2, point: 100, gold: 10000000, stone: 200, effect: 75 },
  ],

  // [아일랜드] 신선함 유지 기술 (농작물/베이스/요리 유통기한 일)
  FRESH_KEEP: [
    { lv: 1, point: 50, gold: 5000000, stone: 100, effect: 3 },
    { lv: 2, point: 70, gold: 10000000, stone: 140, effect: 4 },
    { lv: 3, point: 100, gold: 30000000, stone: 200, effect: 5 },
  ],

  // [아일랜드] 몽글몽글 (우유 스티머 모듈 대기 슬롯)
  MILK_SLOT: [
    { lv: 1, point: 10, gold: 8000, stone: 20, effect: 4 },
    { lv: 2, point: 25, gold: 800000, stone: 50, effect: 5 },
    { lv: 3, point: 40, gold: 1600000, stone: 80, effect: 6 },
    { lv: 4, point: 55, gold: 2400000, stone: 110, effect: 7 },
  ],

  // [아일랜드] 커피값이 밥값 (커피 판매가 증가 %)
  COFFEE_PRICE: [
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

  // [아일랜드] 오늘 좀 한가하네? (커피 트레이 슬롯)
  COFFEE_TRAY: [
    { lv: 1, point: 7, gold: 10000, stone: 14, effect: 2 },
    { lv: 2, point: 15, gold: 300000, stone: 30, effect: 3 },
    { lv: 3, point: 20, gold: 1000000, stone: 40, effect: 4 },
    { lv: 4, point: 30, gold: 2000000, stone: 60, effect: 5 },
    { lv: 5, point: 40, gold: 4000000, stone: 80, effect: 6 },
  ],

  // [아일랜드] 프로 바리스타 (커피 판매 NPC 해금)
  BARISTA: [
    { lv: 1, point: 56, gold: 3000000, stone: 112, effect: 1 },
    { lv: 2, point: 96, gold: 5000000, stone: 192, effect: 2 },
    { lv: 3, point: 136, gold: 10000000, stone: 272, effect: 3 },
  ],

  // [아일랜드] 풍미 유지 기술 (원두/커피가루/커피 유통기한 일)
  COFFEE_KEEP: [
    { lv: 1, point: 25, gold: 2500000, stone: 50, effect: 5 },
    { lv: 2, point: 55, gold: 5000000, stone: 110, effect: 7 },
    { lv: 3, point: 120, gold: 8000000, stone: 240, effect: 10 },
  ],

  // [아일랜드] 식은 커피 먹기지 (그라인더/믹서기 클릭 횟수 감소 %)
  COFFEE_CLICK: [
    { lv: 1, point: 10, gold: 1000000, stone: 20, effect: 30 },
    { lv: 2, point: 15, gold: 2000000, stone: 30, effect: 40 },
    { lv: 3, point: 30, gold: 4000000, stone: 60, effect: 60 },
    { lv: 4, point: 50, gold: 7000000, stone: 100, effect: 80 },
  ],

  // [마을] 인간 트랙터 (경작 범위 y칸)
  HUMAN_TRACTOR: [
    { lv: 1, point: 10, gold: 1000000, stone: 20, effect: 3 },
    { lv: 2, point: 30, gold: 3000000, stone: 60, effect: 5 },
    { lv: 3, point: 50, gold: 5000000, stone: 100, effect: 10 },
    { lv: 4, point: 70, gold: 6000000, stone: 140, effect: 20 },
  ],

  // [세레니티] 플로리스트 입문 (향기로운 이슬 드롭 확률 %)
  FLORIST_INTRO: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 1 },
    { lv: 2, point: 20, gold: 1000000, stone: 40, effect: 2 },
    { lv: 3, point: 30, gold: 2500000, stone: 60, effect: 3 },
    { lv: 4, point: 50, gold: 5000000, stone: 100, effect: 4 },
  ],

  // [세레니티] 향기를 다루는 사람 (향기로운 이슬 주입 횟수)
  FRAGRANCE_HANDLER: [
    { lv: 1, point: 1, gold: 5000, stone: 2, effect: 9 },
    { lv: 2, point: 10, gold: 1000000, stone: 40, effect: 8 },
    { lv: 3, point: 30, gold: 3000000, stone: 60, effect: 7 },
    { lv: 4, point: 50, gold: 5000000, stone: 100, effect: 6 },
    { lv: 5, point: 70, gold: 7000000, stone: 140, effect: 5 },
  ],

  // [세레니티] 아름다움의 극치 (향장품 판매가 증가 %)
  BEAUTY_PEAK: [
    { lv: 1, point: 1, gold: 10000, stone: 2, effect: 1 },
    { lv: 2, point: 3, gold: 30000, stone: 6, effect: 2 },
    { lv: 3, point: 5, gold: 50000, stone: 10, effect: 3 },
    { lv: 4, point: 7, gold: 300000, stone: 14, effect: 4 },
    { lv: 5, point: 10, gold: 500000, stone: 20, effect: 5 },
    { lv: 6, point: 15, gold: 1000000, stone: 30, effect: 6 },
    { lv: 7, point: 20, gold: 2000000, stone: 40, effect: 10 },
    { lv: 8, point: 30, gold: 3000000, stone: 60, effect: 15 },
    { lv: 9, point: 50, gold: 5000000, stone: 100, effect: 30 },
    { lv: 10, point: 90, gold: 9000000, stone: 180, effect: 50 },
  ],

  // [세레니티] 빠르고 따뜻하게 (우유 스티머 모듈 제작 시간 감소 %)
  FAST_WARM: [
    { lv: 1, point: 10, gold: 1000000, stone: 20, effect: 40 },
    { lv: 2, point: 15, gold: 2000000, stone: 30, effect: 60 },
    { lv: 3, point: 30, gold: 4000000, stone: 60, effect: 80 },
  ],

  // [세레니티] 반짝임 유지 기술 (금 가루/식용 금 가루 유통기한 일)
  SPARKLE_KEEP: [
    { lv: 1, point: 30, gold: 3000000, stone: 60, effect: 17 },
    { lv: 2, point: 50, gold: 5000000, stone: 100, effect: 20 },
    { lv: 3, point: 100, gold: 10000000, stone: 200, effect: 25 },
    { lv: 4, point: 125, gold: 12000000, stone: 250, effect: 30 },
  ],
};

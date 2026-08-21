import { cdn } from '@/lib/utils/cdn'
export const ITEM_IMAGES: Record<string, string> = {
  // 재활용 기초 재료
  "캔": cdn("/img/fisher/crafts/basic/can.png"),
  "통조림": cdn("/img/fisher/crafts/basic/metal_tin.png"),
  "비닐봉지": cdn("/img/fisher/crafts/basic/plastic_bag.png"),
  "페트병": cdn("/img/fisher/crafts/basic/plastic_bucket.png"),
  "신발": cdn("/img/fisher/crafts/basic/shoe.png"),
  "깨진 조개껍데기": cdn("/img/fisher/crafts/basic/broken_mystery_shell.png"),

  // 진주류
  "노란빛 진주": cdn("/img/fisher/crafts/pearl/yellow_pearl.png"),
  "푸른빛 진주": cdn("/img/fisher/crafts/pearl/blue_pearl.png"),
  "청록빛 진주": cdn("/img/fisher/crafts/pearl/turquoise_pearl.png"),
  "분홍빛 진주": cdn("/img/fisher/crafts/pearl/pink_pearl.png"),
  "보라빛 진주": cdn("/img/fisher/crafts/pearl/purple_pearl.png"),
  "흑진주": cdn("/img/fisher/crafts/pearl/black_pearl.png"),

  // 기타 부재료
  "거미줄": cdn("/img/fisher/crafts/sub/cobweb.png"),
  "양동이": cdn("/img/fisher/crafts/sub/bucket.png"),
  "유리판": cdn("/img/fisher/crafts/sub/glass.png"),
  "대나무": cdn("/img/fisher/crafts/sub/bamboo.png"),
  "분홍 꽃잎": cdn("/img/fisher/crafts/sub/pink_petals.png"),
  "막대기": cdn("/img/fisher/crafts/sub/stick.png"),
  "자수정 조각": cdn("/img/fisher/crafts/sub/amethyst_shard.png"),
  "흑요석": cdn("/img/fisher/crafts/sub/obsidian.png"),
  "시계": cdn("/img/fisher/crafts/sub/clock_00.png"),

  // 공예품
  "조개껍데기 브로치": cdn("/img/fisher/crafts/crafted_items/shell_brooch.png"),
  "푸른 향수병": cdn("/img/fisher/crafts/crafted_items/blue_perfume_bottle.png"),
  "자개 손거울": cdn("/img/fisher/crafts/crafted_items/mother_of_pearl_hand_mirror.png"),
  "분홍 헤어핀": cdn("/img/fisher/crafts/crafted_items/pink_hairpin.png"),
  "자개 부채": cdn("/img/fisher/crafts/crafted_items/mother_of_pearl_fan.png"),
  "흑진주 시계": cdn("/img/fisher/crafts/crafted_items/black_pearl_watch.png"),
  "금속 재활용품": cdn("/img/fisher/crafts/crafted_items/metal_recyclable.png"),
  "합금 재활용품": cdn("/img/fisher/crafts/crafted_items/alloy_recyclable.png"),
  "합성수지 재활용품": cdn("/img/fisher/crafts/crafted_items/synthetic_resin_recyclable.png"),
  "플라스틱 재활용품": cdn("/img/fisher/crafts/crafted_items/plastic_recyclable.png"),
  "섬유 재활용품": cdn("/img/fisher/crafts/crafted_items/fiber_recyclable.png"),
};

export const MATERIAL_GROUPS = [
  {
    title: "재활용 기초 재료",
    items: ["캔", "통조림", "비닐봉지", "페트병", "신발", "깨진 조개껍데기"]
  },
  {
    title: "진주류",
    items: ["노란빛 진주", "푸른빛 진주", "청록빛 진주", "분홍빛 진주", "보라빛 진주", "흑진주"]
  },
  {
    title: "기타 부재료",
    items: ["거미줄", "양동이", "유리판", "대나무", "분홍 꽃잎", "막대기", "자수정 조각", "흑요석", "시계"]
  }
];

export const CRAFTED_ITEMS = [
  "조개껍데기 브로치", "푸른 향수병", "자개 손거울", "분홍 헤어핀", "자개 부채", "흑진주 시계",
];

export const TRASH_TO_RECYCLE: Record<string, string> = {
  "캔": "금속 재활용품",
  "통조림": "합금 재활용품",
  "비닐봉지": "합성수지 재활용품",
  "페트병": "플라스틱 재활용품",
  "신발": "섬유 재활용품",
};

export const RECYCLE_TO_TRASH: Record<string, string> = Object.fromEntries(
  Object.entries(TRASH_TO_RECYCLE).map(([t, r]) => [r, t]),
);

export const RECYCLED_ITEMS = Object.values(TRASH_TO_RECYCLE);

// 조개 드롭 시 아이템별 확률 (clams는 simulator에서 이미 50% 반영)
export const CLAM_DROP_RATES: Record<string, number> = {
  "흑진주":          0.01,
  "보라빛 진주":     0.02,
  "분홍빛 진주":     0.03,
  "청록빛 진주":     0.05,
  "푸른빛 진주":     0.07,
  "노란빛 진주":     0.12,
  "깨진 조개껍데기": 0.70,
};

export const MIN_PRICES: Record<string, number> = {
  "조개껍데기 브로치": 5000,
  "푸른 향수병": 25000,
  "자개 손거울": 50000,
  "분홍 헤어핀": 100000,
  "자개 부채": 150000,
  "흑진주 시계": 0,
};

export const BASE_PRICES: Record<string, number> = {
  "조개껍데기 브로치": 10000,
  "푸른 향수병": 50000,
  "자개 손거울": 100000,
  "분홍 헤어핀": 200000,
  "자개 부채": 300000,
  "흑진주 시계": 1000000,
};

export const CRAFT_RECIPES = [
  {
    name: "조개껍데기 브로치",
    pearl: "노란빛 진주",
    shell: 1,
    recycles: { "금속 재활용품": 1 },
    subs: { "거미줄": 4 },
  },
  {
    name: "푸른 향수병",
    pearl: "푸른빛 진주",
    shell: 2,
    recycles: { "합성수지 재활용품": 1, "플라스틱 재활용품": 1 },
    subs: { "양동이": 8 },
  },
  {
    name: "자개 손거울",
    pearl: "청록빛 진주",
    shell: 3,
    recycles: { "합금 재활용품": 2, "플라스틱 재활용품": 2 },
    subs: { "유리판": 16 },
  },
  {
    name: "분홍 헤어핀",
    pearl: "분홍빛 진주",
    shell: 4,
    recycles: { "합성수지 재활용품": 3, "섬유 재활용품": 3 },
    subs: { "대나무": 64, "분홍 꽃잎": 16 },
  },
  {
    name: "자개 부채",
    pearl: "보라빛 진주",
    shell: 5,
    recycles: { "합금 재활용품": 5, "합성수지 재활용품": 5 },
    subs: { "막대기": 64, "자수정 조각": 16 },
  },
  {
    name: "흑진주 시계",
    pearl: "흑진주",
    shell: 7,
    recycles: { "금속 재활용품": 7, "합금 재활용품": 7, "섬유 재활용품": 7 },
    subs: { "흑요석": 16, "시계": 8 },
  },
] as const;
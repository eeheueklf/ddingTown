export type FoodGrade = '커먼' | '노멀' | '레어' | '에픽';

export type FoodItem = {
  grade: FoodGrade;
  name: string;
  minPrice: number;
  maxPrice: number;
  image: string;
};

const BASE = '/img/farmer/cook_item';

export const FOOD_ITEMS: FoodItem[] = [
  { grade: '커먼', name: '토마토 스파게티', minPrice: 259, maxPrice: 864, image: `${BASE}/spaghetti_and_meatballs.png` },
  { grade: '커먼', name: '어니언 링', minPrice: 307, maxPrice: 1026, image: `${BASE}/onion_rings.png` },
  { grade: '커먼', name: '갈릭 케이크', minPrice: 226, maxPrice: 756, image: `${BASE}/carrot_cake.png` },
  { grade: '노멀', name: '삼겹살 토마토 찌개', minPrice: 611, maxPrice: 2039, image: `${BASE}/tomato_soup_pot.png` },
  { grade: '노멀', name: '삼색 아이스크림', minPrice: 906, maxPrice: 3022, image: `${BASE}/multi_ice_cream2.png` },
  { grade: '노멀', name: '마늘 양갈비 핫도그', minPrice: 513, maxPrice: 1713, image: `${BASE}/mayonaisse_hotdog.png` },
  { grade: '노멀', name: '달콤 시리얼', minPrice: 773, maxPrice: 2578, image: `${BASE}/cornflakes.png` },
  { grade: '노멀', name: '로스트 치킨 파이', minPrice: 640, maxPrice: 2134, image: `${BASE}/apple_pie.png` },
  { grade: '레어', name: '스윗 치킨 햄버거', minPrice: 970, maxPrice: 3234, image: `${BASE}/hamburger_food.png` },
  { grade: '레어', name: '토마토 파인애플 피자', minPrice: 922, maxPrice: 3077, image: `${BASE}/meat_pizza_slice.png` },
  { grade: '레어', name: '양파 수프', minPrice: 1139, maxPrice: 3797, image: `${BASE}/curry_soup.png` },
  { grade: '레어', name: '허브 삼겹살 찜', minPrice: 894, maxPrice: 2982, image: `${BASE}/chili_pot.png` },
  { grade: '에픽', name: '토마토 라자냐', minPrice: 1253, maxPrice: 4177, image: `${BASE}/tomato_lasagne.png` },
  { grade: '에픽', name: '딥 크림 빠네', minPrice: 1151, maxPrice: 3837, image: `${BASE}/filled_kaiser.png` },
  { grade: '에픽', name: '트리플 소갈비 꼬치', minPrice: 1291, maxPrice: 4307, image: `${BASE}/cook_shashlik.png` },
];

export const FOOD_GRADES: FoodGrade[] = ['커먼', '노멀', '레어', '에픽'];

export const GRADE_PRICE_RANGE: Record<FoodGrade, string> = {
  커먼: '226~1,026',
  노멀: '513~3,022',
  레어: '894~3,797',
  에픽: '1,151~4,307',
};

export const CROP_BUNDLE_TYPES = ['비트 묶음', '당근 묶음', '수박 묶음', '감자 묶음', '호박 묶음', '달콤한 열매 묶음'] as const;
export type CropBundleType = (typeof CROP_BUNDLE_TYPES)[number];

export const CROP_IMAGE: Record<CropBundleType, string> = {
  '비트 묶음': '/img/farmer/ingredient/beetroot_bundle.png',
  '당근 묶음': '/img/farmer/ingredient/carrot_bundle.png',
  '수박 묶음': '/img/farmer/ingredient/melon_bundle.png',
  '감자 묶음': '/img/farmer/ingredient/potato_bundle.png',
  '호박 묶음': '/img/farmer/ingredient/pumpkin_bundle.png',
  '달콤한 열매 묶음': '/img/farmer/ingredient/sweet_berries_bundle.png',
};

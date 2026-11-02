import { cdn } from '@/lib/utils/cdn'
export type FoodGrade = '커먼' | '노멀' | '레어' | '에픽';

export type FoodItem = {
  grade: FoodGrade;
  name: string;
  minPrice: number;
  maxPrice: number;
  image: string;
};

const BASE = cdn('/img/farmer/cook_item');

export const FOOD_ITEMS: FoodItem[] = [
  { grade: '커먼', name: '토마토 스파게티', minPrice: 171, maxPrice: 570, image: `${BASE}/spaghetti_and_meatballs.png` },
  { grade: '커먼', name: '어니언 링', minPrice: 203, maxPrice: 677, image: `${BASE}/onion_rings.png` },
  { grade: '커먼', name: '갈릭 케이크', minPrice: 149, maxPrice: 499, image: `${BASE}/carrot_cake.png` },
  { grade: '노멀', name: '삼겹살 토마토 찌개', minPrice: 403, maxPrice: 1346, image: `${BASE}/tomato_soup_pot.png` },
  { grade: '노멀', name: '삼색 아이스크림', minPrice: 598, maxPrice: 1995, image: `${BASE}/multi_ice_cream2.png` },
  { grade: '노멀', name: '마늘 양갈비 핫도그', minPrice: 339, maxPrice: 1131, image: `${BASE}/mayonaisse_hotdog.png` },
  { grade: '노멀', name: '달콤 시리얼', minPrice: 510, maxPrice: 1701, image: `${BASE}/cornflakes.png` },
  { grade: '노멀', name: '로스트 치킨 파이', minPrice: 422, maxPrice: 1408, image: `${BASE}/apple_pie.png` },
  { grade: '레어', name: '스윗 치킨 햄버거', minPrice: 640, maxPrice: 2134, image: `${BASE}/hamburger_food.png` },
  { grade: '레어', name: '토마토 파인애플 피자', minPrice: 609, maxPrice: 2031, image: `${BASE}/meat_pizza_slice.png` },
  { grade: '레어', name: '양파 수프', minPrice: 752, maxPrice: 2506, image: `${BASE}/curry_soup.png` },
  { grade: '레어', name: '허브 삼겹살 찜', minPrice: 590, maxPrice: 1968, image: `${BASE}/chili_pot.png` },
  { grade: '에픽', name: '토마토 라자냐', minPrice: 827, maxPrice: 2757, image: `${BASE}/tomato_lasagne.png` },
  { grade: '에픽', name: '딥 크림 빠네', minPrice: 760, maxPrice: 2532, image: `${BASE}/filled_kaiser.png` },
  { grade: '에픽', name: '트리플 소갈비 꼬치', minPrice: 852, maxPrice: 2843, image: `${BASE}/cook_shashlik.png` },
];

export const FOOD_GRADES: FoodGrade[] = ['커먼', '노멀', '레어', '에픽'];

export const SOMETHING_FOOD_PROFILE_ID = '00000000-0000-0000-0000-000000000501';

export const SOMETHING_FOOD_NAME_MAP: Record<string, string> = {
  '토마토 스파게티': '토마토 스파게티',
  '어니언 링': '어니언 링',
  '갈릭 케이크': '갈릭 케이크',
  '삼겹살 토마토 찌개': '삼겹살 토마토 찌개',
  '삼색 아이스크림': '삼색 아이스크림',
  '마늘 양갈비 핫도그': '마늘 양갈비 핫도그',
  '달콤 시리얼': '달콤 시리얼',
  '로스트 치킨 파이': '로스트 치킨 파이',
  '스윗 치킨 햄버거': '스윗 치킨 햄버거',
  '토마토 파인애플 피자': '토마토 파인애플 피자',
  '양파 수프': '양파 수프',
  '허브 삼겹살 찜': '허브 삼겹살 찜',
  '토마토 라자냐': '토마토 라자냐',
  '딥 크림 빠네': '딥 크림 빠네',
  '트리플 소갈비 꼬치': '트리플 소갈비 꼬치',
};

export const CROP_BUNDLE_TYPES = ['비트 묶음', '당근 묶음', '수박 묶음', '감자 묶음', '호박 묶음', '달콤한 열매 묶음'] as const;
export type CropBundleType = (typeof CROP_BUNDLE_TYPES)[number];

export const CROP_IMAGE: Record<CropBundleType, string> = {
  '비트 묶음': cdn('/img/farmer/ingredient/beetroot_bundle.png'),
  '당근 묶음': cdn('/img/farmer/ingredient/carrot_bundle.png'),
  '수박 묶음': cdn('/img/farmer/ingredient/melon_bundle.png'),
  '감자 묶음': cdn('/img/farmer/ingredient/potato_bundle.png'),
  '호박 묶음': cdn('/img/farmer/ingredient/pumpkin_bundle.png'),
  '달콤한 열매 묶음': cdn('/img/farmer/ingredient/sweet_berries_bundle.png'),
};

export type IngredientCategory = '베이스' | '씨앗' | '작물묶음' | '기타' | '익힌고기';

export type CookingIngredient = {
  name: string;
  category: IngredientCategory;
  image?: string;
};

export const SEED_FROM_BASE: Record<string, string> = {
  '토마토 베이스': '토마토 씨앗',
  '양파 베이스': '양파 씨앗',
  '마늘 베이스': '마늘 씨앗',
};

export const COOKING_INGREDIENTS: CookingIngredient[] = [
  { name: '토마토 베이스', category: '베이스' },
  { name: '양파 베이스', category: '베이스' },
  { name: '마늘 베이스', category: '베이스' },
  { name: '토마토 씨앗', category: '씨앗', image: cdn('/img/farmer/island/tomato_seed.png') },
  { name: '양파 씨앗', category: '씨앗', image: cdn('/img/farmer/island/onion_seed.png') },
  { name: '마늘 씨앗', category: '씨앗', image: cdn('/img/farmer/island/garlic_seed.png') },
  { name: '호박 묶음', category: '작물묶음', image: cdn('/img/farmer/ingredient/pumpkin_bundle.png') },
  { name: '감자 묶음', category: '작물묶음', image: cdn('/img/farmer/ingredient/potato_bundle.png') },
  { name: '당근 묶음', category: '작물묶음', image: cdn('/img/farmer/ingredient/carrot_bundle.png') },
  { name: '비트 묶음', category: '작물묶음', image: cdn('/img/farmer/ingredient/beetroot_bundle.png') },
  { name: '수박 묶음', category: '작물묶음', image: cdn('/img/farmer/ingredient/melon_bundle.png') },
  { name: '달콤한 열매 묶음', category: '작물묶음', image: cdn('/img/farmer/ingredient/sweet_berries_bundle.png') },
  { name: '요리용 소금', category: '기타', image: cdn('/img/farmer/ingredient/salt.png') },
  { name: '요리용 우유', category: '기타', image: cdn('/img/farmer/ingredient/milk.png') },
  { name: '코코넛', category: '기타', image: cdn('/img/farmer/ingredient/coconut.png') },
  { name: '설탕 큐브', category: '기타', image: cdn('/img/farmer/ingredient/sugar_cube.png') },
  { name: '오일', category: '기타', image: cdn('/img/farmer/ingredient/lemon_olive_oil.png') },
  { name: '파인애플', category: '기타', image: cdn('/img/farmer/ingredient/pineapple.png') },
  { name: '밀가루 반죽', category: '기타', image: cdn('/img/farmer/ingredient/white_cheesecake.png') },
  { name: '버터 조각', category: '기타', image: cdn('/img/farmer/ingredient/butter.png') },
  { name: '치즈 조각', category: '기타', image: cdn('/img/farmer/ingredient/cheese_slice.png') },
  { name: '익힌 돼지고기', category: '익힌고기', image: cdn('/img/farmer/cooked_meat/Cooked_Porkchop.webp') },
  { name: '익힌 돼지 삼겹살', category: '익힌고기', image: cdn('/img/farmer/cooked_meat/cooked_pork_belly.webp') },
  { name: '익힌 돼지 앞다리살', category: '익힌고기', image: cdn('/img/farmer/cooked_meat/cooked_pork_picnic.webp') },
  { name: '익힌 양고기', category: '익힌고기', image: cdn('/img/farmer/cooked_meat/Cooked_Sheep.webp') },
  { name: '익힌 양 갈비살', category: '익힌고기', image: cdn('/img/farmer/cooked_meat/cooked_french_rack.webp') },
  { name: '익힌 양 다리살', category: '익힌고기', image: cdn('/img/farmer/cooked_meat/cooked_sheep_cube_meat.webp') },
  { name: '익힌 닭고기', category: '익힌고기', image: cdn('/img/farmer/cooked_meat/Cooked_Chicken.webp') },
  { name: '익힌 닭 가슴살', category: '익힌고기', image: cdn('/img/farmer/cooked_meat/cooked_chicken_chest.webp') },
  { name: '익힌 닭 다리살', category: '익힌고기', image: cdn('/img/farmer/cooked_meat/cooked_chicken_leg.webp') },
  { name: '스테이크', category: '익힌고기', image: cdn('/img/farmer/cooked_meat/Steak.webp') },
  { name: '익힌 소 등심', category: '익힌고기', image: cdn('/img/farmer/cooked_meat/cooked_cow_loin.webp') },
  { name: '익힌 소 갈비살', category: '익힌고기', image: cdn('/img/farmer/cooked_meat/cooked_cow_rib.webp') },
];

export const INGREDIENT_CATEGORY_LABELS: Record<IngredientCategory, string> = {
  베이스: '베이스',
  씨앗: '씨앗',
  작물묶음: '작물 묶음',
  기타: '기타',
  익힌고기: '익힌 고기',
};

export const FOOD_RECIPES: Record<string, Record<string, number>> = {
  '토마토 스파게티':     { '토마토 베이스': 1, '호박 묶음': 1 },
  '어니언 링':          { '양파 베이스': 1, '감자 묶음': 1 },
  '갈릭 케이크':        { '마늘 베이스': 1, '당근 묶음': 1 },
  '삼겹살 토마토 찌개': { '토마토 베이스': 2, '비트 묶음': 1, '요리용 소금': 1, '익힌 돼지고기': 1, '익힌 돼지 삼겹살': 1 },
  '삼색 아이스크림':    { '양파 베이스': 2, '수박 묶음': 1, '코코넛': 1, '설탕 큐브': 1, '요리용 우유': 1 },
  '마늘 양갈비 핫도그': { '마늘 베이스': 2, '감자 묶음': 1, '오일': 1, '익힌 양고기': 1, '익힌 양 갈비살': 1 },
  '달콤 시리얼':        { '토마토 베이스': 2, '달콤한 열매 묶음': 1, '파인애플': 1, '밀가루 반죽': 1, '오일': 1 },
  '로스트 치킨 파이':   { '마늘 베이스': 2, '당근 묶음': 1, '버터 조각': 1, '익힌 닭고기': 1, '익힌 닭 다리살': 1 },
  '스윗 치킨 햄버거':   { '토마토 베이스': 1, '양파 베이스': 1, '비트 묶음': 1, '달콤한 열매 묶음': 1, '익힌 닭 가슴살': 1, '익힌 닭 다리살': 1 },
  '토마토 파인애플 피자': { '토마토 베이스': 2, '마늘 베이스': 1, '파인애플': 1, '치즈 조각': 1, '스테이크': 1, '익힌 소 등심': 1 },
  '양파 수프':          { '양파 베이스': 2, '마늘 베이스': 1, '감자 묶음': 1, '코코넛': 1, '버터 조각': 1, '익힌 돼지 앞다리살': 1 },
  '허브 삼겹살 찜':     { '마늘 베이스': 2, '양파 베이스': 1, '호박 묶음': 1, '감자 묶음': 1, '익힌 돼지고기': 1, '익힌 돼지 삼겹살': 1 },
  '토마토 라자냐':      { '토마토 베이스': 1, '양파 베이스': 1, '마늘 베이스': 1, '당근 묶음': 1, '호박 묶음': 1, '밀가루 반죽': 1, '익힌 양 다리살': 1 },
  '딥 크림 빠네':       { '토마토 베이스': 1, '양파 베이스': 1, '마늘 베이스': 1, '수박 묶음': 1, '감자 묶음': 1, '치즈 조각': 1, '요리용 우유': 1 },
  '트리플 소갈비 꼬치': { '토마토 베이스': 1, '양파 베이스': 1, '마늘 베이스': 1, '당근 묶음': 1, '비트 묶음': 1, '설탕 큐브': 1, '익힌 소 갈비살': 1 },
};

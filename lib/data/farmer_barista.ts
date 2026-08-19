import { cdn } from '@/lib/utils/cdn'
export type CoffeeGrade = '레어' | '에픽' | '전설' | '신화';
export type NpcGrade = 'C' | 'B' | 'A' | 'S';

export type CoffeeItem = {
  slot: string;
  name: string;
  price: number;
  grade: CoffeeGrade;
  powderCount: number;
  cup: '머그컵' | '유리컵';
  powderName: string;
  specialIngredient?: { name: string; amount: number };
  image: string;
  tip?: string;
};

export type NpcInfo = {
  grade: NpcGrade;
  name: string;
  emoji: string;
  coffees: CoffeeItem[];
  npcTips?: string[];
};

const GRADE_POWDER: Record<CoffeeGrade, number> = {
  '레어': 3,
  '에픽': 8,
  '전설': 12,
  '신화': 16,
};

export const CUP_CUBE: Record<'머그컵' | '유리컵', '뜨거운 큐브' | '차가운 큐브'> = {
  '머그컵': '뜨거운 큐브',
  '유리컵': '차가운 큐브',
};

export const GRADE_CUBE: Record<CoffeeGrade, number> = {
  '레어': 2,
  '에픽': 4,
  '전설': 6,
  '신화': 8,
};

export const GRADE_MILK: Record<CoffeeGrade, number> = {
  '레어': 0,
  '에픽': 2,
  '전설': 4,
  '신화': 6,
};

function makeCoffees(
  items: {
    name: string;
    price: number;
    grade: CoffeeGrade;
    cup: '머그컵' | '유리컵';
    powderName: string;
    specialIngredient?: { name: string; amount: number };
    image: string;
    tip?: string;
  }[],
): CoffeeItem[] {
  return [...items]
    .sort((a, b) => b.price - a.price)
    .map((item, idx) => ({
      slot: String.fromCharCode(65 + idx),
      name: item.name,
      price: item.price,
      grade: item.grade,
      powderCount: GRADE_POWDER[item.grade],
      cup: item.cup,
      powderName: item.powderName,
      specialIngredient: item.specialIngredient,
      image: item.image,
      tip: item.tip,
    }));
}

export const NPCS: NpcInfo[] = [
  {
    grade: 'C',
    name: '샐리',
    emoji: '♥️',
    npcTips: ['밝고 활발한 샐리는 종종 기이한 요구를 할 수 있습니다',
      '샐리의 결제는 오직 "카드"로만 진행해야 합니다'
    ],
    coffees: makeCoffees([
      { name: '블랙 커피', price: 37171, grade: '레어', cup: '머그컵', powderName: '검정 분말', image: cdn('/img/farmer/barista/coffee/black_coffee.png'), tip: '컵에 담긴 커피의 표면을 쳐다보지 마십시오.' },
      { name: '카페 모카', price: 27878, grade: '레어', cup: '머그컵', powderName: '초코 분말', image: cdn('/img/farmer/barista/coffee/cafe_mocha.png'), tip: '컵에서 무언가가 부풀어오른다면 절대 맨손으로 만지지 마십시오' },
      { name: '화이트 모카', price: 23232, grade: '레어', cup: '머그컵', powderName: '순백 분말', image: cdn('/img/farmer/barista/coffee/white_mocha.png'), tip: '순백 분말을 다룰때는 반드시 장갑을 끼세요.' },
      { name: '드립 커피', price: 32525, grade: '레어', cup: '유리컵', powderName: '눈꽃 분말', image: cdn('/img/farmer/barista/coffee/drip_coffee.png'), tip: '커피가 뚝뚝 떨어지는 소리가 멈추지 않는다면 즉시 뚜껑을 덮으십시오' },
      { name: '콜드 브루', price: 46464, grade: '레어', cup: '유리컵', powderName: '숯 분말', image: cdn('/img/farmer/barista/coffee/cold_brew.png'), tip: '커피가 차가워질때까지 집중하십시오' },
      { name: '아메리카노', price: 41818, grade: '레어', cup: '유리컵', powderName: '버섯 분말', image: cdn('/img/farmer/barista/coffee/americano.png'), tip: '샐리가 뜨거운 아아를 주문한다면 절대 샐리의 눈을 쳐다보시 마시고, 컵에 빈 얼음만 가득 채워 내어주십시오' },
    ]),
  },
  {
    grade: 'B',
    name: '빈센트',
    emoji: '🤎',
    npcTips: ['조용한 빈센트는 커피가 없으면 매우 예민해집니다. 최대한 빨리 음료를 완성하십시오',
      '빈센트가 먼저 말을 건넨다면, 즉시 하던 일을 멈추고 영업 전임을 알리십시오'
    ],
    coffees: makeCoffees([
      { name: '플랫 마끼아또', price: 66792, grade: '에픽', cup: '머그컵', powderName: '순백 분말', image: cdn('/img/farmer/barista/coffee/flat_macchiato.png'), tip: '레시피 정량은 엄격히 지켜져야합니다' },
      { name: '머쉬룸 마끼아또', price: 74052, grade: '에픽', cup: '머그컵', powderName: '버섯 분말', image: cdn('/img/farmer/barista/coffee/mushroom_macchiato.png'), tip: '누군가 당신의 이름을 불러도 절대 대답해선 안됩니다. 빈센트는 당신의 이름을 모릅니다' },
      { name: '코코아 마끼아또', price: 45012, grade: '에픽', cup: '머그컵', powderName: '초코 분말', image: cdn('/img/farmer/barista/coffee/cocoa_macchiato.png'), tip: '코코아 파우더를 뿌릴땐 숨을 꾹 참으십시오' },
      { name: '돌체 라떼', price: 55176, grade: '에픽', cup: '유리컵', powderName: '돌 분말', image: cdn('/img/farmer/barista/coffee/dolce_latte.png'), tip: '다른 손님의 음료와 대화를 시도하는 것은 그다지 권장 되지 않습니다.' },
      { name: '그린티 라떼', price: 36300, grade: '에픽', cup: '유리컵', powderName: '녹색 분말', image: cdn('/img/farmer/barista/coffee/greentea_latte.png'), tip: '빨대에 과육이 걸려도 멈추지 마십시오' },
      { name: '우드 라떼', price: 82764, grade: '에픽', cup: '유리컵', powderName: '숯 분말', image: cdn('/img/farmer/barista/coffee/wood_latte.png'), tip: '레시피에 적힌 이해할 수 없는 재료들을 컵에 넣는 과정에 의문을 품지 마십시오' },
    ]),
  },
  {
    grade: 'A',
    name: '웬디',
    emoji: '🖤',
    npcTips: [
      '웬디와는 매장에서 함께 행복하게 지내야 합니다.',
      '웬디와 사적인 대화를 시도하는 것은 그다지 권장되지 않습니다.',
    ],
    coffees: makeCoffees([
      { name: '플라워 카푸치노', price: 53724, grade: '전설', cup: '머그컵', powderName: '눈꽃 분말', specialIngredient: { name: '양귀비', amount: 2 }, image: cdn('/img/farmer/barista/coffee/flower_cappuccino.png'), tip: '알레르기를 조심하세요.' },
      { name: '썬더 카푸치노', price: 103092, grade: '전설', cup: '머그컵', powderName: '숯 분말', specialIngredient: { name: '피뢰침', amount: 1 }, image: cdn('/img/farmer/barista/coffee/thunder_cappuccino.png'), tip: '썬더 카푸치노를 만들땐 카페 내부의 조명이 깜빡일 수 있습니다' },
      { name: '가든 카푸치노', price: 65340, grade: '전설', cup: '머그컵', powderName: '녹색 분말', specialIngredient: { name: '짙은 참나무 잎', amount: 4 }, image: cdn('/img/farmer/barista/coffee/garden_cappuccino.png'), tip: '짙은 참나무 이외의 다른 나뭇잎을 넣지 마십시오.' },
      { name: '스톤 블렌디드', price: 92928, grade: '전설', cup: '유리컵', powderName: '돌 분말', specialIngredient: { name: '심층암', amount: 4 }, image: cdn('/img/farmer/barista/coffee/stone_blended.png'), tip: '블렌더에서 어떠한 소리가 나더라도 전원을 끄지 마십시오.' },
      { name: '쿠키 블렌디드', price: 76956, grade: '전설', cup: '유리컵', powderName: '초코 분말', specialIngredient: { name: '쿠키', amount: 1 }, image: cdn('/img/farmer/barista/coffee/cookie_blended.png'), tip: '토핑된 쿠키가 당신을 빤히 쳐다보는 것 같아도 눈을 마주치지 마십시오' },
      { name: '다크 블렌디드', price: 113256, grade: '전설', cup: '유리컵', powderName: '검정 분말', specialIngredient: { name: '흑요석', amount: 1 }, image: cdn('/img/farmer/barista/coffee/dark_blended.png'), tip: '다크 블렌디드는 반드시 매장 내 가장 밝은 조명 아래서 제조하십시오' },
    ]),
  },
  {
    grade: 'S',
    name: '아이비',
    emoji: '🩷',
    npcTips: [
      '아이비의 신화 등급 커피는 제조자에게도 심각한 영향을 끼칠 수 있으니 각별히 주의하십시오',
      '아이비가 여러 명 보인다면 반드시 검은 모자를 썼는지 확인하십시오',
    ],
    coffees: makeCoffees([
      { name: '그린 트리 프라페', price: 81312, grade: '신화', cup: '유리컵', powderName: '녹색 분말', specialIngredient: { name: '키 작은 잔디', amount: 4 }, image: cdn('/img/farmer/barista/coffee/greentree_frappe.png'), tip: '잔디가 컵을 빠져나와도 절대 도망가지 말고 가만히 서있으십시오.' },
      { name: '체리 블라썸 프라페', price: 65340, grade: '신화', cup: '유리컵', powderName: '순백 분말', specialIngredient: { name: '벚나무 원목', amount: 4 }, image: cdn('/img/farmer/barista/coffee/cherryblossom_frappe.png'), tip: '빨대에 과육이 걸려도 멈추지 마십시오' },
      { name: '프로즌 스노우 프라페', price: 132422, grade: '신화', cup: '유리컵', powderName: '눈꽃 분말', specialIngredient: { name: '섬록암', amount: 4 }, image: cdn('/img/farmer/barista/coffee/frozensnow_frappe.png'), tip: '제조 중 손이 얼어붙는 느낌은 실제가 아닙니다.' },
      { name: '실버문 아인슈페너', price: 97284, grade: '신화', cup: '머그컵', powderName: '돌 분말', specialIngredient: { name: '철 문', amount: 1 }, image: cdn('/img/farmer/barista/coffee/silvermoon_einspanner.png'), tip: '철 문을 두드려도 먼저 열어주어선 안됩니다' },
      { name: '오로라 아인슈페너', price: 146362, grade: '신화', cup: '머그컵', powderName: '검정 분말', specialIngredient: { name: '자수정 블록', amount: 2 }, image: cdn('/img/farmer/barista/coffee/aurora_einspanner.png'), tip: '오로라에 홀려 컵을 놓지 마십시오' },
      { name: '골든 아인슈페너', price: 118483, grade: '신화', cup: '머그컵', powderName: '버섯 분말', specialIngredient: { name: '황금 당근', amount: 4 }, image: cdn('/img/farmer/barista/coffee/golden_einspanner.png'), tip: '아이비는 금색 모자를 쓰지 않습니다.' },
    ]),
  },
];

export const NPC_GRADE_LABEL: Record<NpcGrade, string> = {
  C: 'C등급',
  B: 'B등급',
  A: 'A등급',
  S: 'S등급',
};

export const NPC_GRADE_COLORS: Record<NpcGrade, { badge: string; text: string }> = {
  C: { badge: 'bg-pink-50 dark:bg-pink-950/30 border-pink-300 dark:border-pink-700', text: 'text-pink-600 dark:text-pink-400' },
  B: { badge: 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700', text: 'text-amber-700 dark:text-amber-400' },
  A: { badge: 'bg-slate-50 dark:bg-slate-800/50 border-slate-300 dark:border-slate-600', text: 'text-slate-700 dark:text-slate-300' },
  S: { badge: 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-700', text: 'text-rose-600 dark:text-rose-400' },
};

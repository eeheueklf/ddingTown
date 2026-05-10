// ── Domain types ─────────────────────────────────────────────────────────────

export const SEAFOOD_TYPES = ["굴", "소라", "문어", "미역", "성게"] as const;
export type SeafoodType = typeof SEAFOOD_TYPES[number];

export const STAR_LEVELS = [1, 2, 3] as const;
export type StarLevel = typeof STAR_LEVELS[number];

// tier: 0(추출액), 1~3(각 성급)
export const TIERS = [0, 1, 2, 3] as const;
export type RecipeTier = typeof TIERS[number];

export const SUB_MATERIALS = [
  "깐새우", "도미회", "청어회", "금붕어회", "농어회",
  "점토", "모래", "흙", "자갈", "화강암",
  "해초", "참나무잎", "가문비나무잎", "자작나무잎", "벚나무잎", "짙은참나무잎",
  "켈프", "철주괴", "금주괴", "다이아몬드", "레드스톤블록", "청금석블록",
  "불우렁쉥이", "유리병", "네더랙", "마그마블록", "영혼흙", "진홍빛자루", "뒤틀린자루",
  "발광열매", "죽은관산호블록", "죽은사방산호블록", "죽은거품산호블록", "죽은불산호블록", "죽은뇌산호블록"
] as const;
export type SubMaterial = typeof SUB_MATERIALS[number];

// ── SLUG ───────────────────────────────────

export const SEAFOOD_SLUG: Record<SeafoodType, string> = {
  "굴": "oyster",
  "소라": "conch",
  "문어": "octopus",
  "미역": "seaweed",
  "성게": "sea_urchin",
};

export const SHADOW_CAP: Record<StarLevel, number> = { 1: 850, 2: 1850, 3: 3630 };

// ── 1. 엄격한 타입 지정 (Magic String 제거) ───────────────────────────────────

// 프로젝트 내에서 사용되는 모든 제작 아이템 이름을 명시적으로 선언합니다.
// 여기에 없는 이름을 입력하면 타입 에러가 발생하여 오타를 원천 차단합니다.
export type CraftingItemName = 
  | "수호의정수" | "파동의정수" | "혼란의정수" | "생명의정수" | "부식의정수"
  | "물결수호의핵" | "파동오염의핵" | "질서파괴의핵" | "활력붕괴의핵" | "침식방어의핵"
  | "수호에센스" | "파동에센스" | "혼란에센스" | "생명에센스" | "부식에센스"
  | "활기보존의결정" | "파도침식의결정" | "방어오염의결정" | "격류재생의결정" | "맹독혼란의결정"
  | "수호의엘릭서" | "파동의엘릭서" | "혼란의엘릭서" | "생명의엘릭서" | "부식의엘릭서"
  | "불멸재생의영약" | "파동장벽의영약" | "타락침식의영약" | "생명광란의영약" | "맹독파동의영약"
  | "영생의 아쿠티스" | "크라켄의 광란체" | "리바이던의 깃털"
  | "해구 파동의 코어" | "침묵의 심해 비약" | "청해룡의 날개"
  | "아쿠아 펄스 파편" | "나우틸러스의 손" | "무저의 척추" 
  | "추출된 희석액";

// ── Interfaces ────────────────────────────────────────────────────────────────

export interface IngredientRequirement {
  seafood: SeafoodType;
  star: StarLevel;
  amount: number;
}

export interface Recipe {
  id: string;
  name: string;
  tier: RecipeTier;
  baseValue: number;
  req: IngredientRequirement[];
  subs: Partial<Record<SubMaterial, number>>;
}

type Component = 
  | { type: "seafood"; name: SeafoodType; star: StarLevel; amount: number }
  | { type: "sub"; name: SubMaterial; amount: number }
  | { type: "item"; name: CraftingItemName; amount: number };

interface CraftingDefinition {
  ingredients: Component[];
  produces?: number; // 1회 조합 시 결과물 개수 (기본 1)
  // 최종 결과물에만 존재하는 메타데이터
  id?: string;
  tier?: RecipeTier;
  baseValue?: number;
}

// ── 3. 데이터 완전 통합 (MASTER_DATA) ──────────────────────────────────────────

// 중간 재료부터 최종 아이템까지 모든 제작 트리를 하나의 객체에서 관리합니다.
// Record<CraftingItemName, CraftingDefinition> 덕분에 아이템 누락이나 이름 불일치를 컴파일러가 잡아줍니다.
const MASTER_DATA: Record<CraftingItemName, CraftingDefinition> = {
  // --- 1성 라인 (정수 -> 핵) ---
  "수호의정수": { produces: 2, ingredients: [{ type: "seafood", name: "굴", star: 1, amount: 2 }, { type: "sub", name: "점토", amount: 2 }] },
  "파동의정수": { produces: 2, ingredients: [{ type: "seafood", name: "소라", star: 1, amount: 2 }, { type: "sub", name: "모래", amount: 4 }] },
  "혼란의정수": { produces: 2, ingredients: [{ type: "seafood", name: "문어", star: 1, amount: 2 }, { type: "sub", name: "흙", amount: 8 }] },
  "생명의정수": { produces: 2, ingredients: [{ type: "seafood", name: "미역", star: 1, amount: 2 }, { type: "sub", name: "자갈", amount: 4 }] },
  "부식의정수": { produces: 2, ingredients: [{ type: "seafood", name: "성게", star: 1, amount: 2 }, { type: "sub", name: "화강암", amount: 2 }] },

  "물결수호의핵": { ingredients: [{ type: "item", name: "수호의정수", amount: 1 }, { type: "item", name: "파동의정수", amount: 1 }, { type: "sub", name: "깐새우", amount: 1 }] },
  "파동오염의핵": { ingredients: [{ type: "item", name: "파동의정수", amount: 1 }, { type: "item", name: "혼란의정수", amount: 1 }, { type: "sub", name: "도미회", amount: 1 }] },
  "질서파괴의핵": { ingredients: [{ type: "item", name: "혼란의정수", amount: 1 }, { type: "item", name: "생명의정수", amount: 1 }, { type: "sub", name: "청어회", amount: 1 }] },
  "활력붕괴의핵": { ingredients: [{ type: "item", name: "생명의정수", amount: 1 }, { type: "item", name: "부식의정수", amount: 1 }, { type: "sub", name: "금붕어회", amount: 1 }] },
  "침식방어의핵": { ingredients: [{ type: "item", name: "부식의정수", amount: 1 }, { type: "item", name: "수호의정수", amount: 1 }, { type: "sub", name: "농어회", amount: 1 }] },

  // --- 2성 라인 (에센스 -> 결정) ---
  "수호에센스": { produces: 2, ingredients: [{ type: "seafood", name: "굴", star: 2, amount: 2 }, { type: "sub", name: "해초", amount: 6 }, { type: "sub", name: "참나무잎", amount: 6 }] },
  "파동에센스": { produces: 2, ingredients: [{ type: "seafood", name: "소라", star: 2, amount: 2 }, { type: "sub", name: "해초", amount: 6 }, { type: "sub", name: "가문비나무잎", amount: 6 }] },
  "혼란에센스": { produces: 2, ingredients: [{ type: "seafood", name: "문어", star: 2, amount: 2 }, { type: "sub", name: "해초", amount: 6 }, { type: "sub", name: "자작나무잎", amount: 6 }] },
  "생명에센스": { produces: 2, ingredients: [{ type: "seafood", name: "미역", star: 2, amount: 2 }, { type: "sub", name: "해초", amount: 6 }, { type: "sub", name: "벚나무잎", amount: 6 }] },
  "부식에센스": { produces: 2, ingredients: [{ type: "seafood", name: "성게", star: 2, amount: 2 }, { type: "sub", name: "해초", amount: 6 }, { type: "sub", name: "짙은참나무잎", amount: 6 }] },

  "활기보존의결정": { ingredients: [{ type: "item", name: "수호에센스", amount: 1 }, { type: "item", name: "생명에센스", amount: 1 }, { type: "sub", name: "켈프", amount: 8 }, { type: "sub", name: "청금석블록", amount: 1 }] },
  "파도침식의결정": { ingredients: [{ type: "item", name: "파동에센스", amount: 1 }, { type: "item", name: "부식에센스", amount: 1 }, { type: "sub", name: "켈프", amount: 8 }, { type: "sub", name: "레드스톤블록", amount: 1 }] },
  "방어오염의결정": { ingredients: [{ type: "item", name: "혼란에센스", amount: 1 }, { type: "item", name: "수호에센스", amount: 1 }, { type: "sub", name: "켈프", amount: 8 }, { type: "sub", name: "철주괴", amount: 3 }] },
  "격류재생의결정": { ingredients: [{ type: "item", name: "생명에센스", amount: 1 }, { type: "item", name: "파동에센스", amount: 1 }, { type: "sub", name: "켈프", amount: 8 }, { type: "sub", name: "금주괴", amount: 2 }] },
  "맹독혼란의결정": { ingredients: [{ type: "item", name: "부식에센스", amount: 1 }, { type: "item", name: "혼란에센스", amount: 1 }, { type: "sub", name: "켈프", amount: 8 }, { type: "sub", name: "다이아몬드", amount: 1 }] },

  // --- 3성 라인 (엘릭서 -> 영약) ---
  "수호의엘릭서": { ingredients: [{ type: "seafood", name: "굴", star: 3, amount: 1 }, { type: "sub", name: "불우렁쉥이", amount: 2 }, { type: "sub", name: "유리병", amount: 3 }, { type: "sub", name: "네더랙", amount: 8 }] },
  "파동의엘릭서": { ingredients: [{ type: "seafood", name: "소라", star: 3, amount: 1 }, { type: "sub", name: "불우렁쉥이", amount: 2 }, { type: "sub", name: "유리병", amount: 3 }, { type: "sub", name: "마그마블록", amount: 4 }] },
  "혼란의엘릭서": { ingredients: [{ type: "seafood", name: "문어", star: 3, amount: 1 }, { type: "sub", name: "불우렁쉥이", amount: 2 }, { type: "sub", name: "유리병", amount: 3 }, { type: "sub", name: "영혼흙", amount: 4 }] },
  "생명의엘릭서": { ingredients: [{ type: "seafood", name: "미역", star: 3, amount: 1 }, { type: "sub", name: "불우렁쉥이", amount: 2 }, { type: "sub", name: "유리병", amount: 3 }, { type: "sub", name: "진홍빛자루", amount: 4 }] },
  "부식의엘릭서": { ingredients: [{ type: "seafood", name: "성게", star: 3, amount: 1 }, { type: "sub", name: "불우렁쉥이", amount: 2 }, { type: "sub", name: "유리병", amount: 3 }, { type: "sub", name: "뒤틀린자루", amount: 4 }] },

  "불멸재생의영약": { ingredients: [{ type: "item", name: "수호의엘릭서", amount: 1 }, { type: "item", name: "생명의엘릭서", amount: 1 }, { type: "sub", name: "켈프", amount: 12 }, { type: "sub", name: "발광열매", amount: 4 }, { type: "sub", name: "죽은관산호블록", amount: 2 }] },
  "파동장벽의영약": { ingredients: [{ type: "item", name: "파동의엘릭서", amount: 1 }, { type: "item", name: "수호의엘릭서", amount: 1 }, { type: "sub", name: "켈프", amount: 12 }, { type: "sub", name: "발광열매", amount: 4 }, { type: "sub", name: "죽은사방산호블록", amount: 2 }] },
  "타락침식의영약": { ingredients: [{ type: "item", name: "혼란의엘릭서", amount: 1 }, { type: "item", name: "부식의엘릭서", amount: 1 }, { type: "sub", name: "켈프", amount: 12 }, { type: "sub", name: "발광열매", amount: 4 }, { type: "sub", name: "죽은거품산호블록", amount: 2 }] },
  "생명광란의영약": { ingredients: [{ type: "item", name: "생명의엘릭서", amount: 1 }, { type: "item", name: "혼란의엘릭서", amount: 1 }, { type: "sub", name: "켈프", amount: 12 }, { type: "sub", name: "발광열매", amount: 4 }, { type: "sub", name: "죽은불산호블록", amount: 2 }] },
  "맹독파동의영약": { ingredients: [{ type: "item", name: "부식의엘릭서", amount: 1 }, { type: "item", name: "파동의엘릭서", amount: 1 }, { type: "sub", name: "켈프", amount: 12 }, { type: "sub", name: "발광열매", amount: 4 }, { type: "sub", name: "죽은뇌산호블록", amount: 2 }] },

  // --- 🌟 최종 아이템 (메타데이터 포함) ---
  "영생의 아쿠티스": { id: "t3_1star_spirit", tier: 1, baseValue: 5159, ingredients: [{ type: "item", name: "물결수호의핵", amount: 1 }, { type: "item", name: "질서파괴의핵", amount: 1 }, { type: "item", name: "활력붕괴의핵", amount: 1 }] },
  "크라켄의 광란체": { id: "t3_1star_powder", tier: 1, baseValue: 5234, ingredients: [{ type: "item", name: "질서파괴의핵", amount: 1 }, { type: "item", name: "활력붕괴의핵", amount: 1 }, { type: "item", name: "파동오염의핵", amount: 1 }] },
  "리바이던의 깃털": { id: "t3_1star_feather", tier: 1, baseValue: 5393, ingredients: [{ type: "item", name: "침식방어의핵", amount: 1 }, { type: "item", name: "파동오염의핵", amount: 1 }, { type: "item", name: "물결수호의핵", amount: 1 }] },
  
  "해구 파동의 코어": { id: "t3_2star_core", tier: 2, baseValue: 11131, ingredients: [{ type: "item", name: "활기보존의결정", amount: 1 }, { type: "item", name: "파도침식의결정", amount: 1 }, { type: "item", name: "격류재생의결정", amount: 1 }] },
  "침묵의 심해 비약": { id: "t3_2star_fluid", tier: 2, baseValue: 11242, ingredients: [{ type: "item", name: "파도침식의결정", amount: 1 }, { type: "item", name: "격류재생의결정", amount: 1 }, { type: "item", name: "맹독혼란의결정", amount: 1 }] },
  "청해룡의 날개": { id: "t3_2star_wing", tier: 2, baseValue: 11399, ingredients: [{ type: "item", name: "방어오염의결정", amount: 1 }, { type: "item", name: "맹독혼란의결정", amount: 1 }, { type: "item", name: "활기보존의결정", amount: 1 }] },
  
  "아쿠아 펄스 파편": { id: "t3_3star_shard", tier: 3, baseValue: 21833, ingredients: [{ type: "item", name: "불멸재생의영약", amount: 1 }, { type: "item", name: "파동장벽의영약", amount: 1 }, { type: "item", name: "맹독파동의영약", amount: 1 }] },
  "나우틸러스의 손": { id: "t3_3star_hand", tier: 3, baseValue: 22088, ingredients: [{ type: "item", name: "파동장벽의영약", amount: 1 }, { type: "item", name: "생명광란의영약", amount: 1 }, { type: "item", name: "불멸재생의영약", amount: 1 }] },
  "무저의 척추": { id: "t3_3star_spine", tier: 3, baseValue: 22227, ingredients: [{ type: "item", name: "타락침식의영약", amount: 1 }, { type: "item", name: "맹독파동의영약", amount: 1 }, { type: "item", name: "생명광란의영약", amount: 1 }] },
  
  "추출된 희석액": { id: "t3_0star_tonic", tier: 0, baseValue: 18444, ingredients: [{ type: "item", name: "침식방어의핵", amount: 3 }, { type: "item", name: "방어오염의결정", amount: 2 }, { type: "item", name: "타락침식의영약", amount: 1 }] },
};

// ── 2. 재귀 계산 및 Fail-Fast 로직 ───────────────────────────────────────────

function calculateTotalMaterials(itemName: CraftingItemName, multiplier: number = 1) {
  const reqMap: Record<string, number> = {};
  const subsMap: Partial<Record<SubMaterial, number>> = {};

  function recurse(name: CraftingItemName, count: number) {
    const def = MASTER_DATA[name];
    
    // Fail-Fast: 데이터가 없으면 즉시 에러 발생시켜 디버깅을 쉽게 함
    if (!def) {
      throw new Error(`[fisher.ts] 치명적 에러: '${name}' 조합법이 MASTER_DATA에 없습니다!`);
    }

    const yieldAmount = def.produces || 1;
    const actualCount = count / yieldAmount;

    for (const ing of def.ingredients) {
      const totalAmount = ing.amount * actualCount;
      if (ing.type === "seafood") {
        const key = `${ing.name}${ing.star}`;
        reqMap[key] = (reqMap[key] || 0) + totalAmount;
      } else if (ing.type === "sub") {
        subsMap[ing.name] = (subsMap[ing.name] || 0) + totalAmount;
      } else if (ing.type === "item") {
        recurse(ing.name, totalAmount);
      }
    }
  }

  recurse(itemName, multiplier);

  const reqArray: IngredientRequirement[] = Object.entries(reqMap).map(([key, amount]) => ({
    seafood: key.slice(0, -1) as SeafoodType,
    star: parseInt(key.slice(-1)) as StarLevel,
    amount
  }));

  return { req: reqArray, subs: subsMap };
}

// ── 외부 추출용 RECIPES (사전 연산) ───────────────────────────────────────────

// MASTER_DATA를 순회하며 tier 속성이 있는(최종 결과물) 항목만 걸러내어 RECIPES 배열 생성
export const RECIPES: Recipe[] = (Object.entries(MASTER_DATA) as [CraftingItemName, CraftingDefinition][])
  .filter(([_, def]) => def.tier !== undefined)
  .map(([name, def]) => {
    const { req, subs } = calculateTotalMaterials(name);
    return {
      id: def.id!,
      name,
      tier: def.tier!,
      baseValue: def.baseValue!,
      req,
      subs
    };
  });
# 연금 계산기 로직 분석

> 작성일: 2026-06-04  
> 대상 파일:
> - `features/(fisher)/fisher/calculator/lib/calculate-seafood-profit.ts` — 기본
> - `features/(fisher)/fisher/calculator/lite/hooks/use-calc-lite.ts` — T1
> - `features/(fisher)/fisher/calculator/lib/calculate-seafood-profit-extended.ts` — 확장

---

## 공통 데이터 구조

### 재료 계층 (Tier)

```
어패류(1성) → 정수(T1)  → 핵(T2)   → 1성 완성품
어패류(2성) → 에센스(T1) → 결정(T2) → 2성 완성품
어패류(3성) → 엘릭서(T1) → 영약(T2) → 3성 완성품
어패류      →                          0성(희석액)
```

### MASTER_DATA 분류

| 분류 | 아이템 | ingredients 특징 |
|---|---|---|
| T1 (정수/에센스/엘릭서) | 15종 | `type: seafood` + `type: sub` 만 포함 |
| T2 (핵/결정/영약) | 15종 | `type: item`(T1 참조) 포함 |
| 완성품 (RECIPES) | 10종 | `baseValue` 있음, T2 참조 |

### 완성품 목록

| tier | 아이템 | 필요 T2 |
|---|---|---|
| 0 | 추출된 희석액 | 어패류 직접 |
| 1 | 영생의 아쿠티스 | 물결수호의핵 + 질서파괴의핵 + 활력붕괴의핵 |
| 1 | 크라켄의 광란체 | 질서파괴의핵 + 활력붕괴의핵 + 파동오염의핵 |
| 1 | 리바이던의 깃털 | 침식방어의핵 + 파동오염의핵 + 물결수호의핵 |
| 2 | 해구의 파동 코어 | 활기보존의결정 + 파도침식의결정 + 격류재생의결정 |
| 2 | 침묵의 심해 비약 | 파도침식의결정 + 방어오염의결정 + 맹독혼란의결정 |
| 2 | 청해룡의 날개 | 활기보존의결정 + 방어오염의결정 + 격류재생의결정 |
| 3 | 아쿠아 펄스 파편 | 불멸재생의영약 + 파동장벽의영약 + 타락침식의영약 |
| 3 | 나우틸러스의 손 | 파동장벽의영약 + 생명광란의영약 + 맹독파동의영약 |
| 3 | 무저의 척추 | 불멸재생의영약 + 타락침식의영약 + 생명광란의영약 |

### T2 아이템별 필요 T1

| T2 (핵) | T1 a | T1 b |
|---|---|---|
| 물결 수호의 핵 | 수호의 정수 | 파동의 정수 |
| 파동 오염의 핵 | 파동의 정수 | 혼란의 정수 |
| 질서 파괴의 핵 | 혼란의 정수 | 생명의 정수 |
| 활력 붕괴의 핵 | 생명의 정수 | 부식의 정수 |
| 침식 방어의 핵 | 부식의 정수 | 수호의 정수 |

→ 결론: 어떤 1성 완성품을 만들려면 항상 **5종 T1 정수 중 최소 3~4종**이 필요.

---

## 1. 기본 계산기 (`calculate-seafood-profit.ts`)

### 입력

- `inventory`: 어패류 재고 (`굴1`, `소라2` 등 15종)
- `prices`: 부재료 시세 (개당 골드)
- `extractMode`: `"all"` | `"exclude"` | `"only"`
- `intermediateInventory`: 보유 중간재료 (결과 후처리 전용)
- `alchemyBonus`: 연금 스킬 보너스율

### 풀(Pool) 구조

```
availablePool[15] — 어패류 15종 (굴/소라/문어/미역/성게 × 1성/2성/3성)
```

- 1성/2성 어패류는 **2개 단위(pair)**로만 소모 → 홀수 재고는 floor 처리
- 3성은 개별 소모

### LP 알고리즘 (티어별 독립)

티어 순서: **3성 → 2성 → 1성** (고가 우선)

각 티어에서:

```
1. solveTierExact(items, pool, tier)
   - Cramer's rule로 최적 꼭짓점 탐색
   - activeRes: 실제 사용되는 어패류 자원 인덱스만 추림
   - 1종이면 단순 나누기
   - 2종이면 2×2 행렬 (det2)
   - 3종이면 3×3 행렬 (det3)
   - 모든 2-조합, 3-조합 시도 → 최고 점수 선택
   - 과할당(parity 반올림으로 인한 오버) 최대 30회 보정
   
2. Greedy Fill
   - Cramer 결과 후 남은 pool에서 profit 순으로 1개씩 추가
```

### 희석액(Tonic) 처리

```
for tonicCount = 0 to maxTonic:
  pool에서 tonicCount만큼 차감
  남은 pool로 tier LP 실행
  전체 score 비교 → best 저장
```

### 중간재료 후처리

LP 최적화로 어패류 배분 확정 후:
1. 완성품에서 필요한 중간재료 수량 역산 (`calcNeeds`)
2. `intermediateInventory` 보유량으로 대응되는 **부재료 비용만 차감** (어패류 배분은 변경 안 함)
3. T2 high tier부터 차감 (결정 → 핵 순)

→ 기본 계산기는 중간재료를 **어패류 절약이 아닌 비용 절약 수단**으로만 활용.

### 출력

```ts
{
  craftResults: Record<string, number>;  // id → 제작 수량
  usedSubs: Record<string, number>;
  totalRevenue, totalCost, netProfit;
  leftovers: Record<string, number>;     // 남는 어패류
  leftoverIntermediates: Record<string, number>;
  tierRevenues: Record<number, number>;
  alchemyBonusRevenue: number;
}
```

---

## 2. T1 계산기 (`use-calc-lite.ts` → `calculateBestSeafoodMix`)

### 입력

- `intermediateInventory`: T1 중간재료만 (정수/에센스/엘릭서 15종)
- `extractMode`

### 풀(Pool) 구조

```
initialPool[15] — T1 15종 인덱스
T1_LIST = [수호정수, 파동정수, 혼란정수, 생명정수, 부식정수,
           수호에센스, ..., 수호엘릭서, ...]
```

### getFlattenedReqs(itemName)

완성품 → T2 → T1 **전체 순회**하여 최종 T1 소모량 계산.

```
traverse(영생의아쿠티스, 1)
  → traverse(물결수호의핵, 1)
      → req[수호정수] += 1
      → req[파동정수] += 1
  → traverse(질서파괴의핵, 1)
      → req[혼란정수] += 1
      → req[생명정수] += 1
  → traverse(활력붕괴의핵, 1)
      → req[생명정수] += 1  (이미 있으면 누적)
      → req[부식정수] += 1
```

### LP 알고리즘 (`solveTierLP`)

기본 계산기와 동일 구조:
- Cramer's rule (1×1 / 2×2 / 3×3)
- activeRes: 실제 사용되는 T1 인덱스
- Greedy fill

### evaluateExactResult (검증 단계)

LP 결과는 `floor()` 근사이므로 실제로 만들어지는지 재검증:
```
1. profit 순으로 정렬
2. 각 완성품을 1개씩 실제 T1 차감 시뮬레이션
3. 만들 수 없으면 중단 (break)
4. 실제 제작 가능 수량 확정
```

### 희석액 처리

기본 계산기와 동일한 sweep 방식.

### 출력

```ts
{
  netProfit: number;
  totalRevenue: number;
  alchemyBonusRevenue: number;
  tierRevenues: Record<number, number>;
  combination: Record<string, number>;  // 아이템명 → 제작 수량
}
```

→ T1 계산기는 부재료 비용을 **계산하지 않음** (sub cost = 0).

---

## 3. 확장 계산기 (`calculate-seafood-profit-extended.ts`)

### 입력

기본 계산기와 동일 + 중간재료(T1/T2) 모두 사용

### 상수 행렬

```ts
T1_ITEMS = INTERMEDIATE_ITEMS.filter(i => i.ingredients.every(ing => ing.type !== "item"))
T2_ITEMS = INTERMEDIATE_ITEMS.filter(i => i.ingredients.some(ing => ing.type === "item"))

T1_FOR_T2[k][t] = T2 item k 1개 제작 시 필요한 T1 item t의 수량
// 예: T1_FOR_T2[질서파괴의핵_idx] = [..., 혼란정수=1, 생명정수=1, ...]
```

### 4단계 파이프라인

```
Phase 1: T2 stock → products
Phase 2: T1 stock → products
Phase 2.5: 잔여 T2 + 잔여 T1 → hybrid products
Phase 3: 잔여 어패류 → scratch (기본 계산기)
```

---

### Phase 1 — T2 재고 우선 소진

```
runPhase(T2_pool, buildT2Req, filteredRecipes, av, extractMode)
```

**buildT2Req(recipeName)**:
- 완성품의 직접 T2 재료만 추출 (순회 없음)
- 예: 영생의아쿠티스 → `[물결수호핵=1, 질서파괴핵=1, 활력붕괴핵=1]`

**runPhase 내부**:
1. 희석액 sweep (0~maxTonic)
2. 각 tonic 수에 대해:
   - TIER1 → TIER2 → TIER3 순으로 `solveLP` 실행
   - 각 tier 최고 score 유지
3. 전체 best 반환

**solveLP(items, pool)**:
- Cramer (2×2, 3×3) + greedy fill
- activeRes 최적화 (사용하는 자원 인덱스만)

**결과**: `fromT2` (T2만으로 만든 완성품), `remainingT2` (잔여 T2)

---

### Phase 2 — T1 재고 소진

```
runPhase(T1_pool, buildT1Req, filteredRecipes, av, extractMode)
```

**buildT1Req(recipeName)**:
- 완성품 → T2 → T1 **전체 순회** (T1 계산기와 동일 방식)
- 예: 영생의아쿠티스 → `[수호정수=1, 파동정수=1, 혼란정수=1, 생명정수=2, 부식정수=1]`

**Phase 2는 Phase 1과 독립**:
- T2 재고 현황 무관하게 T1_pool만 사용
- Cramer + greedy로 T1 직접 최적화

**결과**: `fromT1Base`, `remainingT1Base`

---

### Phase 2.5 — Hybrid LP (잔여 T2 + 잔여 T1)

```
solveHybridLP(remainingT1Base, remainingT2, filteredRecipes, av)
```

Phase 1에서 못 쓴 T2 + Phase 2에서 남은 T1을 **함께** 활용.

**핵심 아이디어**:
- T2 slot: 잔여 T2 재고에서 먼저 소모, 부족분만 T1으로 조립
- T1 cost 계산에 `T1_FOR_T2[k][t]` 행렬 사용

**deltaT1(recipeId)**:
```
완성품 1개 추가 생산 시 필요한 추가 T1 비용 계산:

for each T2 slot k:
  extra = max(0, t2Total[k] + t2req[k] - t2Stock[k])
        - max(0, t2Total[k] - t2Stock[k])
  // t2Stock에서 커버되는 양 제외, 초과분만 T1으로 조립
  if extra > 0:
    delta[t] += extra × T1_FOR_T2[k][t]

if any t1Used[t] + delta[t] > t1Pool[t]: return null  // 불가
```

**greedy loop**:
```
profit 내림차순으로 정렬
while (improved):
  for each recipe:
    deltaT1 계산 → null이면 skip
    1개 추가 생산, t2Total/t1Used 갱신
    improved = true, break
```

**결과**: `fromHybrid`, `remainingT1`, `remainingT2Final`

`fromHybrid`는 UI 표시를 위해 `fromT1`에 병합됨 (T1+hybrid = "T1 풀" 뱃지).

---

### Phase 3 — Scratch (잔여 어패류)

```
remainingIntermediate = {
  ...intermediateInventory,
  T2_ITEMS: remainingT2Final,
  T1_ITEMS: remainingT1,
}
scratch = calculateSeafoodProfit({ ...input, intermediateInventory: remainingIntermediate })
```

phases 1~2.5에서 소진된 중간재료를 차감한 상태로 기본 계산기 실행.

---

### Summary 컴포넌트와의 연동

`summary.tsx`는 `intermediateInventory` (원본 입력값)로 tier별 차감 계산:

```
remainingInvForRender = { ...intermediateInventory }

for each tier (0→1→2→3):
  l1 = 이 tier 완성품들에 필요한 T1 총량
  l2 = 이 tier 완성품들에 필요한 T2 총량

  for each item in remainingInvForRender:
    l1에 있으면 차감 (보유분으로 커버)
    l2에 있으면 차감 + T2 제작에 필요한 T1도 l1에서 제거

  남은 l1 → "제작할 중간재료 1단계" 표시
  남은 l2 → "제작할 중간재료 2단계" 표시
```

**Phase 2.5가 Summary에서 올바로 보이는 이유**:
- Phase 2.5는 정확히 `remainingT2`와 `remainingT1` 범위 내에서만 소비
- Phase 1이 T2를 쓰고 → remainingInvForRender에서 l2 차감됨 → 해당 T1도 l1에서 제거됨
- Phase 2가 T1을 쓰고 → l1 차감됨
- Phase 2.5 산출물은 남은 재고로 정확히 커버됨
- 결과: 유령 T1 없음, "제작할 1단계" 오표시 없음

---

### 출력

```ts
CalculationResultExtended = CalculationResult & {
  fromT2: Record<string, number>;  // Phase 1 기여분
  fromT1: Record<string, number>;  // Phase 2 + Phase 2.5 기여분
}
```

---

## 계산기별 비교 요약

| | 기본 계산기 | T1 계산기 | 확장 계산기 |
|---|---|---|---|
| **주 입력** | 어패류 | T1 중간재료 | T1+T2 중간재료 + 어패류 |
| **Pool 차원** | 15 (어패류) | 15 (T1 재료) | T2 pool + T1 pool + 어패류 pool |
| **LP 방식** | Cramer + greedy | Cramer + greedy | Cramer+greedy (Phase1,2) + greedy (Phase2.5) |
| **티어 처리** | 3성→2성→1성 독립 | 1성→2성→3성 독립 | Phase별 + tier 내부 |
| **희석액** | 0~max sweep | 0~max sweep | Phase1,2 각각 sweep |
| **부재료 비용** | 계산함 | 계산 안 함 | 계산함 |
| **중간재료 역할** | 비용 절약(후처리) | 직접 LP 입력 | 직접 LP 입력 (4단계) |

---

## 주요 엣지 케이스

### 완성품을 만들 수 없는 조합

1성 완성품은 반드시 **생명의 정수 또는 혼란의 정수**를 필요로 하는 T2를 포함:
- 활력 붕괴의 핵 = 생명정수 + 부식정수
- 파동 오염의 핵 = 파동정수 + 혼란정수
- 질서 파괴의 핵 = 혼란정수 + 생명정수

예) `수호정수 + 파동정수 + 부식정수 + 질서파괴의핵` → 결과 0:
- 영생의 아쿠티스: 활력붕괴핵 필요 → 생명정수 없음
- 크라켄의 광란체: 활력붕괴핵 + 파동오염핵 필요 → 생명/혼란 없음
- 리바이던의 깃털: 파동오염핵 필요 → 혼란정수 없음

### T1 계산기의 floor 근사 오차

Cramer's rule은 실수 해를 floor하므로 과소 추정 가능. `evaluateExactResult`로 실제 소모 검증 후 확정.

### Phase 2.5 종료 보장

`t2Total[k]`가 계속 증가하여 `t2Stock[k]`를 초과하면 T1 비용이 생김. T1 pool은 단조 감소 → 루프 반드시 종료.

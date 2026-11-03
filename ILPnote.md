# ILP (Integer Linear Programming) — 개념 노트

## 1. 선형 계획법 (LP) 복습

**정의**: 선형 목적함수를 선형 제약 아래 최대화/최소화하는 문제.

### 표준형 (Standard Form)

```
maximize   c^T · x
subject to A · x ≤ b
           x ≥ 0
```

- `x ∈ ℝⁿ`: 결정변수 벡터
- `c ∈ ℝⁿ`: 목적함수 계수
- `A ∈ ℝᵐˣⁿ`, `b ∈ ℝᵐ`: 제약식

### 핵심 성질

**정리 (LP Fundamental Theorem)**:
> LP에 최적해가 존재하면, 그 최적해는 feasible region(제약을 만족하는 다면체)의 **꼭짓점(vertex)**에 존재한다.

즉, 무한한 연속 공간을 탐색할 필요 없이 **유한 개의 꼭짓점만 비교하면 된다**.

### 기하학적 해석

- 각 제약식 `aᵢ^T · x ≤ bᵢ`는 **반공간(halfspace)**
- 반공간들의 교집합 = feasible region (볼록 다면체, polytope)
- 목적함수 `c^T · x`의 등고선은 하이퍼플레인
- 등고선을 평행이동하다 feasible region에서 가장 멀리 가는 지점 → 꼭짓점

## 2. ILP — 정수 조건 추가

```
maximize   c^T · x
subject to A · x ≤ b
           x ≥ 0
           x ∈ ℤⁿ   ← 추가
```

- 변수 중 일부(또는 전부)가 **정수**여야 함
- 일부만 정수인 경우 **MILP (Mixed Integer LP)**

### 왜 어려운가

- LP: 다항시간에 풀림 (interior-point methods)
- ILP: **NP-hard**
- 이유: 정수 격자점이 꼭짓점과 일치하지 않을 수 있어 LP의 꼭짓점 성질을 직접 활용 불가

### LP relaxation

ILP에서 **정수 조건만 제거**한 LP를 "LP relaxation"이라 함.

**정리**:
> `OPT(LP) ≥ OPT(ILP)` (최대화 문제의 경우)

LP relaxation의 최적값이 ILP 최적값의 **상한(upper bound)**을 제공. B&B의 핵심.

## 3. 알고리즘

### 3-1. Simplex Method (LP)

```
1. feasible region의 아무 꼭짓점에서 시작
2. 인접 꼭짓점 중 목적함수가 커지는 방향이 있는가?
3. 있으면 그 꼭짓점으로 이동, 반복
4. 없으면 그곳이 최적해
```

- 최악 복잡도: 지수적 (Klee-Minty cube)
- 실무 평균: 다항시간 (대부분 `O(m)` ~ `O(mn)`)
- 사실상의 표준 LP 알고리즘

### 3-2. Branch and Bound (ILP)

```
1. LP relaxation 풀기 → 상한 UB
2. 해가 정수면 종료 (최적해)
3. 소수인 변수 xᵢ = f 선택
4. 분기:
     왼쪽 subproblem:  xᵢ ≤ ⌊f⌋
     오른쪽 subproblem: xᵢ ≥ ⌈f⌉
5. 각 subproblem 재귀적으로 풀기
6. 가지치기(pruning):
     - UB가 현재 최선해보다 작으면 그 가지 버림
     - subproblem이 infeasible이면 버림
```

**예시**: `max x + y, x+y ≤ 3.5, x, y ∈ ℤ⁺`

```
LP relaxation: (x,y)=(3.5, 0) 또는 (0, 3.5), 상한 3.5
→ x ≤ 3 가지:  LP (3, 0.5), 상한 3.5
  → y ≤ 0:  (3, 0), 정수, 값 3 ← 후보
  → y ≥ 1:  (2.5, 1), 상한 3.5
    → x ≤ 2:  (2, 1), 정수, 값 3
    → x ≥ 3:  infeasible
→ x ≥ 4:  infeasible
```

최종: 값 3, 여러 해 존재.

### 3-3. Cutting Planes (Gomory cut)

- LP relaxation의 소수 꼭짓점을 **잘라내는** 추가 제약식을 생성
- 반복하면 ILP 최적 정수해를 꼭짓점으로 갖는 polytope로 수렴
- 보통 B&B와 결합 → **Branch-and-Cut**

## 4. 복잡도 요약

| 문제 | 복잡도 |
|---|---|
| LP | P (다항시간) |
| 0-1 ILP | NP-complete |
| 일반 ILP | NP-hard |
| ILP 결정 문제 | NP-complete |

NP-hard임에도 실무에서 ILP가 쓰이는 이유:
- 좋은 모델링은 LP relaxation이 **거의 정수해**를 줌 → B&B 가지치기가 매우 효과적
- 산업용 솔버(CPLEX, Gurobi)는 수십년 간 cut generation, presolve, heuristic branching을 축적
- 실무 문제 대부분이 작은 변수/제약 수 (~수천 이하)

## 5. 코드 예시

### JavaScript (javascript-lp-solver)

```js
import solver from "javascript-lp-solver";

// max 5x + 4y
// s.t.  6x + 4y ≤ 24
//       x + 2y ≤ 6
//       x, y ≥ 0, 정수
const result = solver.Solve({
  optimize: "profit",
  opType: "max",
  constraints: {
    c1: { max: 24 },
    c2: { max: 6 },
  },
  variables: {
    x: { profit: 5, c1: 6, c2: 1 },
    y: { profit: 4, c1: 4, c2: 2 },
  },
  ints: { x: 1, y: 1 },
});
// → { feasible: true, result: 21, x: 3, y: 1.5 → 반올림, bounded: true }
```

### Python (PuLP)

```python
from pulp import *

prob = LpProblem("example", LpMaximize)
x = LpVariable("x", lowBound=0, cat="Integer")
y = LpVariable("y", lowBound=0, cat="Integer")

prob += 5*x + 4*y
prob += 6*x + 4*y <= 24
prob +=   x + 2*y <= 6

prob.solve()
print(value(prob.objective), value(x), value(y))
```

## 6. 모델링 패턴

### 6-1. Binary (0-1) 변수로 "선택" 표현

- `xᵢ ∈ {0, 1}` → 아이템 i를 선택할지 여부
- 조합 최적화 (knapsack, set cover, TSP)

### 6-2. Big-M으로 조건부 제약 표현

```
"x > 0이면 y ≤ 10"
→ y ≤ 10 + M·(1 - z),  x ≤ M·z,  z ∈ {0,1}
```

M은 충분히 큰 상수. 모델링 유연성↑, 수치 안정성↓.

### 6-3. Flow 균형식

```
노드 v에서: Σ(들어오는 flow) - Σ(나가는 flow) = 공급량 - 수요량
```

생산-소비 사슬, 네트워크 유통, 다단계 제조에 활용.

### 6-4. Lexicographic Optimization

여러 목적함수를 **사전식 순서**로 최적화:
```
1차: max profit → OPT = P*
2차: 제약 "profit = P*" 추가 후 min resource_used
```

## 7. 응용 분야

- **생산 계획**: 공장 라인 할당, 재고 관리, lot sizing
- **스케줄링**: 작업 할당, 간호사 shift
- **네트워크**: VPN 라우팅, cutting stock, bin packing
- **금융**: 포트폴리오 최적화 (binary 제약)
- **AI**: 정형 추론, SAT-via-ILP, planning

## 8. 참고 자료

- Dantzig, G.B. (1963). *Linear Programming and Extensions*
- Land, A.H. & Doig, A.G. (1960). "An automatic method of solving discrete programming problems", *Econometrica*
- Wolsey, L.A. (1998). *Integer Programming*
- Bertsimas, D. & Tsitsiklis, J.N. (1997). *Introduction to Linear Optimization*

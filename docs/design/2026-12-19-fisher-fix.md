# 연금 계산기 코드 리팩토링

날짜: 2026-12-19
관련 이슈/PR: #103

## 1. 무엇을 바꾸나, 왜 바꾸나

- 지금 문제:
  - `engine` 에 대하여 확인하는 코드가 남아있다.
  - 같은 로직이 중복됨. `getItemTimeSec` `formatTime` `ftmQty` `TIER_CONFIG`
  - localStorage 다루는 방식이 섞여있다.
  - 하드코딩된 중간재 이름 통일
  - (작업 중 추가로 확인) `summary.tsx`(1265줄)의 `useMemo` 안에 재료·시간 집계가 들어 있어 테스트·재사용이 안 되고, 보유 중간재 차감 루프가 세 곳에 복사돼 있다.
  - (작업 중 추가로 확인) 수확·수익·스태미나 계산기는 휴리스틱 엔진을 써서 연금 계산기(ILP)와 결과가 다르고, 휴리스틱은 최적해보다 낮은 경우가 많다.
  - (작업 중 추가로 확인) 안 쓰는 import·함수·필드와 T1/T2 입력, 이미지 복사, 공유 링크, 타임라인 렌더의 UI 중복이 남아 있다.
- 바꾸고 나면:
  - 해양 계산기 전체가 `calculateSeafoodProfitIlp` 하나만 쓴다. 휴리스틱 엔진 파일은 없어진다.
  - 엔진 공용 타입과 `simulatePlan`은 `lib/seafood-plan.ts`, 결과 화면의 재료·시간 집계는 `lib/summarize-craft-plan.ts`에 있다. `summary.tsx`는 렌더만 한다.
  - 중간재 목록(`T1_GROUPS`/`T2_GROUPS`)과 `RECIPE_BY_ID`는 `lib/data/fisher.ts` 한 곳에 있다.
  - localStorage는 `STORAGE_KEYS` 상수와 `useLocalStorage`로만 다룬다.
  - 연금 계산기 화면과 결과는 바뀌지 않는다. 수확·수익·스태미나의 연금 수익은 ILP 결과로 바뀐다(대체로 증가).
- 이번에 하지 않는 것:
  - 동작이 달라서 합치지 않는 중복: 제작 시간 계산 두 벌(`calculateCraftTime`은 완성품 시간 제외, `calculateTierTimes`는 포함), `fmtQty` 두 벌(outline은 셋 단위, summary는 상자 단위), 선택 해제한 부재료 가격을 0으로 만드는 처리 두 곳
  - 검토 중 찾은 동작 버그: 잔여 재고 저장 시 이전 결과가 섞임, 공유 링크 값 미검증, 클립보드 복사 `await` 누락, 섹션 숨김·그룹 초기화 후 결과 화면 불일치, 매입비용이 섹션 표시와 무관하게 빠짐
  - `seafood-calculator-client.tsx`(921줄) 분리, 수확 계산기(`harvest-client.tsx`)의 중간재 목록 하드코딩

## 2. 고려한 다른 방법과 버린 이유

| 방법 | 장점 | 버린 이유 |
|---|---|---|
| 휴리스틱을 수확·수익·스태미나용으로 유지 | 해당 계산기의 결과가 그대로 유지됨 | "ILP가 느리다"는 전제가 실측으로 틀림. 보유 중간재 없는 입력 2000건에서 ILP 평균 0.27ms(휴리스틱 0.75ms), p99 0.82ms(8.20ms). 휴리스틱은 34% 입력에서 최적해보다 낮음. 수확 계산기 전체는 p50 31ms→57ms로 느려지지만 최악은 857ms→465ms로 줄어듦 |
| 중간재 목록을 `MASTER_DATA`에서 바로 생성 | 이름의 출처가 하나가 됨 | `MASTER_DATA`의 1성 정수 순서(수호·파동·생명·부식·혼란)가 화면 순서와 다름. T1 붙여넣기가 숫자 15개를 목록 순서대로 대응시키므로 순서가 깨짐. 순서를 정한 목록을 `lib/data/fisher.ts`에 두고 `CraftingItemName` 타입으로 검사함 |
| 공용 타입·`simulatePlan`을 휴리스틱 파일에 두고 다시 export | 바꿀 import가 적음 | ILP와 수확 계산기도 쓰는 공용 코드가 휴리스틱 파일에 의존하게 되고, 휴리스틱을 지우면 갈 곳이 없어짐 |
| 제작 시간 계산·`fmtQty`도 하나로 합침 | 중복이 더 줄어듦 | 규칙이 서로 달라 합치면 스태미나 계산기의 시간이나 결과 화면 표기가 바뀜. 어느 규칙이 맞는지 정한 뒤 따로 한다 |
| 휴리스틱 검증용 벤치 스크립트 유지 | 휴리스틱을 다시 다듬을 수 있음 | 비교할 현재 휴리스틱이 없어짐. 고정 복사본(`scripts/bench/baseline`)과 ILP를 비교하는 `accuracy-vs-ilp`, `bench-scale`만 남김 |

## 3. 어떻게 확인하나

- 예상 결과 (시작 전에 적기): `lib`로 로직 옮겨짐, localStorage 상수 사용, `useLocalStorage` 사용 통일
- 확인 방법 (명령, 테스트, 직접 눌러 볼 것):
  - `npx tsc --noEmit -p .` (`scripts/bench` 포함), 커밋마다 단독으로 통과하는지
  - `npx tsc --noEmit -p . --noUnusedLocals --noUnusedParameters`에서 `fisher/calculator` 경고 0개
  - `npx jest` 전체 통과 (105개)
  - summary 계산 이동: 이동 전 코드를 떼어 낸 임시 테스트로 무작위 입력 300건(희석액·보유 중간재·레시피 선택·시간 단축 포함)의 결과가 같은지 대조
  - UI 중복 정리: 이전 컴포넌트와 서버 렌더 HTML 비교. 결과 화면은 무작위 60건 × 표기 설정 2가지 × 탭 2개(상세 목록, 타임라인), 계산기 화면은 첫 렌더
  - `ITEM_ORDER`를 데이터에서 만든 값이 기존 39개 항목과 같은지
  - 직접 눌러 볼 것:
    - `/fisher/calculator`: T1/T2 입력, 초기화·저장·불러오기, 접었을 때 요약, T1 붙여넣기, 결과 상세 목록과 타임라인, 이미지 저장·복사, 공유 링크 생성과 불러오기
    - `/fisher/stamina`, `/fisher/harvest`, `/fisher/revenue`: 연금 수익과 추천·배분 결과가 정상적으로 나오는지

## 4. 영향받는 곳

- 바뀌는 파일/모듈:
  - `features/(fisher)/fisher/calculator` 전체 (hooks, lib, ui)
    - 추가: `lib/seafood-plan.ts`, `lib/summarize-craft-plan.ts`, `ui/intermediate-inventory-section.tsx`, `ui/element-image.ts`
    - 삭제: `lib/calculate-seafood-profit.ts`
  - `lib/data/fisher.ts` (`T1_GROUPS`, `T2_GROUPS`, `T1_ITEMS`, `T2_ITEMS`, `RECIPE_BY_ID` 추가)
  - `features/(fisher)/fisher/harvest/lib/calculate-harvest.ts`, `revenue/hooks/use-revenue-calculator.ts`, `stamina/lib/recommend-experts.ts`, `stamina/ui/stamina-calc-client.tsx` (ILP로 교체)
  - `scripts/bench` (import 경로 변경, 휴리스틱 검증 스크립트 4개 삭제, `impls.ts`는 `baseline`만)
- 같이 깨질 수 있는 곳:
  - 수확·수익·스태미나 계산기의 연금 수익 숫자가 바뀐다. 의도한 변경이고 공지 여부는 따로 정한다
  - 연금 계산기는 연금 시세 스킬 레벨을 계산할 때가 아니라 페이지가 열릴 때 읽는다. 페이지를 연 채 다른 탭에서 레벨을 바꾸면 새로고침 전까지 이전 값으로 계산한다
  - localStorage 키와 저장 형식은 바뀌지 않아 기존에 저장한 입력값·설정은 그대로 읽힌다
- 되돌리는 방법: PR의 커밋을 `git revert`한다. DB 마이그레이션이나 저장 형식 변경이 없어 코드만 되돌리면 된다.

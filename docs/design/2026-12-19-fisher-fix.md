# 연금 계산기 코드 리팩토링

날짜: 2026-12-19
관련 이슈/PR: #103

## 1. 무엇을 바꾸나, 왜 바꾸나

- 지금 문제:
  - `engine` 에 대하여 확인하는 코드가 남아있다.
  - 같은 로직이 중복됨. `getItemTimeSec` `formatTime` `ftmQty` `TIER_CONFIG` 보유 중간재 차감 루프
  - localStorage 다루는 방식이 섞여있다.
  - 하드코딩된 중간재 이름 통일
  -  `summary.tsx`의 `useMemo` 안에 재료·시간 집계가 들어 있음
  -  수확·수익·스태미나 계산기는 기존 휴리스틱 엔진 씀
  - 안 쓰는 import·함수·필드와 UI 중복
- 바꾸고 나면:
  - 해양 계산기 전체가 ilp 계산기를 사용
  - 파일 쓰임새별로 분리
  -  `lib/data/fisher.ts` 에 기본 값들 넣어둠
  - localStorage는 `STORAGE_KEYS` 상수와 `useLocalStorage`로만 다룸
  - 수확·수익·스태미나의 연금 수익은 ILP 결과로 바뀐다.
- 이번에 하지 않는 것:
  - 동작이 달라서 합치지 않는 중복
  - 검토 중 찾은 동작 버그가 있지만 허용범위안쪽



## 2. 고려한 다른 방법과 버린 이유

휴리스틱을 수확·수익·스태미나용으로 유지 - ILP가 속도와 정확도면에서 우위

## 3. 어떻게 확인하나

- 예상 결과 (시작 전에 적기): `lib`로 로직 옮겨짐, localStorage 상수 사용, `useLocalStorage` 사용 통일
- 확인 방법 (명령, 테스트, 직접 눌러 볼 것):`npx jest` 전체 통과 (105개) 로컬 확인 완료

## 4. 영향받는 곳

- 바뀌는 파일/모듈:
  - `features/(fisher)/fisher/calculator` 전체 (hooks, lib, ui)
    - 추가: `lib/seafood-plan.ts`, `lib/summarize-craft-plan.ts`, `ui/intermediate-inventory-section.tsx`, `ui/element-image.ts`
    - 삭제: `lib/calculate-seafood-profit.ts`
  - `lib/data/fisher.ts` (`T1_GROUPS`, `T2_GROUPS`, `T1_ITEMS`, `T2_ITEMS`, `RECIPE_BY_ID` 추가)
  - `features/(fisher)/fisher/harvest/lib/calculate-harvest.ts`, `revenue/hooks/use-revenue-calculator.ts`, `stamina/lib/recommend-experts.ts`, `stamina/ui/stamina-calc-client.tsx` (ILP로 교체)
  - `scripts/bench` 
- 같이 깨질 수 있는 곳:
  - 수확·수익·스태미나 계산기의 연금 수익 숫자가 바뀐다. 의도한 변경이고 공지 여부는 따로 정한다
  - 연금 계산기는 연금 시세 스킬 레벨을 계산할 때가 아니라 페이지가 열릴 때 읽는다. 페이지를 연 채 다른 탭에서 레벨을 바꾸면 새로고침 전까지 이전 값으로 계산한다
  - localStorage 키와 저장 형식은 바뀌지 않아 기존에 저장한 입력값·설정은 그대로 읽힌다
- 되돌리는 방법: `git revert`
# &lt;번들 줄이기&gt;

1. 번들 크기 측정
2. 무거운 라이브러리가 실리는 페이지

- `javascript-lp-solver`: 4개 페이지
- `recharts + driver.js`
- `framer-motion`
- `html-to-image`: 수익 계산 페이지 등 8곳

## 1. 무엇을 바꾸나, 왜 바꾸나

- 지금 문제: 브라우저 성능 저하/데이터 사용량 증가/로딩시간 증가,  공통 레이아웃 서버/클라이언트 코드 혼용, `react-dom`과 `sentry` 
  - `sentry replay` 끄기
  - 각인석페이지에서 클릭시 나오는 그래프 부분 관련 기능제거
  - `Amplitude SDK` 지연 로딩
- 바꾸고 나면: 초기 로딩시간이 빨라진다.
- 이번에 하지 않는 것:
  - `javascript-lp-solver` 비동기 호출 (해양 4개 페이지 전용, 렌더 중 동기 호출 5곳을 바꿔야 함)
  - `supabase` 지연 로딩
  - Sentry tracing 제거 (`bundleSizeOptimizations.excludeTracing`은 webpack 전용, Turbopack에서 동작하지 않음)
  - 공통 레이아웃을 서버 컴포넌트로 옮기기

## 2. 고려한 다른 방법과 버린 이유

- `javascript-lp-solver` 렌더 중 비동기 호출
  - 4개 페이지에서만 쓰고 비동기로 바꾸었을때도 똑같이 받아야해서 이점이 적다.
- `supabase`를 첫 로드 JS에서 빼기
  - `supabase`를 쓰는 페이지가 많고, 로그인 사용자가 대부분이며 `React Query`로 데이터를 캐시하기 때문에 재방문은 빠른 상태이다.
- 각인석페이지의 그래프 부분만 파일로 떼어`next/dynamic`으로 열 때 불러오기
  - 클릭시 나오는 그래프 부분은 기능 제거 하기로함.
- 루트 레이아웃에서 서버가 유저를 조회(동적 렌더링)
  - 46개 페이지가 정적(○)에서 동적(ƒ)으로 바뀌고, 헤더가 client 컴포넌트라 번들은 거의 줄지 않는다.
- Sentry Replay 지연 로딩(`lazyLoadIntegration`)
  - 나는 여기서 Replay 끄기를 선택해버려
- Amplitude를 바로 `import()`
  - 측정 결과 `/` TBT가 늘어서 `requestIdleCallback` 이후 불러오기로 바꿈.



## 3. 어떻게 확인하나

- 예상 결과: 번들 크기가 줄어든다. `javascript-lp-solver` 필요한 곳만 비동기 호출. 공통 레이아웃 서버/클라이언트 코드 분리
- 확인 방법: 
  - `npm run build`
  - `npx tsx scripts/bench/bundle/run.ts record <단계명>`
  - `npx tsx scripts/bench/bundle/run.ts report`
  - `scripts/bench/results/bundle/<단계명>.json`
  - `scripts/bench/results/bundle/summary.md`



## 4. 결과와 이해

- 바뀐 코드가 어떻게 동작하나:
  - `6c48137` `sentry.client.config.ts`에서 `replayIntegration()`과 리플레이 샘플링 설정 삭제. 에러 수집과 tracing은 유지.
  - `5c516ba` 각인석 시세 상세 다이얼로그(그래프 포함)와 `recharts`·`shared/ui/chart.tsx`·시세 기록 조회 삭제, 카드 보기 삭제, 카드 클릭 시 오른쪽 비용 카드에 반영, `SOUL_CONTRACT_PRICE` 추가.
  - `12d699c` `lib/analytics/amplitude.ts`가 SDK를 `requestIdleCallback`(최대 3초) 이후 `import()`로 불러옴. 그 전 호출은 같은 promise에 걸려 순서대로 실행.
  - `bd00211` 측정 스크립트에 전송 바이트(`total-byte-weight`)·JS 실행 시간(`bootup-time`)·커밋 상태 경고 추가, 4단계를 각 커밋의 worktree에서 다시 측정.
- 측정 결과 (`scripts/bench/results/bundle/summary.md`, 로컬 `next start`, Lighthouse 모바일 5회 중앙값)


| 단계                  | 공통 JS gzip                   | 전송 KB           | JS 실행 시간                           |
| ------------------- | ---------------------------- | --------------- | ---------------------------------- |
| sentry-replay-off   | 436 → 397 (-39)              | 모든 페이지 -38\~-40 | 4개 페이지 -112\~-374ms                |
| inscription-cleanup | 변화 없음 (사냥 시세 페이지만 541 → 438) | 사냥 시세 페이지 -105  | 사냥 시세 페이지 -425ms, TBT 866 → 339ms  |
| amplitude-lazy      | 397 → 340 (-57)              | +3\~+4 (변화 없음)  | 페이지마다 증감 섞임, `/` LCP 4216 → 4063ms |


- Next.js 16은 `next build` 출력에서 First Load JS를 보여 주지 않는다. `.next/diagnostics/route-bundle-stats.json`을 읽어 계산했다.참고

- [https://cho-sim-developer.tistory.com/76](https://cho-sim-developer.tistory.com/76)
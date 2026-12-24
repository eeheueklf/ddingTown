---
name: verify
description: 코드를 바꾼 뒤 결과를 스스로 확인한다. 기능 추가·버그 수정·리팩터링을 마치고 완료를 보고하거나 커밋·PR을 만들기 전에 쓴다.
---

아래를 순서대로 한다. 실패하면 출력을 보고 고친 뒤 그 단계를 다시 실행한다. 실행하지 못한 단계는 이유와 함께 보고한다.

## 준비

- `node_modules/.bin`에 `next`, `jest`, `eslint`, `tsc`가 있어야 한다. 없으면 `npm ci --legacy-peer-deps`. 새 워크트리는 설치가 진행 중일 수 있으니 먼저 확인한다.
- 환경 변수는 `.env.local`에서 읽는다. 없으면 `.github/workflows/ci.yml`의 `env` 값(플레이스홀더)을 셸에 넣는다. 이때 Supabase 데이터는 불러오지 못한다.

## 1. 정적 검사와 테스트

서로 독립적이라 동시에 돌려도 된다.

| 명령 | 언제 | 성공 |
|---|---|---|
| `npm run typecheck` | 항상 | 종료 코드 0, `error TS` 없음 |
| `npm run lint -- --max-warnings 479` | 항상 | 종료 코드 0, `0 errors` (기존 경고는 있음. 479는 CI 기준) |
| `npm test` | `lib/` 등 계산 로직을 바꿨을 때 | 종료 코드 0, `Tests: … passed`, `failed` 없음 (1~2분) |

## 2. 빌드

`npm run build` — 종료 코드 0, 마지막에 라우트 목록이 나온다. 타입 오류는 빌드에서 무시되므로(`ignoreBuildErrors`) 1의 타입체크를 대신하지 못한다.

## 3. 화면

1. `npm run dev`를 백그라운드로 실행한다. 성공: `Ready in …`이 나온다.
2. 주소는 출력의 `Local:` 줄을 쓴다. 기본은 `http://localhost:3000`이고, 사용 중이면 다른 포트로 뜬다.
3. 바꾼 코드를 쓰는 화면을 브라우저로 연다. 전체 메뉴 경로는 `lib/config/menu.ts`의 `href`에 있다. 공용 코드(`shared/`, `lib/`)를 바꿨으면 사용처를 찾아 그 화면들을 연다.

   | 영역 | 대표 경로 |
   |---|---|
   | 홈 | `/`, `/home/hof`, `/settings` |
   | 채광 | `/miner/setting`, `/miner/gem`, `/miner/revenue` |
   | 재배 | `/farmer/setting`, `/farmer/seed`, `/farmer/revenue` |
   | 해양 | `/fisher/calculator`, `/fisher/craft`, `/fisher/revenue` |
   | 사냥 | `/hunter/setting`, `/hunter/guide`, `/hunter/revenue` |

   성공: HTTP 200이고, 오류 오버레이가 없고, 콘솔에 새 오류가 없다. 플레이스홀더 환경에서는 Supabase 요청 실패와 `/img/…` 404가 원래 나온다.
4. 바꾼 동작을 직접 해 본다(입력 변경, 버튼 클릭). 성공: 결과가 요청한 대로 바뀐다. UI를 바꿨으면 모바일 폭과 다크 모드도 본다.
5. 직접 띄운 개발 서버만 종료한다.

## 4. 마무리

`git status --short` — 성공: 의도한 파일만 나온다. `next dev`가 만든 `AGENTS.md`는 커밋하지 않는다.

실행한 명령, 결과 요약, 확인하지 못한 것을 보고한다.

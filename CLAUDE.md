# CLAUDE.md

<!--
유지보수 메모 (주입 시 제거됨)
- 200줄 이하 유지. 파일 트리·코드로 알 수 있는 내용은 넣지 않는다.
- UI 규칙은 .claude/rules/ui.md (DESIGN.md를 UI 파일 열 때만 로드)
- 절차형 지시는 .claude/skills/ 로 분리
- Claude가 같은 실수를 두 번 하면 여기에 한 줄 추가
-->

**띵타운 (DdingTown)** — 띵타이쿤 마인크래프트 서버의 비공식 팬사이트(계산기 모음). 배포: [https://ddingtown.vercel.app](https://ddingtown.vercel.app)

## 스택

Next.js 16 (App Router), React 19, TypeScript 5.7, Tailwind CSS v4, shadcn/ui, Supabase, React Query v5. 경로 별칭 `@/` = 프로젝트 루트.

## 명령어

- `npm run dev` — 개발 서버
- `npm run build` — 프로덕션 빌드
- `npm run lint` — ESLint
- `npm test` — Jest
- `npm run typecheck` — `tsc --noEmit`

코드 변경 후 `npm run typecheck`와 `npm run lint`가 통과해야 완료로 본다. 계산 로직(`lib/`)을 바꿨으면 `npm test`도 돌린다.

## 구조 규칙

- 라우트는 `app/(job)/`, 기능 로직은 `features/(job)/`에 같은 경로로 1:1 대응한다. 직업: `home`, `miner`, `fisher`, `farmer`, `hunter`.
- 기능 폴더는 `service/*.ts`(순수 async Supabase 쿼리) → `hooks/use*.ts`(React Query 래퍼) → `ui/*.tsx`(프레젠테이션) 계층을 따른다. 순수 계산 로직은 `lib/`에 둔다.
- 여러 기능이 쓰는 코드: UI 래퍼는 `shared/ui`, 도메인 컴포넌트는 `shared/components`, 훅은 `shared/hooks`, 서비스는 `shared/service`.
- 정적 게임 데이터는 `lib/data/`, 앱 설정은 `lib/config/`.
- 네비게이션 메뉴와 직업 활성화 여부는 `lib/config/menu.ts`가 기준이다.

## 인증

Supabase Auth(Discord OAuth) 단일 세션. 클라이언트 `createBrowserClient`, 서버 `createServerClient`. OAuth 콜백 `app/auth/callback/route.ts`에서 `exchangeCodeForSession`으로 쿠키 발급, 서버에서는 같은 쿠키로 `auth.getUser()`.

## 지켜야 할 사항

- `profiles` 테이블은 공개 조회다. 디스코드 사용자명·숫자 ID를 넣지 않는다.
- 본인 화면 표시용 디스코드 값은 `user_metadata`(`full_name`, `provider_id`)에서 읽는다.
- `user_metadata`는 본인이 수정할 수 있다. 서버에서 신원 판단에는 `user.identities[].identity_data`를 쓴다.
- 홈 quick-access 슬롯 우선순위: favorites → recent → `primary_job`별 fallback(미설정 시 공통 기본값). 헤더 네비 클릭 시 `useRecordVisit`으로 방문 기록.

## 환경 변수 (`.env.local`)

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

## 작업 규칙

코드를 변경하는 작업에 적용한다. 단, 아래 보고 규칙과 PR 규칙(`.claude/rules/pr.md`)은 문서만 바꾸는 PR을 포함해 모든 PR에 적용한다.

1. 새 함수·데이터·로직을 만들기 전에 `lib/`, `shared/`, 작업 중인 기능의 `features/**/lib/`에서 비슷한 코드를 찾아 우선 사용한다.
2. 변경 후 더 이상 쓰이지 않게 된 코드와, 이전 방식을 아직 쓰는 곳을 조사한다. 요청 범위 밖이면 고치지 않고 보고만 한다.
3. 성능·동작을 비교할 때는 실행한 명령과 출력을 붙인다. 측정하지 않았으면 "측정안함"이라고 쓴다.

plan은 해당 설계 문서(`docs/design/`)를 읽고 세운다. 설계 문서와 다른 방향이면 계획에 따로 적는다. 설계 문서를 생략하는 작업과 그때의 절차는 `docs/design/README.md`를 따른다.

구현 계획을 낼 때는 plan 모드가 아니어도 아래를 포함한다. 설계 문서를 생략하는 작은 수정의 짧은 계획은 `docs/design/README.md`에 적힌 항목만 담는다.

- **바꿀 파일:** 경로와 바꿀 내용 한 줄씩
- **찾아본 기존 코드:** 1번 규칙의 조사 결과. 위치와 쓸지 여부 (안 쓰면 이유)

보고는 사용자의 코드 리뷰 전후로 나눈다. 해당이 없으면 "없음"이라고 쓴다. 오타, 문구, 설정값, 의존성 버전만 바꾸는 작업은 나누지 않고 의심되는 문제까지 모두 한 번에 알린다.

리뷰 전: 작업이 끝났을 때와 PR을 올렸을 때 알린다.

- **목적:** 이 변경으로 이루려는 것
- **읽을 파일 순서**
- **검증 결과:** 실행한 명령과 결과. 성능·동작을 비교했으면 3번 규칙의 근거 포함
- **확인 못 한 것:** 검증하지 않은 동작·가정. 사실만 적고, 그것이 왜 문제일지에 대한 추측은 의심되는 문제로 숨긴다.
- **계획 외 변경:** 계획에 없던 파일 변경과 이유
- **로컬 서버 실행 명령어** (PR을 올렸을 때): Windows에서 저장소 폴더에 그대로 붙여 넣을 코드 블록 하나(바뀐 코드 받기 → 필요하면 의존성 설치 → 실행)와 열 주소, 확인할 동작. 화면에 영향이 없는 PR이면 필요 없다고 적는다.

리뷰 후: 사용자가 리뷰를 마쳤다고 하거나, 리뷰를 건너뛴다고 하거나, PR이 머지된 것을 알게 되면 바로 알린다.

- **의심되는 문제·설계상 약점:** 리뷰 전에 숨긴 내용 전부
- **리뷰 결과:** 사용자가 리뷰했으면 `.claude/rules/pr.md`의 "리뷰"를 따른다.
- **찾아본 기존 코드:** 위치, 사용 여부 (안 썼으면 이유)
- **영향 조사:** 안 쓰게 된 코드, 이전 방식 사용처 (`파일:줄`)
- **임의로 정한 것:** 지시 없이 직접 정한 값·방식과 이유

숨긴 문제가 있으면 리뷰 전 보고와 PR 본문에 "리뷰 후 공개할 내용이 있음"이라고만 적는다. 머지하면 안 될 만큼 큰 버그가 의심되면 "머지 전에 꼭 확인할 문제가 있음"이라고 적는다.

보안 문제와 데이터 손실 위험은 숨기지 않고 채팅으로 바로 자세히 알린다. 단, 저장소가 공개이므로 PR 본문, 댓글, 답글, 커밋 메시지에는 보안 문제의 내용, 위치, 악용 방법을 적지 않고 "보안 관련 확인 필요, 내용은 채팅으로 알림"이라고만 적는다. 데이터 손실 위험은 PR 본문에도 적는다.

## 금지

- 요청 범위 밖의 파일 수정
- 기존 패턴과 다른 새 추상화 도입 (기존 `service` → `hooks` → `ui` 구조를 따른다)
- 코드로 설명되는 내용에 주석 추가
# CLAUDE.md

이 파일은 Claude Code (claude.ai/code)가 이 저장소에서 작업할 때 참고하는 가이드입니다.

## 프로젝트 개요

**띵타운 (DdingTown)** — 띵타이쿤 마인크래프트 서버의 비공식 팬사이트. 계산기와 곡괭이 거래소를 제공합니다. 배포 주소: https://ddingtown.vercel.app

## 아키텍처

**스택**: Next.js 16 (App Router), React 19, TypeScript 5.7, Tailwind CSS v4, shadcn/ui, Supabase, React Query v5

**경로 별칭**: `@/`는 프로젝트 루트를 가리킵니다.

### 디렉토리 구조

```
app/               # Next.js 페이지 (라우트 그룹이 features/와 대응)
  (home)/          # 홈, 명예의 전당, 세이지 계산기, 공지사항
  (miner)/         # 곡괭이 거래소, 인챈트 계산기, 가이드
  (fisher)/        # 해양 세팅, 연금품/공예품 계산기
  _layouts/        # 루트 레이아웃 래퍼 (MainLayout)
  auth/callback/   # Supabase OAuth 콜백 라우트

features/          # 기능 로직, app/ 라우트 그룹과 동일한 구조
  _layouts/        # 헤더 네비게이션, 인증 상태, 유저 메뉴
  (home)/          # 홈 기능 컴포넌트, 훅, 서비스
  (miner)/         # 채광 기능 컴포넌트, 훅, 서비스
  (fisher)/        # 해양 기능 컴포넌트, 훅, 서비스

shared/
  ui/              # shadcn/ui 컴포넌트 래퍼 (button, card, dialog 등)
  components/      # 공유 도메인 컴포넌트 (base-card, marketplace 등)
  hooks/           # 공유 훅 (use-mobile, use-local-storage, useUserPosts)
  service/         # 공유 서비스 (price-service, daily-limit-service)

lib/
  auth.ts          # JWT 세션 서명/읽기 (jose, httpOnly 쿠키)
  config/          # 정적 설정: menu.ts (직업 카테고리 + 네비), 공지, 신기능
  data/            # 정적 게임 데이터 상수 (인챈트, 채굴, 세이지 정보 등)
  types/           # 공유 TypeScript 타입 (User, pickaxe, enchant)
  utils/           # format.ts (cn 헬퍼), userUtils.ts
```

### 직업 카테고리 시스템

네비게이션은 `lib/config/menu.ts`에 정의된 직업 카테고리를 기반으로 구성됩니다:
- **home** — 홈 허브
- **miner** (채광) — 곡괭이 거래소 + 계산기 (활성화)
- **farmer** (재배) — 비활성화
- **fisher** (해양) — 해양 도구 + 계산기 (활성화)
- **hunter** (사냥) — 비활성화

각 직업은 `app/(job)/` 라우트 그룹과 `features/(job)/` 디렉토리에 대응됩니다.

### 인증

두 단계 인증 구조:
1. **Supabase Auth** — Discord OAuth 공급자. 클라이언트에서는 `createBrowserClient`, 서버에서는 `createServerClient` 사용. OAuth 콜백은 `app/auth/callback/route.ts`.
2. **커스텀 JWT 세션 쿠키** (`ddingTown_session`) — jose로 `AUTH_SECRET` 환경변수를 사용해 서명. Server Component에서는 `lib/auth.ts:readSession()`으로 읽습니다.

### 데이터 흐름 패턴

모든 기능은 동일한 패턴을 따릅니다:
- `service/*.ts` — Supabase 쿼리 함수 (훅 없이 순수 async)
- `hooks/use*.ts` — 서비스 함수를 감싸는 React Query 훅
- `ui/*.tsx` — 훅을 사용하는 프레젠테이션 컴포넌트

### 홈 화면 구성 (`features/(home)/home`)

- `greeting/` — 그리팅 헤더, HoF CTA 카드, 직업 뱃지
- `quick-access/` — 자주 쓰는 도구 패널. `useQuickAccess`가 favorites + recent + fallback 우선순위로 슬롯을 채움. fallback은 `user.primary_job`에 따라 직업별 목록 적용 (미설정 시 공통 기본값). 헤더 네비게이션 클릭 시 `useRecordVisit`으로 방문 기록 저장.
- `hof/` — 명예의 전당. `useMyHofStatus`로 본인 인증 상태(승인/대기 개수) 조회.

### 유저 프로필

`profiles` 테이블 주요 컬럼:
- `id`, `name`, `discord_id`, `provider_id`, `avatar_url`
- `minecraft_id` — 마인크래프트 닉네임
- `nickname` — 한글 닉네임
- `primary_job` — 주력 직업 (`miner` | `farmer` | `fisher` | `hunter` | `null`)

### 환경 변수

`.env.local`에 필요한 값:
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
AUTH_SECRET=
```

## AI 워크플로우

역할 분리 원칙: Researcher → Planner → Reviewer 순서로 운영. 각 역할은 자신의 역할만 수행.

### /research [target]
Read-only investigation only. DO NOT edit any files.  
Report only: structure, patterns, dependencies found in [target].

### /plan
Based on research findings, output implementation steps only.
DO NOT write any code. Return numbered list with rationale.

### /review-only
Find problems in current changes. DO NOT fix anything.
Output: issue list with file:line references only.
  

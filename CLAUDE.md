# CLAUDE.md

이 파일은 Claude Code (claude.ai/code)가 이 저장소에서 작업할 때 참고하는 가이드입니다.

UI 작업 전에는 루트의 `DESIGN.md`를 먼저 읽습니다.

## 프로젝트 개요

**띵타운 (DdingTown)** — 띵타이쿤 마인크래프트 서버의 비공식 팬사이트. 계산기를 제공합니다. 배포 주소: https://ddingtown.vercel.app

## 아키텍처

**스택**: Next.js 16 (App Router), React 19, TypeScript 5.7, Tailwind CSS v4, shadcn/ui, Supabase, React Query v5

**경로 별칭**: `@/`는 프로젝트 루트를 가리킵니다.

### 디렉토리 구조

```
app/               # Next.js 페이지 (라우트 그룹이 features/와 대응)
  (home)/          # 홈, 명예의 전당, 공지사항, 신기능
    (admin)/       # 관리자 전용 (인증 심사, 개인정보처리방침)
    home/          # 홈, hof, notice, whats-new
    home/calculator/           # 세이지 계산기 (fee, seafood-sales 서브페이지)
    home/revenue/              # 수익 계산기
    profile/[id]/  # 유저 프로필 페이지
    profile/settings/          # 프로필 설정
    settings/      # 앱 설정
  (miner)/         # 채광 관련 전체 페이지
    miner/calculator/          # 채광 계산기
    miner/craft/               # 제작 계산기
    miner/enchant/             # 인챈트 계산기
    miner/gem/                 # 보석 거래소
    miner/gem/product/         # 보석 가공품
    miner/guide/               # 채광 가이드
    miner/info/                # 채광 정보
    miner/inscription/         # 각인 설정
    miner/lifestone/           # 생명석 계산기
    miner/revenue/             # 채광 수익 계산기
    miner/setting/             # 채광 세팅
  (fisher)/        # 해양 관련 전체 페이지
    fisher/boat-fishing/       # 배 낚시 계산기
    fisher/calculator/         # 연금 계산기 (full)
    fisher/calculator/info/    # 연금 정보
    fisher/craft/              # 공예품 계산기
    fisher/craft/price/        # 공예품 시세
    fisher/harvest/            # 수확 계산기
    fisher/inscription/        # 각인 설정
    fisher/revenue/            # 해양 수익 계산기
    fisher/setting/            # 해양 세팅
    fisher/stamina/            # 스태미나 계산기
  (farmer)/        # 재배 관련 전체 페이지
    farmer/barista/            # 바리스타 계산기
    farmer/guide/              # 재배 가이드
    farmer/inscription/        # 각인 설정
    farmer/revenue/            # 재배 수익 계산기
    farmer/seed/               # 씨앗 계산기
    farmer/seed/price/         # 씨앗 시세
    farmer/setting/            # 재배 세팅
  (hunter)/        # 사냥 관련 전체 페이지
    hunter/guide/              # 사냥 가이드
    hunter/inscription/        # 각인 설정
    hunter/setting/            # 사냥 세팅
  _layouts/        # 루트 레이아웃 래퍼 (MainLayout)
  api/notices/     # 공지사항 API 라우트
  auth/callback/   # Supabase OAuth 콜백 라우트

features/          # 기능 로직, app/ 라우트 그룹과 동일한 구조
  _layouts/        # 헤더 네비게이션, 인증 상태, 유저 메뉴
  (home)/
    admin/verify/  # 관리자 인증 심사 UI
    auth/          # 프로필 카드, 설정 UI, 목표 훅
    home/          # 홈 화면 구성 요소
      calculator/  # 세이지 계산기 UI
      hof/         # 명예의 전당 (hooks, service, ui)
      notice/      # 공지사항 UI
      quick-access/# 빠른 접근 패널
      revenue/     # 수익 계산기 UI
      whats-new/   # 신기능 소개 UI
    profile/       # 유저 프로필 페이지 (hooks, service, ui)
    settings/      # 앱 설정 UI
  (miner)/
    miner/craft/       # 제작 계산기 (hooks, ui)
    miner/enchant/     # 인챈트 계산기 (hooks, service, ui)
    miner/gem/         # 보석 거래소 (hooks, service, ui)
    miner/gem/product/ # 보석 가공품 (hooks, ui)
    miner/guide/       # 채광 가이드 (hooks, service, ui)
    miner/info/        # 채광 정보 UI
    miner/inscription/ # 각인 설정 UI
    miner/lifestone/   # 생명석 계산기 (hooks, service, ui)
    miner/revenue/     # 채광 수익 계산기 (hooks, lib, ui)
    miner/setting/     # 채광 세팅 (hooks, ui)
  (fisher)/
    fisher/boat-fishing/     # 배 낚시 계산기 (lib, ui)
    fisher/calculator/       # 연금 계산기 (hooks, lib, ui)
    fisher/craft/            # 공예품 계산기 (hooks, ui)
    fisher/craft/price/      # 공예품 시세 (hooks, service, ui)
    fisher/harvest/          # 수확 계산기 (lib, ui)
    fisher/inscription/      # 각인 설정 UI
    fisher/revenue/          # 해양 수익 계산기 (hooks, lib, ui)
    fisher/setting/          # 해양 세팅 (hooks, service, ui)
    fisher/stamina/          # 스태미나 계산기 (lib, ui)
  (farmer)/
    farmer/barista/    # 바리스타 계산기 UI
    farmer/guide/      # 재배 가이드 (hooks, service, ui)
    farmer/inscription/# 각인 설정 UI
    farmer/revenue/    # 재배 수익 계산기 (hooks, lib, ui)
    farmer/seed/       # 씨앗 계산기 UI
    farmer/seed/price/ # 씨앗 시세 (hooks, service, ui)
    farmer/setting/    # 재배 세팅 (hooks, service, ui)
  (hunter)/
    hunter/calculator/ # 사냥 계산기 UI
    hunter/guide/      # 사냥 가이드 (hooks, lib, ui)
    hunter/inscription/# 각인 설정 UI
    hunter/setting/    # 사냥 세팅 (hooks, service, ui)

shared/
  ui/              # shadcn/ui 컴포넌트 래퍼 (button, card, dialog 등)
  components/      # 공유 도메인 컴포넌트 (skill-node, minecraft-preview 등)
  hooks/           # 공유 훅 (use-mobile, use-local-storage, use-game-prices, useUserPosts)
  service/         # 공유 서비스 (price-service, daily-limit-service, job-config-service)

lib/
  config/          # menu.ts, notice.ts, whats-new.ts, quick-access.ts, contributors.ts, storage-keys.ts
  data/            # 직업별 정적 게임 데이터 (miner, fisher, farmer, hunter, enchant, inscription 등)
  types/           # 공유 TypeScript 타입 (User, pickaxe, enchant)
  utils/           # format.ts (cn 헬퍼), userUtils.ts
```

### 직업 카테고리 시스템

네비게이션은 `lib/config/menu.ts`에 정의된 직업 카테고리를 기반으로 구성됩니다:
- **home** — 홈 허브
- **miner** (채광) — 인챈트/보석/채광/생명석/수익 계산기, 가이드 (활성화)
- **farmer** (재배) — 바리스타/씨앗/수익 계산기, 재배 세팅, 가이드, 각인 (라우트 존재, 네비 비활성화)
- **fisher** (해양) — 연금/공예품/수확/스태미나/수익 계산기, 세팅 (활성화)
- **hunter** (사냥) — 사냥 계산기, 가이드, 세팅, 각인 (라우트 존재, 네비 비활성화)

각 직업은 `app/(job)/` 라우트 그룹과 `features/(job)/` 디렉토리에 대응됩니다.

### 인증

Supabase Auth(Discord OAuth) 단일 세션. 클라이언트에서는 `createBrowserClient`, 서버에서는 `createServerClient`를 사용하며, OAuth 콜백은 `app/auth/callback/route.ts`에서 `exchangeCodeForSession`으로 Supabase 쿠키를 발급합니다. 서버 라우트/컴포넌트에서도 동일 쿠키를 `createServerClient`로 읽어 `auth.getUser()`로 인증합니다.

### 데이터 흐름 패턴

모든 기능은 동일한 패턴을 따릅니다:
- `service/*.ts` — Supabase 쿼리 함수 (훅 없이 순수 async)
- `hooks/use*.ts` — 서비스 함수를 감싸는 React Query 훅
- `ui/*.tsx` — 훅을 사용하는 프레젠테이션 컴포넌트

### 홈 화면 구성 (`features/(home)/home`)

- `quick-access/` — 자주 쓰는 도구 패널. `useQuickAccess`가 favorites + recent + fallback 우선순위로 슬롯을 채움. fallback은 `user.primary_job`에 따라 직업별 목록 적용 (미설정 시 공통 기본값). 헤더 네비게이션 클릭 시 `useRecordVisit`으로 방문 기록 저장.
- `hof/` — 명예의 전당. `useMyHofStatus`로 본인 인증 상태(승인/대기 개수) 조회.
- `whats-new/` — 신기능 소개 UI.
- `calculator/` — 세이지 계산기 UI (강화 계산, 세이지 정보).
- `notice/` — 공지사항 UI.

### 유저 프로필

`profiles` 테이블 주요 컬럼:
- `id`, `name`, `avatar_url`
- `minecraft_id` — 마인크래프트 닉네임
- `nickname` — 한글 닉네임
- `primary_job` — 주력 직업 (`miner` | `farmer` | `fisher` | `hunter` | `null`)
- 디스코드 사용자명·숫자 ID는 `profiles`에 두지 않는다(테이블이 공개 조회라서). 화면 표시용 본인 값은 `auth.getUser()`의 `user_metadata`(`full_name`, `provider_id`)에서 읽는다. `user_metadata`는 본인이 바꿀 수 있으므로, 서버에서 신원으로 쓸 때는 `user.identities`의 `identity_data`를 읽는다.

### 환경 변수

`.env.local`에 필요한 값:
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

## AI 워크플로우


## 절대 금지
- 요청하지 않은 파일 수정
- 기존 패턴과 다른 새로운 추상화 도입
- 주석 추가 (코드로 설명 가능한 것)

역할 분리 원칙: Researcher → Planner → Reviewer 순서로 운영. 각 역할은 자신의 역할만 수행.

### /research [target]
Read-only investigation only. DO NOT edit any files.  
Report only: structure, patterns, dependencies found in [target].

출력 형식:
- 번호 목록
- 각 항목: `파일경로` — 한 줄 설명
- 500자 이내
- 코드 블록, 추천, 개선 제안 금지

### /plan
Based on research findings, output implementation steps only.
DO NOT write any code. Return numbered list with rationale.

출력 형식:
- 번호 목록 (구현 순서)
- 각 항목: 작업 내용 + 변경 파일 + 이유
- 리스크 항목은 `[RISK]` 접두어
- 코드 작성 금지

### /review-only
Find problems in current changes. DO NOT fix anything.
Output: issue list with file:line references only.

출력 형식:
```
[심각도: HIGH|MED|LOW] 파일경로:라인번호
문제: (한 줄)
이유: (한 줄)
```
- 수정 코드 제시 금지
- 개선 제안 금지 (문제만 나열)
- 문제 없으면 "이슈 없음" 한 줄로 종료
  

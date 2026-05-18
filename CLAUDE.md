# CLAUDE.md

이 파일은 Claude Code (claude.ai/code)가 이 저장소에서 작업할 때 참고하는 가이드입니다.

## 프로젝트 개요

**띵타운 (DdingTown)** — 띵타이쿤 마인크래프트 서버의 비공식 팬사이트. 계산기와 곡괭이 거래소를 제공합니다. 배포 주소: https://ddingtown.vercel.app

## 명령어

```bash
npm run dev      # 개발 서버 실행 (Next.js Turbopack)
npm run build    # 프로덕션 빌드
npm run start    # 프로덕션 서버 실행
npm run lint     # ESLint 검사
```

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

- `greeting/` — 그리팅 헤더, HoF CTA 카드, 직업 뱃지, `usePrimaryJob` (명시적 설정 vs 최근 방문 추론)
- `quick-access/` — 자주 쓰는 도구 패널. `useQuickAccess`가 favorites + recent + fallback 우선순위로 8개 노출. 헤더 네비게이션이 클릭 시 `useRecordVisit`으로 방문 기록 저장.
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

---

## 할 일
### 홈
- [ ] Quick Access 카드 이미지 채우기 (`/img/quick-access/*.png`)
- [ ] 각 직업 몇명인지 표시

### 해양 — 연금 계산기
- [ ] 0성 재료 표시 방식 결정 (괄호 표시 vs 별도 표시)
- [ ] 고정거래 구하기 (1성/2성/3성)
- [ ] 타이머 설정?
- [ ] 스태미나 다 쓰면 얼마 나오는지 (예상 시간, 어패류)
- [ ] 스태미나 추천 기능
- [ ] 스태미나 몇 쓰면 이득
- [ ] 매입 계산기
- [ ] 스태미나 I II 각 스태미나당 얻는 매출 표시

### 해양 — 공예
- [ ] 공예품 연계

### 채광
- [ ] 횃불 연속 타이머

### 기타
- [ ] 문의사항란 (문의 생기면)
- [ ] 스태미나: 내 지갑 지우고 관련 로직 삭제
- [ ] 현수막: 대검 최초 15강 탄생 → 해양 전문가 최초 15강 탄생으로 교체

---

## 완료된 일

### 홈 (최근)
- [x] **주 직업** 선택 (`profiles.primary_job` 컬럼) — 프로필 설정에서 변경 가능
- [x] **Quick Access 패널** — 헤더 네비 클릭 시 방문 기록 저장(`ddingTown_recent_tools`), 즐겨찾기(`ddingTown_favorite_tools`), 최근/즐겨찾기 8개 표시 + fallback
- [x] **Quick Access 주 직업 최적화** — 주 직업 설정에 따라 Quick Access의 도구(Fallback) 순서를 자동으로 맞춤 배치 (`useQuickAccess`)
- [x] **그리팅 헤더 + HoF CTA 카드** — 로그인/HoF 인증 상태별 메시지 분기 (`useMyHofStatus`)
- [x] **직업 자동 추론** — 명시적 `primary_job` 없을 때 최근 방문 기록으로 추론 → 자동 저장 (`usePrimaryJob`)

### 해양 — 스태미나 계산기
- [x] 스태미나 다 쓰면 얼마 나오는지 (예상 시간, 어패류)
- [x] 스태미나 추천 기능
- [x] 스태미나 계산기 UI 레이아웃, 명칭 및 가독성 다듬기

### 해양 — 연금 계산기 (기본)
- [x] 골드 계산 수정
- [x] 1티어 재료 밑에 필요 재료 표시
- [x] 부재료 부족분 채우기
- [x] 재료 세트 변환
- [x] 중간재료 사진 추가
- [x] 데이터 정리 (const)
- [x] 보유 어패류 로컬 저장
- [x] 추출액 제외 / 추출액만 필터
- [x] 연금시간 (예상시간) 표시
- [x] 굴소라문어미역성게 기준 순서
- [x] 탭했을 때 바로 옆칸으로 이동
- [x] 1성 → 2성 → 3성 순 정렬
- [x] 전문가 적용
- [x] 탐색 조건 0으로 설정
- [x] 2단계 중간재료에 1단계 반영 (버그 수정)
- [x] summary에 보유재료 괄호 표시
- [x] 보유 중간재료 더블 차감 버그 수정
- [x] 중간재료 로컬 저장

### 해양 — 연금 계산기 LITE
- [x] 완성품만 풀네임 표기
- [x] 다크모드 색상 조정
- [x] 소요시간 분리
- [x] 완성품 / 중간재료 1-2단계 재료 종류 표시
- [x] 완성품만 칸변환


### 해양 — 공예
- [x] 최근 30일 가장 높은 가격 (아이콘+툴팁 간소화, 최고가 도달 시 보라색 강조 효과 적용)

### 해양 — 스태미나 계산기
- [x] 어패류 매입가 입력 → 스태미나당 예상 수익 계산

### 공통 / 내부 개선
- [x] `FISHER_TOOL_DATA` 중복 제거 → `sageInfo.fishing` 통합
- [x] 헤더 드롭다운 깜빡임 수정 (CSS `group-hover` 방식으로 교체)

### 채광 / 공통
- [x] 기존 dashboard 시스템 개선
- [x] Accordion 컴포넌트화 (shared)

---
name: 띵타운 (DdingTown)
description: "띵타이쿤 마인크래프트 서버 비공식 팬사이트의 계산기 UI. 흰색/거의 검정 배경 위에 중립 회색 카드, 빨간 primary 하나, 직업별 강조색, 픽셀 아트 아이템 이미지, 굵은 숫자가 화면을 이끈다."
source: "app/globals.css, components.json, shared/ui/*, shared/components/*, app/_layouts/main-layout.tsx, features/_layouts/header/*, lib/config/menu.ts"

colors:
  light:
    background: "#ffffff"
    foreground: "oklch(0.15 0.01 260)"
    card: "oklch(1 0 0)"
    popover: "oklch(1 0 0)"
    primary: "#DE2020"
    primary-foreground: "oklch(1 0 0)"
    secondary: "oklch(0.97 0.005 260)"
    secondary-foreground: "oklch(0.25 0.01 260)"
    muted: "oklch(0.96 0.005 260)"
    muted-foreground: "oklch(0.45 0.01 260)"
    accent: "oklch(65.267% 0.13992 21.643)"
    accent-foreground: "oklch(93.1% 0.00011 271.152)"
    destructive: "oklch(0.55 0.22 25)"
    success: "oklch(0.6 0.18 145)"
    border: "oklch(0.94 0.005 260)"
    input: "oklch(0.96 0.005 260)"
    ring: "oklch(0.55 0.01 260)"
    gold: "#F59E0B"
  dark:
    background: "#09090b"
    foreground: "#fafafa"
    card: "#18181b"
    popover: "#18181b"
    primary: "#EF4444"
    primary-foreground: "#fafafa"
    secondary: "#27272a"
    muted: "#27272a"
    muted-foreground: "#a1a1aa"
    accent: "#27272a"
    destructive: "#7f1d1d"
    success: "oklch(56.591% 0.17676 144.509)"
    border: "#27272a"
    input: "#27272a"
    ring: "#d4d4d8"
  job:
    home: "red-400"
    miner: "amber-400"
    farmer: "green-400"
    fisher: "blue-500"
    hunter: "rose-400"

typography:
  font-sans: "'Pretendard', 'Geist', 'Geist Fallback', sans-serif"
  font-logo: "'PretendardBlack', 'Pretendard', sans-serif"
  font-mono: "'Geist Mono', 'Geist Mono Fallback'"
  page-title: { size: "text-xl md:text-2xl", weight: 900, tracking: "tight" }
  card-title: { size: "text-sm ~ text-base", weight: 700 }
  body: { size: "text-sm", weight: 500 }
  caption: { size: "text-xs", weight: 500, color: muted-foreground }
  micro-label: { size: "text-[10px] ~ text-[11px]", weight: 700, color: muted-foreground }
  result-number: { family: mono, size: "text-2xl ~ text-4xl md:text-5xl", weight: 900, tracking: "tight" }

radius:
  base: "0.75rem (--radius)"
  sm: "8px"
  md: "10px"
  lg: "12px"
  xl: "16px"
  2xl: "16px (Tailwind 기본값)"
  3xl: "24px (Tailwind 기본값)"
  full: "9999px"

breakpoints:
  xs: "30rem (480px)"
  sm: "640px"
  md: "768px"
  lg: "1024px"
  xl: "1280px"
---

# DESIGN.md

UI를 만들거나 고치기 전에 이 문서를 읽는다. 여기 적힌 값과 규칙은 모두 현재 코드에서 읽어 낸 것이다. 새 화면은 기존 화면과 나란히 놓였을 때 구분되지 않아야 한다.

## Overview

띵타운은 게임 계산기 모음이다. 사용자는 수치를 입력하고, 결과 숫자를 읽고, 다시 입력을 바꾼다. 화면의 주인공은 **입력 컨트롤과 결과 숫자**다. 장식은 그 둘을 방해하지 않는 범위에서만 쓴다.

- 바탕은 흰색(라이트) / `#09090b`(다크). 내용은 `bg-card` + `border-border` + `shadow-sm` 카드에 담는다.
- 브랜드 색은 빨강(`--primary` `#DE2020`, 다크 `#EF4444`) 하나다. 로고 옆 버전 배지, 기본 버튼, 링크에 쓴다.
- 직업(채광·재배·해양·사냥)마다 강조색이 있고, 해당 직업 페이지의 아이콘·활성 메뉴·헤더 배지에 쓴다.
- 게임 아이템은 마인크래프트 픽셀 아트 이미지로 보여 준다. 픽셀 아트는 항상 `image-rendering: pixelated`.
- 결과 숫자는 크고 굵은 모노스페이스(`font-mono font-black tracking-tight`)로 보여 준다.
- 문구는 한국어, 짧고 사실적으로 쓴다. "~을 계산합니다" 형태의 설명 한 줄이면 충분하다.

## Colors

### 시맨틱 토큰 (`app/globals.css`)

shadcn/ui 변수 체계를 그대로 쓴다. `:root`가 라이트, `.dark`가 다크 값이며 `@theme`에서 `--color-*`로 노출된다. 컴포넌트에서는 항상 토큰 클래스(`bg-card`, `text-muted-foreground`, `border-border` …)를 먼저 쓴다.

| 토큰 | 언제 쓰는가 |
|---|---|
| `background` / `foreground` | 페이지 바탕과 본문 글자 |
| `card` / `card-foreground` | 모든 섹션 카드, 페이지 헤더 카드 |
| `popover` | 드롭다운, 다이얼로그, driver.js 투어 팝오버 |
| `primary` | 페이지당 핵심 액션, 링크, 브랜드 배지(`bg-primary/10 text-primary`) |
| `secondary` | 보조 버튼, 활성 내비게이션 pill(`bg-secondary`), 호버 배경(`hover:bg-secondary/50`) |
| `muted` / `muted-foreground` | 설명문, 라벨, 단위, 푸터. 보조 텍스트는 `text-muted-foreground`, 한 단계 더 약하게는 `/60`·`/70` |
| `destructive` | 삭제·초기화 확인 등 되돌릴 수 없는 액션 |
| `border` / `input` / `ring` | 테두리, 입력 배경, 포커스 링 |
| `chart-1`~`chart-5` | 차트(`shared/ui/chart.tsx`) 시리즈 색 |

### 직업 강조색 (`lib/config/menu.ts`)

| 직업 | 색 | 사용 예 |
|---|---|---|
| 홈 | `red-400` | 헤더 홈 아이콘 |
| 채광 miner | `amber-400` | 채광 메뉴 아이콘·활성 하위 메뉴 |
| 재배 farmer | `green-400` | 재배 메뉴 |
| 해양 fisher | `blue-500` | 해양 메뉴 |
| 사냥 hunter | `rose-400` | 사냥 메뉴 |

직업색은 `text-{color}`(아이콘·활성 글자)와 `bg-{color}/10`(활성 배경) 두 형태로만 쓴다. 넓은 면을 직업색으로 채우지 않는다. `ExpertHeader`의 `themeColor`(`green | rose | amber | blue | zinc`)도 같은 방식이다.

### 값의 의미를 나타내는 색

- **이익·증가**: `emerald`/`green` 계열 (`text-emerald-600 dark:text-emerald-400`)
- **손실·감소·경고성 음수**: `red`/`rose` 계열
- **재화·골드·주의 안내**: `amber` 계열
- 별 등급(★, ★★, ★★★)은 게임 데이터이므로 등급별 색(`slate-400` / `blue-500` / `amber-400·500`)과 함께 그대로 쓴다.

### 다크 모드

- `next-themes`의 `attribute="class"`, `defaultTheme="system"`, `disableTransitionOnChange`. 다크 변형은 `@custom-variant dark (&:is(.dark *))`.
- 토큰 클래스는 자동으로 전환되므로 추가 작업이 필요 없다.
- Tailwind 팔레트 색(emerald, amber, rose …)을 직접 쓸 때는 **반드시 `dark:` 짝을 함께 적는다.** 라이트에서 `-600·700`, 다크에서 `-300·400`을 쓰는 것이 기존 관례다. 배경은 라이트 `-50`, 다크 `-950/30`~`-950/40`, 테두리는 라이트 `-200·300`, 다크 `-600·800`.

## Typography

### 글꼴

- 본문: `font-sans` → Pretendard (`globals.css`의 `@font-face`).
- 로고: `font-logo` → PretendardBlack. "띵타운" 로고 텍스트 한 곳에만 쓴다.
- 숫자: `font-mono` → Geist Mono. 결과 금액·수량·타이머·버전 표기처럼 **자릿수를 비교해 읽는 숫자**에만 쓴다. 표·목록에서 숫자를 정렬해야 하면 `tabular-nums`를 함께 쓴다.

### 위계

| 역할 | 클래스 | 예 |
|---|---|---|
| 페이지 제목 (h1) | `text-xl md:text-2xl font-black tracking-tight leading-tight` | "연금 계산기", "공예 순이익 계산" |
| 페이지 설명 | `text-xs text-muted-foreground mt-0.5` | "공예품에서 매입 가격을 제외한 순이익을 계산합니다" |
| 카드/섹션 제목 | `text-sm`~`text-base font-bold` | |
| 본문·컨트롤 | `text-sm font-medium` | 버튼, 탭, 메뉴 |
| 보조 텍스트 | `text-xs text-muted-foreground` | |
| 작은 라벨·단위 | `text-[10px]`~`text-[11px] font-bold text-muted-foreground` | 수치 위 라벨, pill 링크 |
| 핵심 결과 숫자 | `font-mono font-black tracking-tight text-4xl md:text-5xl` | 순이익 합계 |
| 보조 결과 숫자 | `font-mono font-black tracking-tight text-2xl`(`md:text-3xl`) | 영수증 합계 |

- 실제 빈도는 `font-bold` > `font-semibold` > `font-medium` > `font-black` 순이다. 강조는 굵기로 하고 글자 크기를 키우는 것은 결과 숫자에 아껴 둔다.
- 가장 작은 글자는 `text-[9px]`까지 쓰이지만, 새 UI는 `text-[10px]` 미만으로 내려가지 않는다.
- 숫자는 `toLocaleString()`으로 천 단위 구분을 넣는다. 아이템 수량은 `fmtQty`(64개 = 1셋), 큰 금액은 `formatKoreanUnit`(억·만) — 둘 다 `lib/utils/format.ts`.

## Layout

### 페이지 골격 (`app/_layouts/main-layout.tsx`)

1. 최상단 고지 띠: `bg-foreground text-background`, "본 문서는 띵타이쿤 온라인의 공식 문서가 아닙니다…".
2. 고정 헤더: `sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border/50`, 높이 `h-16`.
3. 본문: `p-4 pb-24 xs:p-6 xs:pb-24 md:pb-6 lg:p-10`, 내용 폭 `max-w-[1200px] mx-auto`. (`pb-24`는 모바일 하단 내비 높이만큼 비운 것)
4. 푸터: `border-t border-border/50 bg-muted/20`, 글자 `text-[12px]~[13px] text-muted-foreground`.

새 페이지는 이 골격 안에 들어가므로 자체 최대 폭·바깥 여백을 다시 정하지 않는다.

### 간격

Tailwind 4px 스케일을 쓴다. 빈도 순으로:

- 요소 사이 `gap`: `gap-2`(가장 많음) > `gap-1.5` > `gap-1` > `gap-3` > `gap-4`. 아이콘+글자는 `gap-1`~`gap-2`.
- 세로 흐름 `space-y`: `space-y-2`, `space-y-4`, `space-y-3`, 섹션 간 `space-y-6`.
- 카드 안쪽 여백: `p-6`, `p-5`, `p-4`. 작은 카드·셀은 `p-3`. 반응형으로 `px-4 py-4 sm:px-6 sm:py-5`처럼 모바일에서 줄인다.

### 반응형 중단점

| 이름 | 폭 | 이 앱에서 일어나는 일 |
|---|---|---|
| (기본) | < 480px | 하단 고정 내비(`MobileBottomNav`) 표시, 본문 `p-4 pb-24` |
| `xs` | 480px (`--breakpoint-xs: 30rem`, 프로젝트 정의) | 본문 `p-6 pb-24` (하단 내비는 계속 표시) |
| `sm` | 640px | 헤더 버전 배지·"비공식 팬사이트" 표시, 헤더 카드가 가로 배치 |
| `md` | 768px | 하단 내비 숨김, 헤더 중앙의 직업 내비 표시, 본문 `pb-6`, 제목 `md:text-2xl` |
| `lg` | 1024px | 본문 `p-10`, "신기능" 링크 표시 |
| `xl` | 1280px | "신기능" 글자 표시 |

모바일 퍼스트로 쓴다: 기본 클래스가 모바일이고 `sm:`/`md:`/`lg:`로 넓힌다. 사용 빈도는 `sm:` ≈ `md:` > `lg:`이며 `xs:`·`xl:`은 레이아웃 셸에서만 쓴다.

### 터치 영역

`shared/ui/button.tsx` 크기가 기준이다: 기본 `h-9`(36px), `sm` `h-8`(32px), `lg` `h-10`(40px), 아이콘 버튼 `size-9`/`size-8`/`size-10`. 헤더 직업 pill도 `h-9`. 새 클릭 요소는 `h-8`보다 작게 만들지 않는다. 하단 내비는 `env(safe-area-inset-bottom)`만큼 패딩을 둔다.

## Elevation & Depth

| 단계 | 처리 | 쓰는 곳 |
|---|---|---|
| 0 | 평면, `bg-background` | 페이지 바탕 |
| 1 | `bg-card border border-border shadow-sm` | 거의 모든 카드·페이지 헤더 (`shadow-sm` 236회로 압도적) |
| 2 | `bg-background/80~90 backdrop-blur-md` + 반투명 테두리 | 고정 헤더, 모바일 하단 내비 |
| 3 | `bg-popover/95 backdrop-blur-md border-border/50 rounded-xl shadow-xl` | 헤더 하위 메뉴 드롭다운, 다이얼로그 |

- 그림자는 `shadow-sm`이 기본이다. `shadow-md` 이상은 떠 있는 레이어(드롭다운, 모달)에만 쓴다.
- `backdrop-blur`는 내용 위에 겹쳐 떠 있는 고정·팝오버 레이어에만 쓴다. 일반 카드에 블러를 주지 않는다.
- `globals.css`에 `.glass-card`(반투명+블러+`shadow-lg`) 유틸리티가 있으나 사용처는 7곳뿐이다. 새 카드의 기본값은 위의 1단계다.

## Shapes

`--radius: 0.75rem`에서 파생된다.

| 클래스 | 값 | 쓰는 곳 |
|---|---|---|
| `rounded-sm` | 8px | 거의 안 씀 |
| `rounded-md` | 10px | 버튼, 입력, 배지(shadcn 기본) |
| `rounded-lg` | 12px | 탭 리스트, 드롭다운 항목, 다이얼로그 |
| `rounded-xl` | 16px | 작은 카드, 스켈레톤, 빠른 접근 슬롯, `Card` 컴포넌트 |
| `rounded-2xl` | 16px | 페이지 헤더 카드, 섹션 카드 (손으로 짠 카드 대부분) |
| `rounded-3xl` | 24px | 프로필 설정 등 소수의 큰 패널 |
| `rounded-full` | 9999px | pill 링크, 내비 pill, 상태 pill, 아바타, 점 |

- **pill(`rounded-full`)** 은 내비게이션 항목, 외부 링크("공식 문서로 이동"), 짧은 상태 표시에 쓴다. 입력 필드나 큰 버튼에는 쓰지 않는다.
- 픽셀 아트 이미지는 둥글리지 않는다.

## Motion

- 기본 전환: `transition-colors` 또는 `transition-all`, `duration-200`~`duration-300`.
- 드롭다운 등장: `opacity-0 scale-95 -translate-y-2` → `opacity-100 scale-100 translate-y-0` (`duration-200`, `header-navigation.tsx`).
- 다이얼로그·팝오버: shadcn 컴포넌트에 들어 있는 `tw-animate-css`(`animate-in`/`animate-out`)를 그대로 쓴다.
- 로딩: 스피너는 `animate-spin`, 자리 표시는 `animate-pulse` 스켈레톤(`rounded-xl border border-border/40 bg-secondary/20`).
- `framer-motion`은 프로필·명예의 전당·세공 화면 6개 파일에서만 쓴다. 계산기 화면에 새로 들이지 않는다.
- 테마 전환 시에는 애니메이션이 꺼진다(`disableTransitionOnChange`).
- 무한 반복 애니메이션은 진행 중인 작업(로딩, 실제 동기화 중)을 나타낼 때만 쓴다.

## Components

공용 프리미티브는 `shared/ui`(shadcn, style `new-york`, base color `neutral`, 아이콘 `lucide-react`)에 있다. 직접 스타일을 짜기 전에 여기에 있는지 먼저 본다.

### 버튼 (`shared/ui/button.tsx`)

- `default` — `bg-primary`. 화면의 핵심 액션 하나에만 쓴다.
- `secondary` — `bg-secondary`. 나란히 놓이는 보조 액션.
- `outline` — 테두리 버튼. 취소, 덜 중요한 액션.
- `ghost` — 툴바·아이콘 버튼.
- `destructive` — 삭제·초기화 확인.
- `link` — 문장 안 이동.
- 아이콘은 lucide, 기본 `size-4`, 글자와 `gap-2`.
- 비활성은 `disabled:opacity-50`. 비활성 버튼 라벨에 사용 방법을 적지 않는다(라벨은 동작 이름).

### 카드

- 형태: `bg-card border border-border rounded-2xl shadow-sm` + `p-4`~`p-6`. `shared/ui/card.tsx`(`rounded-xl py-6 shadow-sm`, `CardHeader/CardContent px-6`)도 같은 모양이다.
- 카드 안을 다시 나눌 때는 카드를 넣지 말고 `border-t border-border/50` 구분선, `bg-secondary/30`~`bg-muted/30` 면, 간격으로 나눈다.
- 장식용 배경 블롭·그라디언트를 카드 뒤에 깔지 않는다.

### 입력

- 텍스트·숫자 입력: `shared/ui/input.tsx` (`h-9 rounded-md border-input`, 모바일 `text-base` / `md:text-sm`, 포커스 `ring-[3px] ring-ring/50`).
- 터치 기기(`pointer: coarse`)에서는 `globals.css`의 공통 규칙이 모든 입력칸 글자를 16px로 고정한다(iOS 자동 확대 방지). 좁은 칸은 `pointer-coarse:px-*`로 좌우 여백을 줄인다.
- 수량 입력: `shared/components/stack-input.tsx`(64개 = 1셋 단위), 슬라이더 입력: `shared/components/slider-input.tsx`.
- 선택: `shared/ui/select.tsx`, 세그먼트 전환: `shared/ui/tabs.tsx`(`bg-muted rounded-lg p-[3px]`, 활성 탭 `bg-background shadow-sm`) 또는 `shared/components/config-tab-bar.tsx`.
- 숫자 입력은 단위(개, 셋, 원, %)를 입력 옆에 `text-xs text-muted-foreground`로 붙인다.

### 내비게이션

- **헤더 직업 내비** (`features/_layouts/header/header-navigation.tsx`): `rounded-full h-9 px-4 text-sm font-medium` pill. 활성 `bg-secondary text-foreground shadow-sm`, 비활성 `text-muted-foreground hover:bg-secondary/50`. 아이콘은 직업색.
- **하위 메뉴 드롭다운**: 호버로 열린다. 그룹 라벨(세팅/시뮬레이션/계산기/정보/시세)은 `text-[10px] font-semibold text-muted-foreground/60`, 항목은 `px-3 py-2.5 rounded-lg`, 현재 페이지는 `font-bold bg-secondary/80` + 직업색.
- **모바일 하단 내비** (`mobile-bottom-nav.tsx`): `fixed bottom-0 bg-background/90 backdrop-blur-md border-t`, 하위 메뉴는 `Drawer`로 연다.
- 메뉴 항목·라벨은 `lib/config/menu.ts`에서만 정의한다. 이모지를 넣지 않는다. 아이콘은 lucide 하나.

### 피드백

- 토스트: `sonner`의 `toast.success / toast.error`. 짧은 결과 문장 하나("이미지가 클립보드에 복사되었습니다!").
- 확인이 필요한 파괴적 액션: `shared/ui/alert-dialog.tsx`.

### 이 앱 고유 컴포넌트

**페이지 헤더 카드** — `shared/components/expert-header.tsx` 및 각 기능의 `ui/header.tsx`
- `bg-card border rounded-2xl shadow-sm px-4 py-4 sm:px-6 sm:py-5`, 모바일 세로 → `sm:` 가로 배치.
- 왼쪽: 관련 아이템 픽셀 이미지 36×36(`-space-x-2`로 겹침), 제목 h1, 설명 한 줄, 그 아래 pill 링크(`text-[11px] font-bold border rounded-full px-2 py-1`, 예: "공식 문서로 이동")와 `최근 반영 YYYY-MM-DD`.
- 오른쪽: 초기화·공유 같은 페이지 단위 액션.
- 계산기 페이지를 새로 만들면 이 헤더로 시작한다.

**결과 숫자 블록** — 계산 결과의 대표값. `font-mono font-black tracking-tight`, 크기는 `text-4xl md:text-5xl`(최상위) 또는 `text-2xl md:text-3xl`. 이익/손실에 따라 emerald / rose 색.

**영수증** — `features/(farmer)/farmer/revenue/ui/*-receipt.tsx`, `features/(fisher)/fisher/revenue/ui/revenue-client.tsx`. 수익 계산 결과를 영수증 형태로 보여 준다. 품목 행 + 합계 숫자 구조를 따른다.

**픽셀 아트 이미지** — 게임 아이템·아이콘 이미지는 `cdn()`(`lib/utils/cdn`) 경로로 불러오고 `.pixel-art` 또는 `[image-rendering:pixelated]`, `object-contain`을 준다. 마인크래프트 스타일 미리보기는 `shared/components/minecraft-preview.tsx`, 재화 아이콘은 `coin-icon.tsx`.

**세팅 레이아웃** — 직업별 전문가 세팅·각인 세팅 화면은 `shared/components/expert-setting-layout.tsx`, `inscription-setting-layout.tsx`, 스킬 트리는 `skill-node.tsx`를 재사용한다.

**자동 저장 상태 pill** — 헤더 오른쪽 `text-[11px] font-bold rounded-full px-2.5 py-1.5`. 실제 동기화 중일 때만 움직이는 점을 쓰고, 저장이 끝난 상태는 `CheckCheck` 아이콘 + "저장됨" 정지 표시로 둔다(`expert-header.tsx`의 `isSyncing` 분기).

## Do's and Don'ts

### Do

- 색은 시맨틱 토큰부터 쓴다. 팔레트 색을 쓸 때는 `dark:` 짝을 같이 적는다.
- 한 화면의 primary 버튼은 핵심 액션 하나로 제한한다.
- 카드는 `bg-card border border-border rounded-2xl shadow-sm` 한 단계로 만들고, 안쪽은 구분선과 간격으로 나눈다.
- 결과 숫자는 `font-mono font-black`으로 크게, 라벨은 작고 흐리게 둔다.
- 게임 수치에는 단위를 붙이고 천 단위 구분(`toLocaleString`, `fmtQty`, `formatKoreanUnit`)을 쓴다.
- 아이템은 문자보다 픽셀 아트 이미지로 보여 준다.
- 아이콘은 lucide 한 세트만 쓴다.
- 설명 문구는 화면이 하는 일을 그대로 적는다: "보유 어패류와 하루 스태미나·기간을 입력하면 채집 후 예상 보유 수량을 계산합니다".
- 공식 정보 출처(위키 링크, 반영 날짜)는 헤더 pill로 보여 준다.

### Don't

- **이유 없는 그라디언트·블러 배경 블롭을 깔지 않는다.** 카드 뒤 `blur-2xl`/`blur-3xl`/`blur-[80px]` 원형 장식, 135° 대각선 그라디언트 배경은 상태도 위계도 전달하지 않는다. 시즌 이벤트 배너처럼 명시적으로 요청된 경우만 예외다.
- **계속 켜져 있는 상태에 깜빡이는 점·배지를 달지 않는다.** `animate-ping`/`animate-pulse`는 실제로 진행 중인 작업(로딩, 동기화 중)에만 쓴다. 항상 참인 "자동 저장 중", 항상 붙어 있는 "N" 배지는 정보가 아니다.
- **제목·메뉴·버튼·라벨에 이모지를 붙이지 않는다.** 아이콘이 필요하면 lucide를 쓴다. 게임 데이터로서의 별 등급(★)과 체크(✓) 표시는 예외다.
- **헤더 위에 영문 대문자·모노스페이스 라벨(eyebrow)을 얹지 않는다.** "CALCULATOR", "EXPERT", "Craft Calculator" 같은 라벨은 h1이 이미 말하는 것을 반복한다.
- **카드 안에 카드를 넣지 않는다.** 테두리+그림자 박스를 겹치지 말고 구분선·배경 톤·간격으로 나눈다.
- **구현 설명을 사용자 문구로 내보내지 않는다.** ILP, 최적화 솔버, Supabase, localStorage, 캐시 같은 내부 사정은 사용자가 할 일과 관계없다. 사용자가 보는 결과("로그인하면 프로필에 업로드됩니다")만 적는다.
- **과장된 홍보 문구를 쓰지 않는다.** "정밀한 계산으로 최적의 결과를 도출합니다"보다 "보유 재료로 만들 수 있는 연금품 조합과 수익을 계산합니다"처럼 무엇을 입력하고 무엇을 얻는지 적는다. 버튼 옆에 버튼 라벨을 반복하는 안내문도 붙이지 않는다.
- **새 브랜드 색을 만들지 않는다.** primary는 빨강 하나다. 보라/인디고를 기본 강조색으로 쓰지 않는다.
- **세리프·장식 서체를 들이지 않는다.** 본문은 Pretendard, 숫자는 Geist Mono, 로고만 PretendardBlack.
- **`font-mono`를 문장·라벨에 쓰지 않는다.** 숫자·날짜·버전 표기에만 쓴다.
- **`text-[10px]`보다 작은 글자, `h-8`보다 작은 클릭 영역을 새로 만들지 않는다.**
- **`framer-motion`으로 계산기 화면에 장식 애니메이션을 더하지 않는다.**

## 아직 정하지 않은 것

아래는 코드 안에서 두 방식이 공존하고 있어 이 문서가 한쪽으로 정하지 않았다. 해당 영역을 건드릴 때는 주변 파일의 방식을 따르고, 새 규칙이 필요하면 별도로 합의한다.

- 콘텐츠 최대 폭: 헤더 `max-w-7xl`(1280px) vs 본문·푸터 `max-w-[1200px]`.
- 버튼·입력·카드: `shared/ui`의 `Button`/`Input`/`Card` vs 같은 모양을 손으로 짠 `<button>`/`<input>`/`div`.
- 성공·재화 색: `--success`/`--gold` 토큰 vs `emerald-*`/`amber-*` 팔레트 직접 사용.

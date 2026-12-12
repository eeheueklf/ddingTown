# 달성 기록 인증 → 홈 배너 운영 흐름

명예의 전당 인증 신청이 들어와서 홈 배너(`public/WEBBANNER.png`)에 걸리기까지의 절차입니다.
사람이 하는 일과 AI(Claude Code)가 하는 일을 나눠 적고, 각 단계가 어디에 있는 도구로 돌아가는지 함께 적습니다.

```
[1 신청·승인] ─→ [2 내보내기·병합] ─→ [3 검수] ─→ [4 배너 생성] ─→ [5 날짜별 저장] ─→ [6 매일 13:00 교체]
 웹 + 웹훅        /verify + merge.py      주인        Figma 플러그인       주인               Orca 자동화
```

## 단계별

### 1. 신청·승인 (웹)

- 유저가 명예의 전당에서 인증을 신청하면 `features/(home)/home/hof/service/verificationService.ts`가 이미지를 Supabase Storage(`item-certifications`)에 올리고 `item_verifications`에 `pending`으로 저장합니다.
- 이어서 `app/api/hof/notify/route.ts`가 디스코드 '도구 등록 알리미' 채널로 알림을 보냅니다. 본인이 2분 안에 만든 신청만 알림을 보낼 수 있고, 메시지는 DB 값으로 만듭니다. 웹훅 주소는 서버 환경 변수 `DISCORD_WEBHOOK_URL`로만 읽습니다.
- 승인·반려는 주인이 관리자 페이지 `/verify`(`features/(home)/admin/verify/`)에서 합니다. 디스코드 알림은 심사할 신청이 왔다는 알림으로만 씁니다. **승인된 신청만** 배너 목록에 들어갑니다.

### 2. 내보내기·병합 (주인 + 스크립트)

- 주인이 `/verify`의 '승인 건 내보내기'를 눌러 승인된 신청 전부를 `approved-YYYY-MM-DD.json`으로 받습니다. DB에는 처리 표시를 남기지 않습니다.
- `python tools/figma-banner-plugin/merge.py <내보낸 파일>`이 `rows.json`과 비교해 아직 없는 **(mcId, 도구, 강화 수치)** 만 더합니다. 처리했는지는 `rows.json` 하나로만 판단합니다. 주인이 Claude Code에 "새 유저 받아 줘"라고 하면 스킬 [`verify-new-users`](../.claude/skills/verify-new-users/SKILL.md)가 이 스크립트를 돌리고 보고를 전합니다.
- **사람(mcId)당 한 줄**로 묶고 그 사람의 모든 신청을 `entries`에 모읍니다. 내보낸 파일 안에서 키가 겹치면 뒤(최근) 신청을 남기고, 기존 키의 코멘트가 바뀌었으면 뒤 신청으로 바꿉니다. 같은 사람이라도 도구나 강화 수치가 다르면 `entries`에 남깁니다.
- 코멘트가 빈 신청도 빈 코멘트로 넣습니다. 새 사람은 스킨 이미지에서 선 색을 뽑습니다(`linecolor.py`).
- 이어서 `build.py`로 플러그인 코드와 목록 페이지를 다시 만듭니다. Figma 배너는 사람당 한 장이고 최고 강화 신청으로 만들며, 배너 내용은 `build.py`가 `entries`에서 정합니다.
- `rows.json`을 잃어버리면 처리 기록이 사라집니다. Figma 배너 이름 검사로 배너가 중복으로 만들어지지는 않지만 번호와 `added`가 새로 매겨지므로, 레포 밖 폴더에 백업해 두기를 권합니다.

### 3. 검수 (사람)

- 주인이 목록 페이지(`list.html`)와 AI 보고를 봅니다. 스킬의 '사람이 검수할 지점'(못 읽은 승인 건, 선 색 없음, 최고 강화가 같은 신청이 둘 이상 등)을 여기서 정합니다.

### 4. 배너 생성 (사람이 Figma 플러그인 실행)

- [`tools/figma-banner-plugin/`](../tools/figma-banner-plugin/README.md). 목록 페이지에서 '새 유저만 복사' → 플러그인 '목록 붙여넣고 만들기'.
- 플러그인이 강화 수치별 템플릿을 복제해 이름표·말풍선 두 개·선 색을 채웁니다. 이미 있는 배너 이름(`WEBBANNER <mcId> +<level>`)은 건너뜁니다. 최고 강화가 오른 사람은 이름이 달라져 새로 만들어집니다.
- 말풍선은 두 개입니다. 첫 번째(`말풍선 문구`)에는 최고 강화 신청의 코멘트, 두 번째(`말풍선 문구 2`)에는 그 바로 전 신청의 코멘트를 넣고, 전 신청이 없으면 두 번째 말풍선을 숨깁니다.
- 최고 강화가 같고 도구가 다른 신청이 있으면 가장 최근 신청으로 템플릿을 고르고 다른 도구 신청의 코멘트를 두 번째 말풍선에 넣습니다. **동점·다른 도구 양식은 추후 결정**입니다.
- Figma 템플릿 프레임에 두 번째 말풍선 레이어를 추가하는 일은 주인이 합니다(이름은 플러그인 README).
- 캐릭터 이미지는 주인이 직접 바꿉니다.
- Figma MCP로 AI가 직접 만들지 않고 주인이 플러그인을 돌리는 이유: 쓰는 Figma MCP 요금제의 호출 제한.

### 5. 날짜별 저장 (사람)

- 주인이 직접 Figma에서 완성한 배너를 PNG로 내보내 `%USERPROFILE%\Documents\ddingTown-banner\yyyy-MM-dd.png`(걸릴 날짜)로 저장합니다. 레포 안의 파일 이름은 늘 `WEBBANNER.png`라서 날짜는 이 폴더의 파일 이름으로만 정합니다.

### 6. 매일 교체 (자동)

- Orca 자동화 '띵타운 웹배너 교체 (매일 13:00)'가 봇 '띵타운 웹배너 교체'로 돕니다. 이 스크립트는 레포 밖(Orca 봇 폴더 `scripts/`)에 있습니다.
- 사전 검사(`has-banner-today.ps1`): 오늘 날짜 파일이 없으면 실행하지 않습니다.
- 본 실행(`update-banner.ps1`): `git pull --ff-only` → `public/WEBBANNER.png` 교체 → `Update WEBBANNER.png (yyyy-MM-dd)` 커밋 → push → 쓴 파일을 `used\`로 옮깁니다. 같은 이미지면 커밋하지 않고, 로컬 변경·pull·push가 실패하면 강제로 덮어쓰지 않고 봇 채팅에 원인을 보고합니다.

## 역할 나눔

| 단계 | 사람 (주인) | AI / 자동 |
| --- | --- | --- |
| 1 신청·승인 | 승인·반려 (`/verify`) | 저장, 디스코드 알림 (웹 코드) |
| 2 병합 | '승인 건 내보내기', "새 유저 받아 줘" 요청 | 병합, 중복 판정, 선 색 (`merge.py`), 빌드, 보고 (Claude Code 스킬) |
| 3 검수 | 목록 확인, 애매한 신청 결정 | — |
| 4 배너 | 플러그인 실행, 캐릭터 이미지 교체 | 템플릿 복제·채우기 (플러그인) |
| 5 저장 | Figma에서 PNG로 내보내 날짜 이름으로 저장 | — |
| 6 교체 | 실패 보고를 받으면 조치 | 매일 13:00 교체·커밋·푸시 (Orca 자동화) |

## 레포에 있는 것과 없는 것

| 있음 | 없음 (레포 밖) |
| --- | --- |
| 신청·알림·관리자 코드 (내보내기 포함) | 내보낸 `approved-*.json` (브라우저 다운로드 폴더) |
| 정리 스킬 `.claude/skills/verify-new-users/` | 실제 `rows.json`·`list.html` (개인정보, 커밋 안 함) |
| 플러그인 소스 `tools/figma-banner-plugin/` + 가짜 예시 | Figma 템플릿 파일 |
| 이 문서 | 웹배너 교체 스크립트와 Orca 자동화 설정 (Orca 봇 폴더) |

## 비밀값

`DISCORD_WEBHOOK_URL`, Supabase 키, 토큰은 `.env.local`과 배포 환경 변수에만 둡니다. 신청 목록·내보낸 승인 건 JSON·스킨 이미지·배너 PNG처럼 유저 정보가 담긴 파일은 커밋하지 않습니다 (`tools/figma-banner-plugin/.gitignore`). 예시는 `rows.example.json`의 가짜 데이터만 씁니다.

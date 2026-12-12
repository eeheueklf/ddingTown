---
name: verify-new-users
description: 띵타이쿤 명예의 전당 승인 건(관리자 페이지 '승인 건 내보내기' JSON)을 배너 목록(rows.json)에 병합하고 결과를 보고한다. "새 유저 받아 줘", "인증 신청 정리", "배너 목록 업데이트" 요청에 쓴다.
---

# 승인 건 → 배너 목록

관리자 페이지 `/verify`의 '승인 건 내보내기'로 받은 JSON을 Figma 배너 플러그인(`tools/figma-banner-plugin/`)이 읽는 `rows.json`에 병합한다.
전체 흐름은 `docs/verification-automation.md`, 목록 형식은 `tools/figma-banner-plugin/README.md`를 따른다.
변환·중복·제외 규칙은 `merge.py`가 정한다. AI가 신청을 직접 해석하거나 `rows.json`을 손으로 고치지 않는다.

## 입력

- 내보낸 파일 경로 (`approved-YYYY-MM-DD.json`). 주인이 주지 않으면 묻는다. 승인된 신청 전부가 들어 있고, 이미 처리한 것은 `merge.py`가 거른다.
- 기존 목록: 원래 체크아웃의 `tools/figma-banner-plugin/rows.json` (커밋하지 않는 로컬 파일). 워크트리에는 없으니 워크트리에서 돌리지 않는다.

## 절차

1. `python tools/figma-banner-plugin/merge.py <내보낸 파일>`
2. `python tools/figma-banner-plugin/build.py`로 `code.js`, `list.html`을 다시 만든다.
3. `merge.py`가 출력한 보고(새 사람 / 최고 강화가 오른 사람 / 신청만 늘어난 사람 / 중복으로 바꾼 것 / 확인 필요)를 주인에게 그대로 전한다. 최고 강화가 오른 사람은 Figma에 새 이름 `WEBBANNER <mcId> +<level>`로 다시 만들어진다고 덧붙인다.

## 규칙 요약 (`merge.py`)

- 배너는 사람(mcId, 대소문자 무시)당 한 줄이고, 신청은 `entries`에 모은다. 날짜는 신청 시각의 KST 날짜다.
- 처리했는지는 `rows.json`에 같은 키 **(mcId, item, level)** 가 있는지로만 본다. 내보낸 파일 안에서 키가 겹치면 가장 최근 신청을 쓴다. 기존 키의 코멘트가 다르고 내보낸 쪽이 같은 날이나 그 뒤면 뒤 신청으로 바꾼다.
- 코멘트가 빈 승인 건도 `comment: ""`로 넣는다. 그 신청이 배너가 되면 첫 번째 말풍선이 비고, 두 번째 말풍선 자리면 숨겨진다.
- 새 사람은 마지막 번호 다음 `no`, mc-heads 스킨에서 뽑은 `lineColor`(실패하면 `null`)를 받는다. 새 사람과 최고 강화가 오른 사람은 `added`가 오늘이다.
- 배너 내용(`banner`)은 `build.py`가 `entries`에서 정한다.

## 사람이 검수할 지점

- 보고의 '확인 필요': 선 색 없음, 최고 강화에 다른 도구 신청(양식 추후 결정), 기존 사람과 한글닉이 같은 새 mcId, 형식을 못 읽은 승인 건.
- 마지막으로 주인이 `list.html`을 보고 목록을 확인한 뒤에야 Figma 플러그인을 돌린다.

## 하지 말 것

- `rows.json`, `code.js`, `list.html`, 내보낸 JSON, 스킨 이미지를 커밋하지 않는다 (MC 아이디·코멘트가 들어 있다).
- 토큰, Supabase 키를 파일에 적지 않는다.
- DB의 인증 상태(`item_verifications.status`)를 바꾸지 않는다.

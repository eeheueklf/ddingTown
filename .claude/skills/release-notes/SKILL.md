---
name: release-notes
description: 변경 사항을 버전으로 반영한다. version.ts, 업데이트내역.md, 공지사항(notice.ts), 기능 추가 시 whats-new.ts를 갱신.
argument-hint: "<버전 예: 2.34.0> [기능추가|수정]"
disable-model-invocation: true
---

인자: $ARGUMENTS (버전, 그리고 `기능추가` 또는 `수정`)

반영 대상은 현재 변경 사항(`git diff`, 필요하면 최근 커밋)이다. 날짜는 오늘 날짜를 쓴다.

1. `lib/config/version.ts` — `APP_VERSION`을 `'v<버전>'`으로 바꾼다.
2. `업데이트내역.md` — 맨 위(`---` 구분선 아래)에 `## v<버전> — YYYY-MM-DD · <제목>` 섹션을 추가한다. 기존 항목 형식(굵은 영역 제목, 변경 bullet, 관련 파일 경로)을 따른다.
3. `lib/config/notice.ts` — `NOTICES` 배열 맨 앞에 항목 추가. `type: 'update'`, `id: 'u-YYYY-MM-DD-v<버전>-<영문-슬러그>'`, `title: 'v<버전> <제목>'`, `content`는 유저 관점 문장의 `- ` 목록(파일 경로·내부 용어 제외).
4. `기능추가`일 때만 `lib/config/whats-new.ts` — `NEWFEATURES` 맨 앞에 항목 추가(`date`는 `YYYY.MM.DD`, `img: cdn("/img/home/whats-new/v<버전>.png")`). 이미지 파일은 유저가 따로 올리므로 경로만 넣는다.

`수정`이면 whats-new는 건드리지 않는다. 공지사항 생략 여부를 유저가 지정하면 따른다.

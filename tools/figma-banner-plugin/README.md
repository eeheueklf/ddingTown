# 띵타이쿤 배너 생성 (Figma 플러그인)

명예의 전당 인증 목록으로 홈 배너를 만드는 Figma 개발용(로컬) 플러그인입니다.
강화 수치(15강은 도구까지)에 맞는 템플릿 프레임을 복제해 사람마다 배너 한 장을 만들고 이름표, 말풍선 두 개, 선 색을 바꿉니다.
캐릭터 이미지는 바꾸지 않습니다. 템플릿을 복제만 하고 원본은 수정하지 않습니다.

전체 운영 흐름은 [`docs/verification-automation.md`](../../docs/verification-automation.md)에 있습니다.

## 파일

| 파일 | 역할 |
| --- | --- |
| `manifest.json` | Figma 플러그인 정의. 메뉴 3개: 목록 붙여넣고 만들기 / 1개만 먼저 만들기 / 전체 만들기. 네트워크 접근 없음 |
| `code.template.js` | 플러그인 본체. `/*ROWS*/[]` 자리에 목록이 들어갑니다 |
| `list.template.html` | 사람이 검수하고 '새 유저만 복사' / '전체 복사'를 누르는 목록 페이지 |
| `merge.py` | `/verify` '승인 건 내보내기' JSON을 `rows.json`에 병합. 아직 없는 (mcId, 도구, 강화)만 더하고 결과를 출력합니다 |
| `build.py` | `rows.json` → `code.js`(플러그인), `list.html`(목록 페이지) 생성. 사람마다 `entries`에서 배너 내용(`banner`)을 정해 붙입니다 |
| `linecolor.py` | 스킨 렌더 이미지에서 선 색 하나를 뽑는 함수 `line_color(path)` (Pillow 필요) |
| `rows.example.json` | 가짜 예시 목록 |

`rows.json`, `code.js`, `list.html`, 내보낸 `approved-*.json`, 스킨 이미지(`*.png`)는 실제 유저 정보(MC 아이디, 코멘트)가 들어가므로 커밋하지 않습니다(`.gitignore`).

## 입력 형식 (`rows.json`)

배열이고, 한 줄이 한 사람(mcId)이자 배너 한 장입니다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `no` | number | 목록 번호. 앞 번호부터 만듭니다 |
| `label` | string | 이름표 글자. 한글닉, 없으면 MC 아이디 |
| `mcId` | string | 마인크래프트 아이디. 배너 레이어 이름과 '기존' 표시에 씁니다 |
| `entries` | `{item, level, comment, date}[]` | 그 사람의 모든 신청. `item`은 `"pickaxe"` \| `"hoe"` \| `"sword"` \| `"stick"`(DB `item_verifications.item_type` 값), `level`은 11~15, `comment`는 신청 코멘트(없으면 `""`), `date`는 `YYYY-MM-DD` |
| `lineColor` | `[r, g, b]` (0~1) 또는 `null` | 선 색. `null`이면 템플릿 색 그대로 |
| `added` | `"YYYY-MM-DD"` | 새로 들어오거나 최고 강화가 오른 날짜. 가장 최근 날짜의 줄이 '새로' 묶음입니다 |

`build.py`가 `entries`에서 `banner`를 계산해 붙입니다. `rows.json`에 직접 쓰지 않습니다.

| `banner` 필드 | 정하는 법 |
| --- | --- |
| `item`, `level` | 최고 강화 신청. 여럿이면 가장 뒤(최근) 신청 |
| `comment` | 그 신청의 코멘트 → 첫 번째 말풍선 |
| `comment2` | 그 신청 바로 전 신청의 코멘트 → 두 번째 말풍선. 최고 강화에 다른 도구 신청이 있으면 그 신청의 코멘트. 둘 다 없으면 `null`(두 번째 말풍선 숨김) |

최고 강화가 같고 도구가 다른 경우의 배너 양식은 추후 결정입니다. 지금은 위처럼 말풍선 두 개에 나눠 넣습니다.

플러그인은 붙여넣은 목록의 `label`, `mcId`, `banner`를 검사하고, 형식이 틀리면 몇 번째 줄인지 알려 줍니다.

## 빌드

Python 3만 있으면 됩니다(`linecolor.py`를 쓸 때만 Pillow 필요).

```sh
cd tools/figma-banner-plugin
cp rows.example.json rows.json   # 예시로 볼 때만. 실제 목록은 아래 merge.py로 채운다
python merge.py ~/Downloads/approved-YYYY-MM-DD.json   # 승인 건 병합 (rows.json이 없으면 새로 만듦)
python build.py                  # code.js, list.html 생성
```

## Figma에 불러오기

1. Figma 데스크톱 앱 → Plugins → Development → Import plugin from manifest… → 이 폴더의 `manifest.json`.
2. 배너 템플릿이 있는 페이지를 엽니다. 현재 페이지에서 이름으로 템플릿을 찾습니다.
   - 프레임: `11강 배너` ~ `14강 배너`, `15강 곡괭이|괭이|검|낚싯대 배너` (도구별 15강이 없으면 `15강 배너`)
   - 프레임 안 레이어: `이름표`(텍스트), `말풍선 문구`(텍스트), `이름표 박스`(선택), `말풍선 문구 2`(텍스트, 두 번째 말풍선), `말풍선 2`(두 번째 말풍선의 풍선 모양과 글자를 묶은 그룹, 선택)
   - `comment2`가 없으면 `말풍선 2`와 `말풍선 문구 2`를 숨깁니다. 템플릿에 `말풍선 문구 2`가 없는데 `comment2`가 있으면 결과 창 '참고'에 알려 줍니다.
   - 지금 Figma 템플릿 프레임에는 두 번째 말풍선 레이어가 없습니다. 주인이 템플릿마다 위 이름으로 추가해야 두 번째 말풍선이 채워집니다.
3. `list.html`에서 '새 유저만 복사'(가장 최근 `added` 줄) 또는 '전체 복사'를 누릅니다.
4. 플러그인 '목록 붙여넣고 만들기'에 붙여넣고 '1개만 먼저 만들기' 또는 '전체 만들기'를 누릅니다.

만든 배너는 페이지 맨 아래에 두 줄로 놓이고 이름은 `WEBBANNER <mcId> +<level>`입니다.
같은 이름의 배너가 이미 있으면 건너뛰므로, 같은 목록을 다시 붙여넣어도 중복으로 만들지 않습니다.
마지막에 만든 배너 / 건너뜀 / 실패 / 참고 사항을 창으로 보여 줍니다.

## 선 색

`merge.py`가 새 사람마다 스킨 렌더 이미지(`https://mc-heads.net/body/<mcId>/300`)를 받아 `line_color(path)` 결과를 `lineColor`에 넣습니다. 받지 못하면 `null`로 두고 '확인 필요'에 적습니다. 따로 확인할 때는:

```sh
python -c "from linecolor import line_color; print(line_color('skin.png'))"
```

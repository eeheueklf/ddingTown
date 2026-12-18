# 탐사선 계산기 가격 제보 방식 수정

## 1. 무엇을 바꾸나, 왜 바꾸나

- 지금 문제:탐사선 계산기의 가격 제보는 수가 너무 많아 개인이 하기 어려움
- 바꾸고 나면: '관리자 페이지'`/verify` 에서 관리자가 JSON 파일로 탐사선 시세를 업로드하면 시세가 적용된다. 
- 이번에 하지 않는 것:



## 2. 고려한 다른 방법과 버린 이유

기존 방법 지속을 고려했지만, 유저들의 시세 제보가 끊겼기 때문에 변경하기로 결정함

저장 위치는 아래 넷 중 C로 결정함

- A. 기존 `exploration_price_submissions` 재사용: 제출자 컬럼과 이름이 용도와 안 맞고, 한 줄에 전체 시세를 담아서 일부 품목만 올리면 나머지가 사라짐
- B. 새 스냅샷 테이블 (`fisher_craft_prices`처럼 `prices jsonb` 한 줄): A와 같은 부분 업로드 문제
- C. 새 품목별 테이블 `exploration_price_reports` (각인석과 같은 구조): 품목마다 최신 값을 따로 고르므로 일부만 올려도 나머지가 유지됨. 관리자 업로드 흐름(파싱 → 품목 목록 → insert)과 형태가 같음
- D. `inscription_price_reports`에 함께 저장: `item_key` CHECK 제약을 풀어야 하고, 각인석 RPC들이 `item_key`로 거르지 않아 각인석 시세 화면에 탐사선 품목이 섞임

## 3. 어떻게 확인하나

- 예상 결과 (시작 전에 적기): 탐사선 계산기의 시세 업로드, 시세 input창, 덮어쓰기 기능이 없어지고 관리자 시세로 통일함.
- 확인 방법 (명령, 테스트, 직접 눌러 볼 것): 로컬에서 테스트, git diff로 검토

## 4. 영향받는 곳

- 바뀌는 파일/모듈: 탐사선 품목별 테이블 만들기, 탐사선 전용 parser 추가, 탐사선 시세 조회, json 업로드, 탐사선 계산기, db 마이그레이션 `calculate-exploration.ts`, 로컬 시세 삭제
- 같이 깨질 수 있는 곳: 탐사선 아이템 UI
- 되돌리는 방법: 코드 변경은 git, 기록 삭제는 되돌리지 않음.

- 탐사선 페이지에서 품목별 가격 입력 칸, 기능 삭제로 관리자 시세만 사용하도록
- 로컬 시세도 관리자 시세로 모두 덮어쓰기, 로컬 시세 삭제
- 64개 단위 가격을 1개로 모두 수정
- 기존 유저 제출 기록 삭제
- 관리자 페이지 `시세 업로드 창` 위에 다음 문구 추가   
열쇠 스톤 결정 스태미나 인챈트 램프 스킬 리롤 봉인 획득 골든티켓 겉날개

  
- 납품 시세는 고정가격 설정 `fisher_exploration.ts`에 설정된 가격 그대로 가져오기
- 보상 시세 중 연금품도 `fisher_exploration.ts`에 설정된 가격 그대로 가져오기
- 보상 시세만 파서로 읽어오기

## 5. 저장 구조 (C안)

`exploration_price_reports` 테이블, `inscription_price_reports`와 같은 구조로 만든다.

- 컬럼: `id`, `item_key text`, `price bigint (> 0)`, `reporter_id uuid` (profiles 참조, on delete cascade), `created_at`
- `item_key`: `fisher_exploration.ts`의 보상 이름 그대로 (예: `루키 열쇠`, `서두름 인챈트북 (20%)`). 같은 이름이 여러 등급에 있어도 가격은 같으므로 한 키로 쓴다
- 인덱스: `(item_key, created_at desc)`
- RLS: 조회는 모두, 입력은 관리자 uid만 (`reporter_id = auth.uid()`, `created_at = now()`). 1분 중복 제한은 두지 않는다
- 조회 함수: `get_latest_exploration_prices()` — `distinct on (item_key)`로 품목별 최신 가격과 시각
- 관리자 시세가 없는 품목은 `fisher_exploration.ts`의 `defaultPrice`를 쓴다

## 6. 파서 규칙

JSON 파일: `.dawn/auto-sync/groups/default/config/something_mark_prices.json`

- 형식: `{ savedAt, items: [{ name, price }] }`, 각인석 파서와 같음. 검색할 때마다 한 파일에 누적되므로 파일 하나만 올린다
- 가격: `"5,512,893골드"` → 숫자만 남김
- 이름 앞 등급 아이콘(`ꀁ~~ꀇ~~`~~, U+A001~~A007) + 공백 제거 (기존 `ICON_PREFIX`)
- 게임 이름과 데이터 이름 맞추기
  - 인챈트북: 게임은 `서두름 인챈트북`, 데이터는 `서두름 인챈트북 (20%)` → 데이터 이름에서  `(NN%)`를 빼고 비교 (성공 확률은 게임에서 제목이 아닌 별도 표시)
  - 획득권: 게임은 `[강화성공부적🛠] 칭호 획득권`, 데이터는 `[캡틴anchor] 칭호 획득권 (30일)` → 데이터 이름에서  `(30일)`을 빼고 비교
- 매칭 대상: 거래 가능한 보상 중 연금품(고정 가격) 제외. 그 외 이름은 모두 unmatched로 넘긴다 (각인석, 가구 등이 같은 파일에 섞여 있음)


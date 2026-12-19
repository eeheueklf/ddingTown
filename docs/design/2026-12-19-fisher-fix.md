# 연금 계산기 코드 리팩토링

## 1. 무엇을 바꾸나, 왜 바꾸나

- 지금 문제:
  - `engine` 에 대하여 확인하는 코드가 남아있다. 
  - 같은 로직이 중복됨. `getItemTimeSec` `formatTime` `ftmQty` `TIER_CONFIG`   
  - localStorage 다루는 방식이 섞여있다.
  - 하드코딩된 중간재 이름 통일
  - 공용 모듈 분리
  - 
- 이번에 하지 않는 것: 

## 2. 고려한 다른 방법과 버린 이유



## 3. 어떻게 확인하나

- 예상 결과 (시작 전에 적기): `lib`로 로직 옮겨짐, localStorage 상수 사용, `useLocalStorage` 사용 통일
- 확인 방법 (명령, 테스트, 직접 눌러 볼 것):

## 4. 영향받는 곳

- 바뀌는 파일/모듈: `fisher/calculator`
- 같이 깨질 수 있는 곳: 없음


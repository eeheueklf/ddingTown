-- profiles 디스코드 칸 정리 1/2: NOT NULL 해제
-- 문제: SELECT 정책 "프로필 공개 조회 허용"이 public·true라서 로그인하지 않은 사람도 anon 키로
--       모든 유저의 discord_id(디스코드 사용자명), provider_id(디스코드 숫자 ID)를 읽을 수 있었음
-- 변경: 두 칸을 profiles에서 없앤다. 값의 원본은 auth.users.raw_user_meta_data(full_name, provider_id)에 있고
--       앱은 본인 값을 auth user_metadata에서 읽는다.
--       이 파일은 두 칸을 쓰지 않는 코드가 배포되기 전에 반드시 적용한다. NOT NULL은 충돌 확인보다 먼저 검사돼서,
--       적용하지 않으면 새 유저뿐 아니라 기존 유저의 로그인 upsert도 모두 실패한다.
-- 되돌리기: 새 코드로 가입한 유저는 두 칸이 비어 있으므로, 먼저 auth.users.raw_user_meta_data의
--           provider_id·full_name으로 빈 칸을 채운 뒤 두 칸 모두 set not null 한다.

alter table public.profiles
  alter column provider_id drop not null,
  alter column discord_id drop not null;

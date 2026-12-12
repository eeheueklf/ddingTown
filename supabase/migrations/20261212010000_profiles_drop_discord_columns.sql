-- profiles 디스코드 칸 정리 2/2: 칸 삭제
-- 두 칸을 쓰지 않는 코드가 배포된 뒤에 적용한다 (이전 코드의 upsert는 없는 칸 때문에 실패한다).
-- 되돌릴 수 없다. 값은 auth.users.raw_user_meta_data(full_name, provider_id)에서 다시 만들 수 있다.
-- 이 칸에 기대는 view·정책이 있으면 오류로 멈춘다 (cascade를 쓰지 않는다).
-- 함수·트리거 본문은 검사되지 않으므로, 적용 전에 pg_proc.prosrc에서 두 칸 이름을 찾아 확인한다.

alter table public.profiles
  drop column discord_id,
  drop column provider_id;

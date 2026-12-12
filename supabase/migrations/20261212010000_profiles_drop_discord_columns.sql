-- profiles 디스코드 칸 정리 2/2: 가입 트리거 수정 + 칸 삭제
-- 두 칸을 쓰지 않는 코드가 배포된 뒤에 적용한다 (이전 코드의 upsert는 없는 칸 때문에 실패한다).
-- 가입 트리거 on_auth_user_created(auth.users)의 함수 handle_new_user가 두 칸에 쓰고 있어서,
-- 같은 트랜잭션에서 함수를 먼저 고치고 칸을 지운다. 함수만 그대로 두면 새 유저 가입이 실패한다.
-- 칸 삭제는 되돌릴 수 없다. 값은 auth.users.raw_user_meta_data(full_name, provider_id)에서 다시 만들 수 있다.
-- 이 칸에 기대는 view·정책이 있으면 오류로 멈춘다 (cascade를 쓰지 않는다).
-- 함수·트리거 본문은 검사되지 않으므로, 적용 전에 pg_proc.prosrc에서 두 칸 이름을 쓰는 다른 함수가 없는지 확인한다.

begin;

create or replace function public.handle_new_user()
  returns trigger
  language plpgsql
  security definer
  set search_path to 'public'
as $function$
begin
  insert into public.profiles (id, name, avatar_url)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->'custom_claims'->>'global_name',
      new.raw_user_meta_data->>'name',
      '이름없음'
    ),
    coalesce(new.raw_user_meta_data->>'avatar_url', '')
  )
  on conflict (id) do update
  set
    name = excluded.name,
    avatar_url = excluded.avatar_url;

  return new;
end;
$function$;

alter table public.profiles
  drop column discord_id,
  drop column provider_id;

commit;

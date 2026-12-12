-- 회원 탈퇴: auth.users 삭제가 연결된 행을 함께 지우게 한다
-- 문제: profiles.id, exploration_price_submissions.user_id가 auth.users를 on delete no action으로 가리켜서
--       auth.users 한 줄을 지우려면 두 테이블을 먼저 손으로 지워야 했음
-- 변경: 두 FK를 on delete cascade로 다시 만든다. profiles를 가리키는 나머지 테이블은 이미 cascade/set null이라
--       auth.users 삭제 한 번으로 한 트랜잭션 안에서 모두 정리된다.
-- 탈퇴 코드(app/api/account/delete) 배포 전에 적용한다. 적용 안 하면 탈퇴가 FK 오류로 실패한다(데이터는 안전).
-- 주의: 대시보드에서 유저를 지울 때도 프로필과 기록이 경고 없이 함께 지워진다.

begin;

do $$
declare
  r record;
begin
  for r in
    select c.conname, c.conrelid::regclass as tbl
    from pg_constraint c
    where c.contype = 'f'
      and c.confrelid = 'auth.users'::regclass
      and c.conrelid in ('public.profiles'::regclass, 'public.exploration_price_submissions'::regclass)
  loop
    execute format('alter table %s drop constraint %I', r.tbl, r.conname);
  end loop;
end $$;

alter table public.profiles
  add constraint profiles_id_fkey
  foreign key (id) references auth.users(id) on delete cascade;

alter table public.exploration_price_submissions
  add constraint exploration_price_submissions_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete cascade;

commit;

-- 탐사선 시세 보관: 등록할 때마다 30일 지난 기록 삭제, 품목별 최신 행은 유지
create or replace function public.prune_exploration_price_reports()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.exploration_price_reports r
  where r.created_at < now() - interval '30 days'
    and exists (
      select 1 from public.exploration_price_reports newer
      where newer.item_key = r.item_key
        and newer.created_at > r.created_at
    );
  return null;
end;
$$;

create trigger exploration_price_reports_prune
  after insert on public.exploration_price_reports
  for each statement
  execute function public.prune_exploration_price_reports();

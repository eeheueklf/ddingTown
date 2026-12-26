-- 각인석 시세 보관: 등록할 때마다 품목별로 한 주(월요일 0시 KST 시작)에 최신 기록 하나만 유지
create or replace function public.prune_inscription_price_reports()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.inscription_price_reports r
  where exists (
    select 1 from public.inscription_price_reports newer
    where newer.item_key = r.item_key
      and newer.created_at > r.created_at
      and date_trunc('week', newer.created_at at time zone 'Asia/Seoul')
        = date_trunc('week', r.created_at at time zone 'Asia/Seoul')
  );
  return null;
end;
$$;

create trigger inscription_price_reports_prune
  after insert on public.inscription_price_reports
  for each statement
  execute function public.prune_inscription_price_reports();

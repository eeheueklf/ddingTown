-- 탐사선 보상 시세: 관리자가 JSON으로 올린 품목별 시세 (각인석 시세와 같은 구조)
create table public.exploration_price_reports (
  id bigint generated always as identity primary key,
  item_key text not null check (char_length(item_key) between 1 and 100),
  price bigint not null check (price > 0 and price <= 100000000000),
  reporter_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index exploration_price_reports_item_created_idx
  on public.exploration_price_reports (item_key, created_at desc);

alter table public.exploration_price_reports enable row level security;

create policy "exploration_price_reports_select"
  on public.exploration_price_reports for select
  using (true);

create policy "exploration_price_reports_insert_admin"
  on public.exploration_price_reports for insert
  to authenticated
  with check (
    auth.uid() = 'b4ddea8d-fdfc-4fd5-bbd0-d63a6741c404'::uuid
    and reporter_id = auth.uid()
    and created_at = now()
  );

create or replace function public.get_latest_exploration_prices()
returns table (
  item_key text,
  price bigint,
  created_at timestamptz
)
language sql
stable
as $$
  select distinct on (r.item_key)
    r.item_key, r.price, r.created_at
  from public.exploration_price_reports r
  order by r.item_key, r.created_at desc;
$$;

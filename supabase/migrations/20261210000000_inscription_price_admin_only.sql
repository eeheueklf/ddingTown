-- 각인석 시세 등록은 관리자만 (일반 유저 제보 기능 제거)
drop function if exists public.get_inscription_price_reporters();

drop policy "inscription_price_reports_insert_own" on public.inscription_price_reports;

create policy "inscription_price_reports_insert_admin"
  on public.inscription_price_reports for insert
  to authenticated
  with check (
    auth.uid() = 'b4ddea8d-fdfc-4fd5-bbd0-d63a6741c404'::uuid
    and reporter_id = auth.uid()
    and created_at = now()
    and not exists (
      select 1
      from public.inscription_price_reports r
      where r.reporter_id = auth.uid()
        and r.item_key = inscription_price_reports.item_key
        and r.created_at > now() - interval '1 minute'
    )
  );

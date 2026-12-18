-- 각인석 시세 등록은 관리자 기능이라 같은 품목 1분 중복 제한을 없앤다
drop policy "inscription_price_reports_insert_admin" on public.inscription_price_reports;

create policy "inscription_price_reports_insert_admin"
  on public.inscription_price_reports for insert
  to authenticated
  with check (
    auth.uid() = 'b4ddea8d-fdfc-4fd5-bbd0-d63a6741c404'::uuid
    and reporter_id = auth.uid()
    and created_at = now()
  );

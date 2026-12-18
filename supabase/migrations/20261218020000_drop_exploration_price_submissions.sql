-- 유저 탐사선 시세 제출 기능 제거: 기존 제출 기록 삭제 (되돌릴 수 없으므로 적용 전 대시보드에서 백업)
drop table if exists public.exploration_price_submissions;

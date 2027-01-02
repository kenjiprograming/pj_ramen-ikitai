-- Add hours_note (operating hours / regular holiday supplement) and verified_at (last verified date) to public.ramens.
-- Existing table-level RLS policies (public_ramens for anon/authenticated SELECT, admin_access for is_ramen_admin() writes)
-- and GRANT/REVOKE rules (anon: SELECT only, authenticated: SELECT/INSERT/UPDATE/DELETE gated by RLS)
-- automatically cover these newly added columns without expanding permissions.

alter table public.ramens
  add column if not exists hours_note text,
  add column if not exists verified_at date;

comment on column public.ramens.hours_note is '営業時間・定休日の補足（例: 第2・4木曜定休、土日祝は11:00〜15:00）';
comment on column public.ramens.verified_at is '店舗情報の最終確認日（YYYY-MM-DD）';

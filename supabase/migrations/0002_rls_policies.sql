-- Keamanan: Row Level Security. Hanya pemilik (Bendahara) yang boleh membaca/menulis data organisasinya.
-- Peran dibatasi di database, bukan di browser, sehingga tidak bisa dibobol lewat DevTools.

create or replace function public.is_org_owner(org uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.organisasi o
    where o.id = org and o.owner_id = (select auth.uid())
  );
$$;

revoke all on function public.is_org_owner(uuid) from public, anon;
grant execute on function public.is_org_owner(uuid) to authenticated;

alter table public.organisasi enable row level security;

create policy organisasi_owner_all on public.organisasi
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

do $$
declare t text;
begin
  foreach t in array array['anggota','transaksi','kegiatan','opname','rekening','transfer','pengajuan','iuran','log_aktivitas']
  loop
    -- log_aktivitas dibuat di migrasi 0004; lewati jika belum ada
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy %I on public.%I for all to authenticated using (public.is_org_owner(org_id)) with check (public.is_org_owner(org_id))',
      t || '_owner_all', t);
  end loop;
end $$;

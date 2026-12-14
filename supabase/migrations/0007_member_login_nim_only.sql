-- Login Anggota disederhanakan: kode organisasi + NIM (tanpa nama). Batas percobaan tetap berlaku.
-- Fungsi lama (3 argumen) dihapus. NIM harus unik di antara anggota aktif sebuah organisasi.

drop function if exists public.member_login(text, text, text);

create or replace function public.member_login(p_kode text, p_nim text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_kode text := upper(trim(coalesce(p_kode, '')));
  v_nim  text := lower(trim(coalesce(p_nim, '')));
  k_nim  text := 'n:' || v_kode || ':' || v_nim;
  k_org  text := 'o:' || v_kode;
  v_org  public.organisasi%rowtype;
  v_mem  public.anggota%rowtype;
begin
  if v_kode = '' or v_nim = '' then
    raise exception 'DATA_KOSONG';
  end if;

  -- antrekan percobaan per organisasi agar batas tidak bisa dilewati lewat request paralel
  perform pg_advisory_xact_lock(hashtext(k_org));

  delete from public.member_login_attempt where waktu < now() - interval '1 day';

  if (select count(*) from public.member_login_attempt where kunci = k_nim and waktu > now() - interval '15 minutes') >= 5
     or (select count(*) from public.member_login_attempt where kunci = k_org and waktu > now() - interval '15 minutes') >= 30
  then
    return jsonb_build_object('error', 'TERLALU_BANYAK');
  end if;

  select * into v_org from public.organisasi where upper(kode) = v_kode;
  if found then
    -- NIM ganda di antara anggota aktif dianggap tidak cocok (hindari salah akun)
    if (select count(*) from public.anggota
        where org_id = v_org.id and lower(trim(nim)) = v_nim
          and coalesce(data ->> 'aktif', 'true') <> 'false') = 1 then
      select * into v_mem from public.anggota
      where org_id = v_org.id and lower(trim(nim)) = v_nim
        and coalesce(data ->> 'aktif', 'true') <> 'false';
    end if;
  end if;

  if v_org.id is null or v_mem.id is null then
    insert into public.member_login_attempt (kunci) values (k_nim), (k_org);
    -- dikembalikan, bukan raise: raise membatalkan insert di atas
    return jsonb_build_object('error', 'TIDAK_COCOK');
  end if;

  delete from public.member_login_attempt where kunci = k_nim;

  return jsonb_build_object(
    'me', v_mem.id,
    'pengaturan', v_org.pengaturan,
    'kategori', v_org.kategori,
    'mem', (select coalesce(jsonb_agg(
              case when id = v_mem.id then data - 'hp'
                   else (data - 'hp') || '{"nim":"-"}'::jsonb end order by seq), '[]') from public.anggota where org_id = v_org.id),
    'tx',  (select coalesce(jsonb_agg(data order by seq), '[]') from public.transaksi where org_id = v_org.id),
    'pro', (select coalesce(jsonb_agg(data order by seq), '[]') from public.kegiatan where org_id = v_org.id),
    'opn', (select coalesce(jsonb_agg(data order by seq), '[]') from public.opname where org_id = v_org.id),
    'rek', (select coalesce(jsonb_agg(data order by seq), '[]') from public.rekening where org_id = v_org.id),
    'trf', (select coalesce(jsonb_agg(data order by seq), '[]') from public.transfer where org_id = v_org.id),
    'aju', (select coalesce(jsonb_agg(data order by seq), '[]') from public.pengajuan where org_id = v_org.id),
    'iur', (select coalesce(jsonb_object_agg(id, status), '{}') from public.iuran where org_id = v_org.id),
    'log', (select coalesce(jsonb_agg(data), '[]') from (
              select data from public.log_aktivitas where org_id = v_org.id order by waktu desc nulls last limit 100) l)
  );
end;
$$;

revoke all on function public.member_login(text, text) from public;
grant execute on function public.member_login(text, text) to anon, authenticated;

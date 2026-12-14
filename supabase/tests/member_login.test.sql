-- Tes login anggota (pgTAP). Jalankan: npx supabase test db
begin;
select plan(7);

insert into auth.users (id, instance_id, aud, role, email)
values ('00000000-0000-0000-0000-0000000000c3', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'c@test.id');
insert into public.organisasi (id, owner_id, nama, kode)
values ('30000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-0000000000c3', 'Org C', 'CCCCCC');
insert into public.anggota (org_id, id, nama, nim, data)
values ('30000000-0000-0000-0000-000000000003', 'm1', 'Budi Santoso', '2401', '{"id":"m1","nama":"Budi Santoso","nim":"2401","hp":"0812"}');

set local role anon;

select is((public.member_login('cccccc', '2401', 'budi  santoso') ->> 'me'), 'm1', 'login berhasil (kode/nama tidak peka huruf besar)');
select ok(not ((public.member_login('CCCCCC', '2401', 'Budi Santoso') -> 'mem' -> 0) ? 'hp'), 'nomor HP tidak ikut terkirim');
select is(public.member_login('CCCCCC', '2401', 'Salah Nama') ->> 'error', 'TIDAK_COCOK', 'nama salah ditolak');
select is(public.member_login('ZZZZZZ', '2401', 'Budi Santoso') ->> 'error', 'TIDAK_COCOK', 'kode salah ditolak');
do $$ begin for i in 1..4 loop perform public.member_login('CCCCCC', '2401', 'Salah Nama'); end loop; end $$;
select is(public.member_login('CCCCCC', '2401', 'Salah Nama') ->> 'error', 'TERLALU_BANYAK', 'diblokir setelah 5x gagal');
select is(public.member_login('CCCCCC', '2401', 'Budi Santoso') ->> 'error', 'TERLALU_BANYAK', 'data benar pun ditahan saat diblokir');
select throws_ok($$ select * from public.member_login_attempt $$, '42501', null, 'tabel percobaan tertutup untuk anon');

select * from finish();
rollback;

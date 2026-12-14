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

select is((public.member_login('cccccc', ' 2401 ') ->> 'me'), 'm1', 'login berhasil (kode tidak peka huruf besar, spasi NIM diabaikan)');
select ok(not ((public.member_login('CCCCCC', '2401') -> 'mem' -> 0) ? 'hp'), 'nomor HP tidak ikut terkirim');
select is(public.member_login('CCCCCC', '9999') ->> 'error', 'TIDAK_COCOK', 'NIM salah ditolak');
select is(public.member_login('ZZZZZZ', '2401') ->> 'error', 'TIDAK_COCOK', 'kode salah ditolak');
do $$ begin for i in 1..4 loop perform public.member_login('CCCCCC', '9999'); end loop; end $$;
select is(public.member_login('CCCCCC', '9999') ->> 'error', 'TERLALU_BANYAK', 'diblokir setelah 5x gagal');
select is(public.member_login('CCCCCC', '2401') ->> 'error', 'TERLALU_BANYAK', 'data benar pun ditahan saat diblokir');
select throws_ok($$ select * from public.member_login_attempt $$, '42501', null, 'tabel percobaan tertutup untuk anon');

select * from finish();
rollback;

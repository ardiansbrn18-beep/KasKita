-- Tes RLS (pgTAP). Jalankan: npx supabase test db
begin;
select plan(4);

insert into auth.users (id, instance_id, aud, role, email)
values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'a@test.id'),
       ('00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'b@test.id');

insert into public.organisasi (id, owner_id, nama, kode)
values ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000a1', 'Org A', 'AAAAAA'),
       ('20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-0000000000b2', 'Org B', 'BBBBBB');
insert into public.transaksi (org_id, id, tgl, jenis, jumlah, data)
values ('10000000-0000-0000-0000-000000000001', 't1', '2026-01-01', 'masuk', 1000, '{}');

set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}';

select is((select count(*)::int from public.organisasi), 1, 'B hanya melihat organisasinya sendiri');
select is((select count(*)::int from public.transaksi), 0, 'B tidak bisa membaca transaksi Org A');
select throws_ok(
  $$ insert into public.transaksi (org_id, id, tgl, jenis, jumlah, data)
     values ('10000000-0000-0000-0000-000000000001', 't2', '2026-01-02', 'masuk', 1, '{}') $$,
  '42501', null, 'B tidak bisa menulis ke Org A');

set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
select is((select count(*)::int from public.transaksi), 1, 'A bisa membaca transaksinya sendiri');

select * from finish();
rollback;

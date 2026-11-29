/**
 * Impor file cadangan lama (.json dari prototipe KasKita) ke Supabase.
 * Pakai service role key (JANGAN dipakai di browser / jangan di-commit).
 *
 *   SUPABASE_URL=... SUPABASE_SERVICE_KEY=... OWNER_EMAIL=bendahara@mail.com \
 *   node scripts/migrate-localstorage.js kaskita-cadangan-2026-11-29.json
 *
 * Alternatif tanpa skrip: login lalu Pengaturan > Pulihkan data.
 */
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { ENTITIES, listOf, toRow } from '../src/core/entities.js';

const [file] = process.argv.slice(2);
const { SUPABASE_URL, SUPABASE_SERVICE_KEY, OWNER_EMAIL } = process.env;
if (!file || !SUPABASE_URL || !SUPABASE_SERVICE_KEY || !OWNER_EMAIL) {
  console.error('Pemakaian: lihat komentar di atas file ini.');
  process.exit(1);
}

const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });
const backup = JSON.parse(readFileSync(file, 'utf8'));

const { data: users, error: ue } = await db.auth.admin.listUsers({ perPage: 1000 });
if (ue) throw ue;
const owner = users.users.find((u) => u.email === OWNER_EMAIL);
if (!owner) throw new Error('User dengan email itu belum terdaftar. Daftar dulu lewat aplikasi.');

const set = backup.set || {};
const kode = (set.org && set.org.kode) || Math.random().toString(36).slice(2, 8).toUpperCase();
const { data: org, error: oe } = await db
  .from('organisasi')
  .upsert(
    { owner_id: owner.id, nama: set.org && set.org.nama, kode, pengaturan: set, kategori: backup.kat || {} },
    { onConflict: 'owner_id' },
  )
  .select('id')
  .single();
if (oe) throw oe;

const S = { ...backup, iur: backup.iur || {} };
for (const e of ENTITIES) {
  const rows = listOf(e, S).map((x) => toRow(e, org.id, x));
  for (let i = 0; i < rows.length; i += 200) {
    const { error } = await db.from(e.table).upsert(rows.slice(i, i + 200), { onConflict: 'org_id,id' });
    if (error) throw error;
  }
  console.log(`${e.table}: ${rows.length} baris`);
}
console.log('Selesai.');

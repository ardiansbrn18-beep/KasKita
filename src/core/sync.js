/**
 * Lapisan data: menggantikan localStorage prototipe.
 * - hydrate(): muat data organisasi milik user yang login ke objek S.
 * - save(): dipanggil UI setelah mengubah S; perubahan dikirim ke Supabase
 *   (hanya baris yang berubah/terhapus, di-debounce).
 * Keamanan ada di database (RLS), bukan di sini.
 */
import { supabase } from './supabase.js';
import { ENTITIES, listOf, idOf, toRow } from './entities.js';
import { friendlyError } from './errors.js';

const DEFAULT_SET = { nom: 20000, mulai: 6, jml: 6, tahun: 2026, awal: 0, batas: 500000 };
const DEFAULT_KM = ['Iuran Anggota', 'Donasi', 'Sponsor', 'Lainnya'];
const DEFAULT_KK = ['Kegiatan', 'Konsumsi', 'Perlengkapan', 'Transportasi', 'Operasional'];
const CHUNK = 200;
const PAGE = 1000;

let orgId = null;
let snap = {}; // { key: Map(id -> json) } kondisi terakhir yang sudah tersimpan di server
let metaSnap = '';
let timer = null;
let chain = Promise.resolve();

const chunks = (a) =>
  Array.from({ length: Math.ceil(a.length / CHUNK) }, (_, i) => a.slice(i * CHUNK, (i + 1) * CHUNK));
const metaNow = () => JSON.stringify({ set: S.set, kat: { km: KM, kk: KK } });

export const getOrgId = () => orgId;

export function ensureRek() {
  if (!S.rek || !S.rek.length) {
    S.rek = [{ id: 'r1', nama: 'Kas Tunai', tipe: 'Tunai', awal: S.set.awal || 0 }];
    S.set.awal = 0;
  }
}

export function resetData() {
  Object.assign(S, {
    tx: [],
    mem: [],
    iur: {},
    log: [],
    aju: [],
    pro: [],
    opn: [],
    rek: [],
    trf: [],
    set: { ...DEFAULT_SET },
    q: '',
    j: '',
    b: '',
    lb: '',
    d1: '',
    d2: '',
    db: '',
    sq: '',
    ps: '',
    pg: 1,
    view: 'dashboard',
    hs: undefined,
    lg: undefined,
  });
  KM.splice(0, KM.length, ...DEFAULT_KM);
  KK.splice(0, KK.length, ...DEFAULT_KK);
  orgId = null;
  snap = {};
  metaSnap = '';
}

async function fetchAll(table) {
  const out = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from(table)
      .select('data')
      .eq('org_id', orgId)
      .order('seq')
      .range(from, from + PAGE - 1);
    if (error) throw error;
    out.push(...data);
    if (data.length < PAGE) break;
  }
  return out.map((r) => r.data);
}

/** Muat organisasi milik user. Mengembalikan false bila user belum punya organisasi. */
export async function hydrate(userId) {
  resetData();
  const { data: org, error } = await supabase
    .from('organisasi')
    .select('id,pengaturan,kategori')
    .eq('owner_id', userId)
    .maybeSingle();
  if (error) throw error;
  if (!org) return false;
  orgId = org.id;
  S.set = Object.assign({}, DEFAULT_SET, org.pengaturan);
  const k = org.kategori;
  if (k && Array.isArray(k.km) && Array.isArray(k.kk)) {
    KM.splice(0, KM.length, ...k.km);
    KK.splice(0, KK.length, ...k.kk);
  }
  for (const e of ENTITIES) {
    const rows = await fetchAll(e.table);
    if (e.key === 'iur') {
      S.iur = {};
      rows.forEach((r) => (S.iur[r.id] = r.status));
    } else {
      S[e.key] = rows;
      if (e.key === 'log') S.log.sort((a, b) => String(b.t).localeCompare(String(a.t)));
    }
    snap[e.key] = new Map(listOf(e, S).map((x) => [idOf(e, x), JSON.stringify(x)]));
  }
  metaSnap = metaNow();
  if (!S.rek.length) {
    ensureRek();
    save();
  }
  return true;
}

async function flush() {
  if (!orgId || !supabase) return;
  try {
    for (const e of ENTITIES) {
      const cur = new Map();
      for (const x of listOf(e, S)) cur.set(idOf(e, x), x);
      const old = snap[e.key] || new Map();
      const up = [];
      const del = [];
      cur.forEach((x, id) => {
        const j = JSON.stringify(x);
        if (old.get(id) !== j) up.push([id, j, x]);
      });
      old.forEach((_, id) => !cur.has(id) && del.push(id));
      for (const part of chunks(up)) {
        const { error } = await supabase.from(e.table).upsert(
          part.map(([, , x]) => toRow(e, orgId, x)),
          { onConflict: 'org_id,id' },
        );
        if (error) throw error;
      }
      for (const part of chunks(del)) {
        const { error } = await supabase.from(e.table).delete().eq('org_id', orgId).in('id', part);
        if (error) throw error;
      }
      const next = new Map(old);
      up.forEach(([id, j]) => next.set(id, j));
      del.forEach((id) => next.delete(id));
      snap[e.key] = next;
    }
    const meta = metaNow();
    if (meta !== metaSnap) {
      const o = S.set.org;
      const patch = { pengaturan: S.set, kategori: { km: KM, kk: KK } };
      if (o && o.nama) patch.nama = o.nama;
      const { error } = await supabase.from('organisasi').update(patch).eq('id', orgId);
      if (error) throw error;
      metaSnap = meta;
    }
  } catch (err) {
    toast('Gagal menyimpan ke server: ' + friendlyError(err));
  }
}

/** Dipanggil UI setiap kali S berubah (menggantikan save() localStorage). */
export function save() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    chain = chain.then(flush);
  }, 400);
}

export function flushNow() {
  clearTimeout(timer);
  chain = chain.then(flush);
  return chain;
}

/** Buat (atau timpa setelah reset) baris organisasi milik user, lalu kirim semua data. */
export async function createOrg() {
  const o = S.set.org;
  const { data, error } = await supabase
    .from('organisasi')
    .upsert(
      { owner_id: S.user.id, nama: o.nama, kode: o.kode, pengaturan: S.set, kategori: { km: KM, kk: KK } },
      { onConflict: 'owner_id' },
    )
    .select('id')
    .single();
  if (error) throw error;
  orgId = data.id;
  metaSnap = '';
  ensureRek();
  await flushNow();
}

addEventListener('pagehide', () => flushNow());

Object.assign(globalThis, { save, ensureRek, createOrg });

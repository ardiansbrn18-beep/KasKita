/**
 * State aplikasi (S), registry halaman (V), state form grafik (FM).
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
const S = {
  role: null,
  me: null,
  acc: [],
  tab: 'masuk',
  view: 'dashboard',
  tx: [],
  mem: [],
  iur: {},
  log: [],
  aju: [],
  pro: [],
  opn: [],
  rek: [],
  trf: [],
  set: { nom: 20000, mulai: 6, jml: 6, tahun: 2026, awal: 0, batas: 500000 },
  q: '',
  j: '',
  b: '',
  pg: 1,
  lb: '',
};

const V = {};

globalThis.FM = [];

Object.assign(globalThis, { S, V });
export { S, V };

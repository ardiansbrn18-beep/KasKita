/**
 * Helper DOM: $, uid, esc, gv, val, opt, penjaga input angka.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
const $ = (s) => document.querySelector(s),
  uid = () => Math.random().toString(36).slice(2, 9);

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

document.addEventListener(
  'input',
  (e) => {
    const t = e.target;
    if (t.tagName !== 'INPUT') return;
    if (t.inputMode === 'numeric') {
      const d = t.value.replace(/\D/g, '');
      if (d.length > 10) t.value = d.slice(0, 10);
    } else if (t.type === 'number' && +t.value > 9999999999) t.value = 9999999999;
  },
  true,
);

const gv = (i) => $('#' + i).value.trim();

const ini = (n) =>
  (n || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.target.tagName !== 'INPUT' || e.target.type === 'checkbox') return;
  const b = e.target.closest('.box');
  if (!b) return;
  const p = b.querySelector('.fm .btn.p');
  if (p) {
    e.preventDefault();
    p.click();
  }
});

const val = (o, k) => o.querySelector('[name=' + k + ']').value.trim();

const opt = (a, v) => a.map((x) => `<option ${x === v ? 'selected' : ''}>${x}</option>`).join('');

Object.assign(globalThis, { $, uid, esc, gv, ini, val, opt });
export { $, uid, esc, gv, ini, val, opt };

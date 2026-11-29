/**
 * Modal dialog dan konfirmasi.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
function modal(title, body, ok, okt) {
  const o = document.createElement('div');
  o.className = 'ov';
  o.innerHTML = `<div class="md" role="dialog" aria-modal="true" aria-labelledby="mt"><h3 id="mt">${title}</h3><div class="fm">${body}</div><div class="act"><button class="btn" id="mc">Batal</button><button class="btn p" id="mo">${okt || 'Simpan'}</button></div></div>`;
  document.body.appendChild(o);
  const pf = document.activeElement,
    c = () => {
      if (o.cl) return;
      o.cl = 1;
      document.removeEventListener('keydown', kd);
      o.querySelectorAll('[id]').forEach((z) => z.removeAttribute('id'));
      o.classList.add('out');
      setTimeout(() => {
        o.remove();
        if (pf && pf.isConnected) pf.focus();
      }, 150);
    },
    kd = (e) => {
      if (e.key === 'Escape') c();
      if (e.key === 'Tab') {
        const q = [...o.querySelectorAll('input,select,textarea,button,a[href]')].filter((z) => !z.disabled);
        if (!q.length) return;
        const a = q[0],
          b = q[q.length - 1];
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault();
          b.focus();
        } else if (!e.shiftKey && document.activeElement === b) {
          e.preventDefault();
          a.focus();
        }
      }
    };
  document.addEventListener('keydown', kd);
  o.querySelector('#mc').onclick = c;
  o.querySelector('#mo').onclick = () => {
    if (o.cl) return;
    if (ok(o) !== false) c();
  };
  (o.querySelector('input,select,textarea') || o.querySelector('#mo')).focus();
}

const sure = (m, f, l) =>
  modal(
    'Konfirmasi',
    `<p>${m}</p>`,
    () => {
      f();
    },
    l || 'Ya, hapus',
  );

Object.assign(globalThis, { modal, sure });
export { modal, sure };

/**
 * Halaman Log Aktivitas.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
V.audit = () => {
  $('#pg').innerHTML =
    `<div class="card"><div class="tw"><table><thead><tr><th>Waktu</th><th>Pelaku</th><th>Aktivitas</th></tr></thead><tbody>${S.log
      .slice(0, S.lg || 20)
      .map(
        (l) =>
          `<tr><td class="nw">${new Date(l.t).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</td><td>${l.u}</td><td>${esc(l.a)}</td></tr>`,
      )
      .join(
        '',
      )}</tbody></table></div>${S.log.length > (S.lg || 20) ? '<div class="pgr"><button class="btn s" onclick="S.lg=(S.lg||20)+20;V.audit()">Tampilkan lebih banyak</button></div>' : ''}</div>`;
};

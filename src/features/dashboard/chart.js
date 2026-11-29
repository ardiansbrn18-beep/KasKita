/**
 * Grafik arus kas (SVG).
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
const fmS = (n) =>
  n >= 1e6 && n % 5e5 === 0
    ? (n / 1e6 + '').replace('.', ',') + ' jt'
    : n >= 1e3
      ? (n / 1e3 + '').replace('.', ',') + ' rb'
      : '' + n;

function flow(m) {
  const el = $('#fc');
  if (!el) return;
  const n = m.length;
  if (!n || !m.some((a) => a.i || a.o)) {
    el.innerHTML =
      '<h3>Arus kas per bulan</h3><div class="empty">Belum ada transaksi pada periode ini.</div>';
    return;
  }
  const hs = S.hs || (S.hs = { i: 0, o: 0 }),
    SR = [
      ['i', 'Pemasukan', 'var(--pr)'],
      ['o', 'Pengeluaran', 'var(--out)'],
    ],
    on = SR.filter((a) => !hs[a[0]]);
  const W = Math.max(300, el.clientWidth),
    H = W < 480 ? 240 : 300,
    L = W < 480 ? 42 : 50,
    R = 12,
    T = 14,
    B = 28,
    PD = W < 480 ? 14 : 22,
    pw = W - L - R,
    ph = H - T - B;
  const mx = Math.max(0, ...m.flatMap((a) => on.map((z) => a[z[0]]))),
    nc = (v) => {
      if (v <= 0) return 4;
      const p = 10 ** Math.floor(Math.log10(v)),
        f = v / p;
      return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 4 ? 4 : f <= 6 ? 6 : f <= 8 ? 8 : 10) * p;
    },
    ym = nc(mx);
  const X = (k) => L + PD + (n > 1 ? (k * (pw - 2 * PD)) / (n - 1) : (pw - 2 * PD) / 2),
    Y = (v) => T + ph - (v / ym) * ph;
  const path = (k) => m.map((a, j) => (j ? 'L' : 'M') + X(j).toFixed(1) + ' ' + Y(a[k]).toFixed(1)).join(' ');
  const grid = [0, 1, 2, 3, 4]
    .map((t) => {
      const y = Y((ym * t) / 4);
      return `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" stroke="var(--bd)" ${t ? 'stroke-dasharray="3 4"' : ''}/><text x="${L - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--mu)">${fmS((ym * t) / 4)}</text>`;
    })
    .join('');
  const lbl = m
    .map(
      (a, k) =>
        `<text x="${X(k)}" y="${H - 8}" text-anchor="middle" font-size="11.5" fill="var(--mu)">${BLN[S.set.mulai + k] || ''}</text>`,
    )
    .join('');
  const defs = SR.map(
    (z) =>
      `<linearGradient id="g${z[0]}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${z[2]};stop-opacity:.22"/><stop offset="1" style="stop-color:${z[2]};stop-opacity:0"/></linearGradient>`,
  ).join('');
  const ser = on
    .map(
      (z) =>
        `<path d="${path(z[0])} L${X(n - 1)} ${Y(0)} L${X(0)} ${Y(0)}Z" fill="url(#g${z[0]})"/><path d="${path(z[0])}" fill="none" stroke="${z[2]}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>${m.map((a, k) => `<circle cx="${X(k)}" cy="${Y(a[z[0]])}" r="3.2" fill="var(--cd)" stroke="${z[2]}" stroke-width="2"/>`).join('')}`,
    )
    .join('');
  const hov = on
    .map(
      (z) =>
        `<circle class="hd" data-k="${z[0]}" r="6" fill="${z[2]}" stroke="var(--cd)" stroke-width="2.5" style="display:none"/>`,
    )
    .join('');
  const net = m.reduce((t, a) => t + a.i - a.o, 0);
  el.innerHTML = `<div class="fl"><div><h3>Arus kas per bulan</h3><small>Selisih periode ini <b class="${net < 0 ? 'out' : 'in'}">${net < 0 ? '−' : '+'}${rp(Math.abs(net))}</b> · arahkan kursor ke grafik untuk detail</small></div><div class="lg">${SR.map((z) => `<button class="lgb ${hs[z[0]] ? 'off' : ''}" style="--c:${z[2]}" onclick="fLg('${z[0]}')" aria-pressed="${!hs[z[0]]}"><i></i>${z[1]}</button>`).join('')}</div></div><svg id="fs" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik garis pemasukan dan pengeluaran per bulan"><defs>${defs}</defs>${grid}${lbl}<g class="fa">${ser}</g><line id="fx" y1="${T}" y2="${T + ph}" stroke="var(--mu)" stroke-dasharray="4 4" style="display:none"/>${hov}<rect x="${L}" y="${T}" width="${pw}" height="${ph}" fill="transparent"/></svg><div class="ft" id="ft" hidden></div>`;
  const sv = $('#fs'),
    tp = $('#ft'),
    xl = $('#fx'),
    hd = [...sv.querySelectorAll('.hd')];
  const hide = () => {
    tp.hidden = true;
    xl.style.display = 'none';
    hd.forEach((c) => (c.style.display = 'none'));
  };
  const mv = (e) => {
    const r = sv.getBoundingClientRect(),
      px = ((e.clientX - r.left) * W) / r.width;
    let k = n > 1 ? Math.round((px - L - PD) / ((pw - 2 * PD) / (n - 1))) : 0;
    k = Math.max(0, Math.min(n - 1, k));
    const a = m[k],
      x = X(k);
    xl.setAttribute('x1', x);
    xl.setAttribute('x2', x);
    xl.style.display = '';
    hd.forEach((c) => {
      c.setAttribute('cx', x);
      c.setAttribute('cy', Y(a[c.dataset.k]));
      c.style.display = '';
    });
    tp.innerHTML = `<b>${BLN[S.set.mulai + k] || ''} ${S.set.tahun}</b>${on.map((z) => `<div><span><i style="background:${z[2]}"></i>${z[1]}</span><b style="display:inline;margin:0">${rp(a[z[0]])}</b></div>`).join('')}${on.length > 1 ? `<div style="border-top:1px solid rgba(255,255,255,.2);margin-top:4px;padding-top:4px"><span>Selisih</span><b style="display:inline;margin:0">${a.i - a.o < 0 ? '−' : ''}${rp(Math.abs(a.i - a.o))}</b></div>` : ''}`;
    tp.hidden = false;
    const tw = tp.offsetWidth,
      sx = (x * r.width) / W;
    tp.style.left = Math.max(0, Math.min(r.width - tw, sx > r.width / 2 ? sx - tw - 14 : sx + 14)) + 'px';
    tp.style.top = sv.offsetTop + 8 + 'px';
  };
  sv.addEventListener('pointermove', mv);
  sv.addEventListener('pointerdown', mv);
  sv.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') hide();
  });
}

function fLg(k) {
  const h = S.hs || (S.hs = { i: 0, o: 0 });
  if (!h[k] && Object.values(h).filter(Boolean).length >= 1) return;
  h[k] = h[k] ? 0 : 1;
  flow(FM);
}

addEventListener('resize', () => {
  if (FM.length && $('#fc')) flow(FM);
});

Object.assign(globalThis, { fmS, flow, fLg });
export { fmS, flow, fLg };

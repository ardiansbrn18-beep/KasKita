/**
 * Cadangan, pemulihan, dan reset data.
 *
 * Catatan Fase 1: logika UI dipindahkan apa adanya dari prototipe KasKita (satu file).
 * Fungsi didaftarkan ke globalThis karena template HTML memakai onclick="..." inline.
 * Jalankan "npm run format" sekali setelah npm install agar kode dirapikan.
 */
const TA =
  'width:100%;height:220px;font:12px monospace;background:var(--cd);color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:8px';

function cad() {
  modal(
    'Cadangan data',
    `<p class="mu" style="margin-bottom:10px">Unduh sebagai file lalu simpan di tempat aman (Drive atau flashdisk). Untuk memulihkan, pilih file ini lewat tombol Pulihkan.</p><button class="btn p" style="width:100%;margin-bottom:12px" onclick="dlCad()">Unduh file cadangan</button><details><summary class="mu" style="cursor:pointer;margin-bottom:8px">Atau salin sebagai teks</summary><textarea readonly style="${TA}" onfocus="this.select();markBk()">${esc(JSON.stringify({ tx: S.tx, mem: S.mem, iur: S.iur, log: S.log, aju: S.aju, pro: S.pro, opn: S.opn, rek: S.rek, trf: S.trf, set: S.set, kat: { km: KM, kk: KK } }))}</textarea></details>`,
    () => {},
    'Tutup',
  );
}

function markBk() {
  S.set.lastBackup = new Date().toISOString();
  save();
}

async function dlCad() {
  const fn = 'kaskita-cadangan-' + hari() + '.json',
    data = new TextEncoder().encode(
      JSON.stringify({
        tx: S.tx,
        mem: S.mem,
        iur: S.iur,
        log: S.log,
        aju: S.aju,
        pro: S.pro,
        opn: S.opn,
        rek: S.rek,
        trf: S.trf,
        set: S.set,
        kat: { km: KM, kk: KK },
      }),
    );
  let dw = null;
  if (dw) {
    await dw.save({ filename: fn, data });
    markBk();
    toast('File cadangan siap');
    logA('Mengunduh cadangan data');
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  a.download = fn;
  document.body.appendChild(a);
  a.click();
  a.remove();
  markBk();
  toast('File cadangan diunduh');
  logA('Mengunduh cadangan data');
}

function rdCad(inp) {
  const f = inp.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    const t = document.querySelector('textarea[name=js]');
    if (t) {
      t.value = r.result;
      toast('File dimuat, tekan Pulihkan');
    }
  };
  r.onerror = () => toast('File gagal dibaca');
  r.readAsText(f);
}

function pul() {
  modal(
    'Pulihkan data',
    `<p class="mu" style="margin-bottom:10px">Pilih file cadangan (.json). Data saat ini akan diganti.</p><input type="file" accept=".json,application/json" onchange="rdCad(this)" style="margin-bottom:10px"><textarea name="js" placeholder="Atau tempel teks cadangan di sini" style="${TA}"></textarea>`,
    (o) => {
      let d;
      try {
        d = JSON.parse(val(o, 'js'));
      } catch (e) {
        toast('Teks cadangan tidak valid');
        return false;
      }
      if (!d || !Array.isArray(d.tx) || !Array.isArray(d.mem) || !d.iur || typeof d.iur !== 'object') {
        toast('Format cadangan tidak dikenali');
        return false;
      }
      S.tx = d.tx;
      S.mem = d.mem;
      S.iur = d.iur;
      S.log = Array.isArray(d.log) ? d.log : [];
      S.aju = Array.isArray(d.aju) ? d.aju : [];
      S.pro = Array.isArray(d.pro) ? d.pro : [];
      S.opn = Array.isArray(d.opn) ? d.opn : [];
      S.trf = Array.isArray(d.trf) ? d.trf : [];
      S.rek =
        Array.isArray(d.rek) && d.rek.length
          ? d.rek
          : [{ id: 'r1', nama: 'Kas Tunai', tipe: 'Tunai', awal: (d.set && d.set.awal) || 0 }];
      S.set = Object.assign({ nom: 20000, mulai: 6, jml: 6, tahun: 2026, awal: 0, batas: 500000 }, d.set);
      if (d.kat && Array.isArray(d.kat.km) && Array.isArray(d.kat.kk)) {
        KM.splice(0, KM.length, ...d.kat.km);
        KK.splice(0, KK.length, ...d.kat.kk);
      }
      logA('Memulihkan data dari cadangan');
      save();
      toast('Data dipulihkan');
      V.pengaturan();
    },
    'Pulihkan',
  );
}

function rst() {
  sure('Hapus semua data organisasi dan mulai dari awal? Akun Bendahara tetap ada.', () => {
    S.tx = [];
    S.mem = [];
    S.iur = {};
    S.log = [];
    S.aju = [];
    S.pro = [];
    S.opn = [];
    S.trf = [];
    S.rek = [];
    S.set = { nom: 20000, mulai: 6, jml: 6, tahun: 2026, awal: 0, batas: 500000 };
    S.q = S.j = S.b = S.lb = '';
    S.d1 = S.d2 = '';
    KM.splice(0, KM.length, 'Iuran Anggota', 'Donasi', 'Sponsor', 'Lainnya');
    KK.splice(0, KK.length, 'Kegiatan', 'Konsumsi', 'Perlengkapan', 'Transportasi', 'Operasional');
    ensureRek();
    save();
    toast('Data direset');
    app();
  });
}

Object.assign(globalThis, { TA, cad, markBk, dlCad, rdCad, pul, rst });
export { TA, cad, markBk, dlCad, rdCad, pul, rst };

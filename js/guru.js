/* Panel guru: markah, soalan, muat naik, kata laluan */
(() => {
  const { h, teks, arah, api, uid } = TT, $ = id => document.getElementById(id), utama = $('utama'), { j, ralat } = Guru, { angka, papar } = Bahasa;
  const S = { tab: 'markah', sets: [], draf: null, ubah: false, tapis: { kelas: '', setId: '' } };
  const masuk = () => sessionStorage.getItem('fb-token');
  const status = (s, ralat) => h('p', { className: ralat ? 'ralat' : 'nota', role: 'status', textContent: s });
  const tarikh = s => new Date(s).toLocaleString({ ms: 'ms-MY', ar: 'ar-EG', en: 'en-GB' }[document.documentElement.lang], { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  const peratus = (b, s) => b + s ? angka(Math.round(b / (b + s) * 100)) + (Bahasa.arab ? '٪' : '%') : '–';
  const klon = s => JSON.parse(JSON.stringify(s));
  addEventListener('beforeunload', e => { if (S.ubah) e.preventDefault(); });
  const bolehTinggal = () => !S.ubah || confirm(j('Perubahan soalan belum disimpan. Tinggalkan juga?'));

  async function buat(btn, fn, papar) {
    const asal = btn?.textContent; if (btn) { btn.disabled = true; btn.textContent = j('Sekejap…'); }
    try { return await fn(); }
    catch (e) { if (e.code === 'AUTH') { sessionStorage.removeItem('fb-token'); S.ubah ? papar(status(ralat(e.message) + j(' Buka panel guru dalam tab lain untuk menyalin perubahan anda.'), true)) : logMasuk(e.message); } else papar(status(ralat(e.message), true)); }
    finally { if (btn) { btn.disabled = false; btn.textContent = asal; } }
  }

  // ---------- Log masuk ----------
  function logMasuk(mesej = '') {
    $('keluar').hidden = true;
    if (!TT.sedia) return utama.replaceChildren(h('div', { className: 'log' }, h('h2', { textContent: j('Database belum disambung') }), h('p', { textContent: j('Ikut PANDUAN-PEMASANGAN.md untuk memasang Apps Script, kemudian tampal URL /exec dalam js/config.js.') })));
    const m = h('div', {}, mesej && status(ralat(mesej), true)), b = h('button', { className: 'btn utama', textContent: j('Log masuk') });
    const i = h('input', { type: 'password', autocomplete: 'current-password', required: true });
    utama.replaceChildren(h('form', { className: 'log', onsubmit: e => { e.preventDefault(); buat(b, async () => { sessionStorage.setItem('fb-token', (await api('login', { sandi: i.value })).token); await mula(); }, x => m.replaceChildren(x)); } },
      h('h2', { textContent: j('Log masuk guru') }), h('label', { className: 'medan' }, j('Kata laluan'), i), b, m));
    i.focus();
  }
  $('keluar').onclick = () => { if (bolehTinggal()) { S.ubah = false; sessionStorage.removeItem('fb-token'); logMasuk(); } };

  async function mula() { $('keluar').hidden = false; utama.replaceChildren(status(j('Memuatkan…'))); TT.hantar(); S.sets = (await api('boot')).sets; rangka(); }
  let badan;
  function rangka() {
    const T = [['markah', j('Jawapan pelajar')], ['soalan', j('Soalan')], ['akaun', j('Kata laluan')]];
    badan = h('div', { className: 'bahagian' });
    utama.replaceChildren(h('div', { className: 'tab', role: 'tablist' }, T.map(([k, n]) => h('button', { role: 'tab', textContent: n, 'aria-selected': String(S.tab === k), onclick: () => { if (k === S.tab || !bolehTinggal()) return; S.ubah = false; S.draf = null; S.tab = k; rangka(); } }))), badan);
    ({ markah, soalan, akaun })[S.tab]();
  }
  function jadual(kepala, baris) {
    return h('div', { className: 'tatal' }, h('table', {}, h('thead', {}, h('tr', {}, kepala.map(([n, no]) => h('th', { textContent: n, className: no ? 'no' : '' })))),
      h('tbody', {}, baris.map(r => h('tr', {}, r.map((c, i) => c instanceof Node ? h('td', { className: kepala[i][1] ? 'no' : '' }, c) : h('td', { textContent: c, dir: kepala[i][1] ? 'ltr' : arah(c), className: kepala[i][1] ? 'no' : '' })))))));
  }

  // ---------- Jawapan pelajar ----------
  const keputusan = r => r.pemenang ? j(r.selesai ? '{0} menang' : '{0} di hadapan', r.pemenang) : r.selesai ? j('Semua kad dibuka') : r.ramai ? j('Seri') : j('Belum semua kad dibuka');
  const pilihanMurid = x => h('span', { className: x.betul ? 'tanda-betul' : 'tanda-salah', dir: arah(papar(x.pilihan)), textContent: (x.betul ? '✓ ' : '✗ ') + papar(x.pilihan) });
  async function markah() {
    const isi = badan, m = h('div'); isi.replaceChildren(status(j('Memuatkan jawapan…')));
    const d = await buat(null, () => api('markah', S.tapis), x => isi.replaceChildren(x)); if (!d || badan !== isi) return;
    const pilih = (label, k, ops) => { const s = h('select', { onchange: e => { S.tapis[k] = e.target.value; markah(); } }, ops.map(([v, n]) => h('option', { value: v, textContent: n }))); s.value = S.tapis[k]; return h('label', { className: 'medan' }, label, s); };
    const pemain = d.pemain.sort((a, b) => b.betul - a.betul || a.salah - b.salah), soal = d.soalan.sort((a, b) => b.salah / (b.betul + b.salah) - a.salah / (a.betul + a.salah) || b.salah - a.salah);
    const excel = h('button', { className: 'btn', textContent: j('Muat turun Excel'), disabled: !d.permainan.length, onclick: () => buat(excel, async () => {
      const semua = (await api('jawapan', S.tapis)).jawapan;
      await Import.tulisExcel(j('jawapan-flipcard-bingo.xlsx'), [
        [j('Jawapan'), [['Tarikh', 'Kelas', 'Topik', 'Pelajar', 'Teks soalan', 'Dijawab', 'Jawapan betul', 'Keputusan'].map(k => j(k)), ...semua.map(x => [tarikh(x.masa), x.kelas, papar(x.set), x.pemain, papar(x.soalan), papar(x.pilihan), x.jawapanBetul, j(x.betul ? 'Betul' : 'Salah')])]],
        [j('Senarai pelajar'), [['Nama', 'Kelas', 'Betul', 'Salah', 'Peratus'].map(k => j(k)), ...pemain.map(p => [p.nama, p.kelas, p.betul, p.salah, peratus(p.betul, p.salah)])]],
        [j('Soalan'), [['Teks soalan', 'Jawapan betul', 'Betul', 'Salah', 'Peratus betul'].map(k => j(k)), ...soal.map(s => [s.soalan, s.jawapan, s.betul, s.salah, peratus(s.betul, s.salah)])]]]);
    }, x => m.replaceChildren(x)) });
    isi.replaceChildren(h('div', { className: 'bar' }, pilih(j('Kelas'), 'kelas', [['', j('Semua kelas')], ...d.kelas.map(k => [k, k])]), pilih(j('Topik'), 'setId', [['', j('Semua topik')], ...S.sets.map(s => [s.id, s.tajuk])]), h('div', { className: 'bar kanan-bar' }, h('button', { className: 'btn', textContent: j('Muat semula'), onclick: markah }), excel)), m,
      ...(d.permainan.length ? [
        h('section', {}, h('h2', { textContent: j('Senarai pelajar') }), jadual([[j('Nama')], [j('Kelas')], [j('Betul'), 1], [j('Salah'), 1], [j('Peratus'), 1], ['']], pemain.map(p => [p.nama, p.kelas || '–', angka(p.betul), angka(p.salah), peratus(p.betul, p.salah), h('button', { className: 'btn kecil', textContent: j('Semak jawapan'), 'aria-label': j('Semak jawapan {0}', p.nama), onclick: e => butiranPelajar(p, e.target) })]))),
        h('section', {}, h('h2', { textContent: j('Permainan') }), d.jumlah > d.permainan.length && status(j('Memaparkan {0} terkini daripada {1}.', d.permainan.length, d.jumlah)),
          jadual([[j('Tarikh')], [j('Kelas')], [j('Topik')], [j('Keputusan')], [j('Jawapan'), 1], ['']], d.permainan.map(r => [tarikh(r.masa), r.kelas || '–', papar(r.set), keputusan(r), angka(r.bilangan), h('button', { className: 'btn kecil', textContent: j('Semak jawapan'), onclick: e => butiran(r, e.target) })]))),
        h('section', {}, h('h2', { textContent: j('Soalan paling sukar') }), jadual([[j('Teks soalan')], [j('Jawapan betul')], [j('Betul'), 1], [j('Salah'), 1], [j('Peratus betul'), 1]], soal.map(s => [s.soalan, s.jawapan, angka(s.betul), angka(s.salah), peratus(s.betul, s.salah)])))
      ] : [h('p', { className: 'kosong', textContent: j('Belum ada jawapan. Jawapan pelajar muncul di sini selepas satu permainan tamat.') })]));
  }
  const kembali = () => h('button', { className: 'btn', textContent: j('‹ Kembali'), onclick: markah });
  async function butiranPelajar(p, btn) {
    const d = await buat(btn, () => api('jawapan', { ...S.tapis, pemain: p.nama, kelasPemain: p.kelas }), x => btn.closest('section').append(x)); if (!d) return;
    badan.replaceChildren(h('div', { className: 'bar' }, kembali()), h('section', {}, teks('h2', p.nama), status(`${p.kelas ? p.kelas + '. ' : ''}${j('{0} betul, {1} salah ({2})', p.betul, p.salah, peratus(p.betul, p.salah))}`),
      jadual([[j('Tarikh')], [j('Topik')], [j('Teks soalan')], [j('Dijawab')], [j('Jawapan betul')]], d.jawapan.map(x => [tarikh(x.masa), papar(x.set), papar(x.soalan), pilihanMurid(x), x.jawapanBetul]))));
    scrollTo(0, 0);
  }
  async function butiran(r, btn) {
    const d = await buat(btn, () => api('match.get', { id: r.id }), x => btn.closest('section').append(x)); if (!d) return;
    const m = h('div'), padam = h('button', { className: 'btn bahaya', textContent: j('Padam rekod'), onclick: () => { if (confirm(j('Padam rekod permainan ini dan semua jawapannya? Ia tidak boleh dikembalikan.'))) buat(padam, async () => { await api('match.delete', { id: r.id }); markah(); }, x => m.replaceChildren(x)); } });
    badan.replaceChildren(h('div', { className: 'bar' }, kembali(), h('div', { className: 'kanan-bar' }, padam)), m,
      h('section', {}, h('h2', { textContent: keputusan(r) }), status(`${tarikh(r.masa)}${r.kelas ? ' · ' + r.kelas : ''}. ${j('Topik: {0}.', papar(r.set))} ${d.pemain.map(p => j('{0}: {1} mata, {2} bingo', p.nama, p.mata, p.bingo)).join(' · ')}`),
        jadual([[j('Pelajar')], [j('Teks soalan')], [j('Dijawab')], [j('Jawapan betul')], [j('Kad'), 1]], d.jawapan.map(x => [x.pemain, papar(x.soalan), pilihanMurid(x), x.jawapanBetul, angka(x.no)]))));
    scrollTo(0, 0);
  }

  // ---------- Soalan ----------
  const lengkap = s => s.q.trim() && s.a[s.betul]?.trim();
  const topikKosong = () => ({ id: '', tajuk: '', soalan: [] });
  const salinSoalan = L => klon(L).map(s => ({ ...s, id: uid() }));       // id baharu supaya markah setiap topik dikira berasingan
  function buka(draf, ubah = false) { S.draf = draf; S.ubah = ubah; soalan(); scrollTo(0, 0); }
  function senaraiTopik() {
    badan.replaceChildren(
      h('div', { className: 'bar' }, h('h2', { textContent: j('{0} topik', S.sets.length) }), h('div', { className: 'kanan-bar' }, h('button', { className: 'btn utama', textContent: j('+ Tambah topik'), onclick: () => buka(topikKosong()) }))),
      status(j('Topik yang disimpan terus muncul dalam pilihan topik di skrin permainan.')),
      h('div', { className: 'topik' }, S.sets.map(t => h('div', { className: 'kad-topik' },
        h('div', {}, teks('h3', t.tajuk), h('p', { className: 'nota', textContent: j('{0} soalan', t.soalan.length) })),
        h('div', { className: 'bar' }, h('button', { className: 'btn', textContent: j('Buka'), 'aria-label': j('Buka topik {0}', t.tajuk), onclick: () => buka(klon(t)) }),
          h('button', { className: 'btn', textContent: j('Buat salinan'), 'aria-label': j('Buat salinan topik {0}', t.tajuk), onclick: () => buka({ ...klon(t), id: '', tajuk: j('{0} (salinan)', t.tajuk).slice(0, 90), soalan: salinSoalan(t.soalan) }, true) }))))));
  }
  function soalan() {
    if (!S.draf) return senaraiTopik();
    const D = S.draf, m = h('div', { role: 'status' }), senarai = h('div', { className: 'bahagian' }), kira = h('h2'), isi = badan;
    const ubah = () => { S.ubah = true; };
    const lukis = () => { kira.textContent = j('{0} soalan', D.soalan.length); senarai.replaceChildren(...(D.soalan.length ? D.soalan.map(kad) : [h('p', { className: 'kosong', textContent: j('Belum ada soalan. Tambah satu atau muat naik fail.') })])); };
    function kad(s, n) {
      const nama = 'b' + n, el = h('div', { className: 'kad-soalan' }), semak = () => el.classList.toggle('kurang', !lengkap(s)); s.a = [0, 1, 2, 3].map(i => s.a[i] || '');
      const q = h('textarea', { className: 'kotak', rows: 1, value: s.q, dir: 'auto', maxLength: 1000, 'aria-label': j('Soalan {0}', n + 1), oninput: e => { s.q = e.target.value; ubah(); semak(); } });
      el.append(h('div', { className: 'kad-atas' }, h('b', { textContent: angka(n + 1) }), q, h('div', {}, h('button', { className: 'btn bahaya', textContent: j('Padam'), 'aria-label': j('Padam soalan {0}', n + 1), onclick: () => { D.soalan.splice(n, 1); ubah(); lukis(); } }))),
        h('div', { className: 'empat' }, s.a.map((t, i) => h('div', { className: 'opsyen' }, h('input', { type: 'radio', name: nama, checked: s.betul === i, 'aria-label': j('Jawapan {0} betul', i + 1), onchange: () => { s.betul = i; ubah(); semak(); } }),
          h('input', { className: 'kotak', value: t, dir: 'auto', maxLength: 300, placeholder: i ? j('Jawapan {0} (pilihan)', i + 1) : j('Satu jawapan'), 'aria-label': j('Teks jawapan {0}', i + 1), oninput: e => { s.a[i] = e.target.value; ubah(); semak(); } })))));
      semak(); return el;
    }
    const kembali = h('button', { className: 'btn', textContent: j('‹ Semua topik'), onclick: () => { if (bolehTinggal()) buka(null); } });
    // Guna semula soalan daripada topik lain
    const lain = S.sets.filter(t => t.id !== D.id && t.soalan.length), kotakLama = h('div', { className: 'bahagian' });
    function soalanLama(id) {
      const t = lain.find(x => x.id === id); if (!t) return kotakLama.replaceChildren();
      const ada = new Set(D.soalan.map(x => x.q.trim())), tanda = t.soalan.map(x => h('input', { type: 'checkbox', checked: !ada.has(x.q.trim()), onchange: kiraPilih }));
      const semua = h('input', { type: 'checkbox', onchange: e => { tanda.forEach(c => { c.checked = e.target.checked; }); kiraPilih(); } });
      const masuk = h('button', { className: 'btn utama', onclick: () => {
        const baru = salinSoalan(t.soalan.filter((_, i) => tanda[i].checked)); D.soalan.push(...baru); ubah(); lukis(); pilihLama.value = '';
        kotakLama.replaceChildren(status(j('{0} soalan ditambah. Tekan Simpan topik untuk menyimpannya.', baru.length)));
      } });
      function kiraPilih() { const n = tanda.filter(c => c.checked).length; masuk.textContent = j('Tambah {0} soalan', n); masuk.disabled = !n; semua.checked = n === tanda.length; semua.indeterminate = n > 0 && n < tanda.length; }
      kotakLama.replaceChildren(h('div', { className: 'pilih-soalan' }, h('label', {}, semua, h('b', { textContent: j('Pilih semua') })), t.soalan.map((x, i) => h('label', {}, tanda[i], h('span', { dir: arah(x.q) }, x.q, ada.has(x.q.trim()) && h('small', { className: 'nota', textContent: j(' (sudah ada)') }))))), h('div', {}, masuk));
      kiraPilih();
    }
    const pilihLama = h('select', { onchange: e => soalanLama(e.target.value) }, h('option', { value: '', textContent: j('Pilih topik…') }), lain.map(t => h('option', { value: t.id, textContent: j('{0} ({1} soalan)', t.tajuk, t.soalan.length) })));
    const med = (label, k, sifat) => h('label', { className: 'medan' }, label, h('input', { value: D[k], ...sifat, oninput: e => { D[k] = e.target.value; ubah(); } }));
    // Muat naik
    const fail = h('input', { type: 'file', accept: '.xlsx,.xls,.csv,.docx,.pdf', hidden: true, onchange: e => { terima(e.target.files[0]); e.target.value = ''; } });
    const mu = h('div', { role: 'status' }), lepas = h('div', { className: 'lepas' }, h('p', { textContent: j('Letakkan fail Excel, CSV, Word (.docx) atau PDF di sini') }), h('div', { className: 'bar' }, h('button', { className: 'btn', textContent: j('Pilih fail'), onclick: () => fail.click() }), h('button', { className: 'btn', textContent: j('Muat turun templat Excel'), onclick: e => buat(e.target, () => Import.tulisExcel(j('templat-soalan.xlsx'), [[j('Soalan'), [[j('Teks soalan'), ...[1, 2, 3, 4].map(n => j('Lajur jawapan {0}', String(n))), j('Betul')], ['كل إنسان حيوان', 'بعض الحيوان إنسان', 'كل حيوان إنسان', '', '', 1], [j('Ibu negara Malaysia ialah'), 'Ipoh', 'Kuala Lumpur', 'Melaka', 'Kuching', 'B']]]]), x => mu.replaceChildren(x)) })), mu, fail);
    lepas.ondragover = e => { e.preventDefault(); lepas.classList.add('atasnya'); }; lepas.ondragleave = () => lepas.classList.remove('atasnya');
    lepas.ondrop = e => { e.preventDefault(); lepas.classList.remove('atasnya'); terima(e.dataTransfer.files[0]); };
    async function terima(f) {
      if (!f) return; mu.replaceChildren(status(j('Membaca {0}…', f.name)));
      try {
        const baru = await Import.baca(f), kurang = baru.filter(s => s.betul < 0).length;
        const topikBaru = () => { if (bolehTinggal()) { baru.forEach(s => { s.id = uid(); }); buka({ ...topikKosong(), tajuk: f.name.replace(/\.[^.]+$/, '').slice(0, 90), soalan: baru }, true); } };
        const masukkan = ganti => () => { if (ganti && !confirm(j('Ganti semua soalan dalam topik "{0}"? Soalan lama topik ini akan hilang selepas disimpan.', D.tajuk))) return; baru.forEach(s => { s.id = uid(); }); D.soalan = ganti ? baru : [...D.soalan, ...baru]; ubah(); lukis(); mu.replaceChildren(status(j('{0} soalan dimasukkan. Semak di bawah, kemudian tekan Simpan topik.', baru.length))); kira.scrollIntoView({ behavior: 'smooth' }); };
        mu.replaceChildren(h('p', { textContent: j('{0} soalan ditemui dalam {1}.', baru.length, f.name) }), kurang ? status(j('{0} soalan tiada jawapan betul. Soalan itu akan ditanda merah untuk anda pilih jawapannya.', kurang), true) : '',
          h('div', { className: 'bar' }, D.soalan.length ? h('button', { className: 'btn utama', textContent: j('Jadikan topik baharu'), onclick: topikBaru }) : '', h('button', { className: D.soalan.length ? 'btn' : 'btn utama', textContent: j('Tambah pada topik ini'), onclick: masukkan(false) }), D.soalan.length ? h('button', { className: 'btn', textContent: j('Ganti semua soalan'), onclick: masukkan(true) }) : ''));
      } catch (e) { mu.replaceChildren(status(ralat(e.message), true)); }
    }
    const simpan = h('button', { className: 'btn utama', textContent: j('Simpan topik'), onclick: () => {
      const i = D.soalan.findIndex(s => !lengkap(s));
      if (!D.tajuk.trim()) return m.replaceChildren(status(j('Isi nama topik dahulu.'), true));
      if (!D.soalan.length) return m.replaceChildren(status(j('Tambah sekurang-kurangnya satu soalan.'), true));
      if (i >= 0) { m.replaceChildren(status(j('Soalan {0} belum lengkap. Isi jawapan dan tandakan yang betul.', i + 1), true)); senarai.children[i].scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      buat(simpan, async () => {
        // Buang jawapan kosong tanpa mengubah jawapan yang betul
        const kirim = { ...D, soalan: D.soalan.map(s => { const a = s.a.map((t, i) => [t.trim(), i]).filter(x => x[0]); return { id: s.id, q: s.q, a: a.map(x => x[0]), betul: a.findIndex(x => x[1] === s.betul) }; }) };
        const { id } = await api('set.save', kirim); S.ubah = false; S.sets = (await api('boot')).sets; S.draf = klon(S.sets.find(s => s.id === id)); if (badan === isi) { soalan(); badan.querySelector('.simpan-bar').append(status(j('Topik disimpan.'))); }
      }, x => m.replaceChildren(x));
    } });
    const padam = h('button', { className: 'btn bahaya', textContent: j('Padam topik'), onclick: () => { if (confirm(j('Padam topik "{0}" dan semua soalannya? Markah lama kekal.', D.tajuk))) buat(padam, async () => { await api('set.delete', { id: D.id }); S.ubah = false; S.draf = null; S.sets = (await api('boot')).sets; soalan(); }, x => m.replaceChildren(x)); } });
    isi.replaceChildren(h('div', {}, kembali), h('div', { className: 'bar' }, med(j('Nama topik'), 'tajuk', { maxLength: 90, dir: 'auto' })),
      h('section', {}, h('h2', { textContent: j('Muat naik soalan') }), lepas, h('details', {}, h('summary', { textContent: j('Contoh susunan untuk Word dan PDF') }), h('pre', { textContent: j('1. Ibu negara Malaysia ialah\nA. Ipoh\nB. Kuala Lumpur\nC. Melaka\nJawapan: B\n\n2. Lawan bagi perkataan besar\nJawapan: kecil\n\nJawapan juga boleh disenaraikan di hujung fail:\nSkema Jawapan\n1. B\n2. A') }))),
      lain.length ? h('section', {}, h('h2', { textContent: j('Guna semula soalan lama') }), h('label', { className: 'medan' }, j('Ambil daripada topik'), pilihLama), kotakLama) : '',
      h('section', {}, kira, status(j('Satu jawapan sudah mencukupi. Jika tiada jawapan salah diisi, permainan mengambilnya daripada jawapan kad lain.')), senarai, h('div', {}, h('button', { className: 'btn', textContent: j('+ Tambah soalan'), onclick: () => { D.soalan.push({ id: uid(), q: '', a: [], betul: 0 }); ubah(); lukis(); senarai.lastChild.querySelector('textarea').focus(); } }))),
      h('div', { className: 'simpan-bar' }, simpan, D.id && S.sets.length > 1 && padam, m));
    lukis();
  }

  // ---------- Kata laluan ----------
  function akaun() {
    const m = h('div'), b = h('button', { className: 'btn utama', textContent: j('Tukar kata laluan') }), lama = h('input', { type: 'password', autocomplete: 'current-password', required: true }), baru = h('input', { type: 'password', autocomplete: 'new-password', minLength: 10, required: true });
    badan.replaceChildren(h('form', { className: 'log', style: 'margin:0', onsubmit: e => { e.preventDefault(); buat(b, async () => { sessionStorage.setItem('fb-token', (await api('sandi.tukar', { lama: lama.value, baru: baru.value })).token); e.target.reset(); m.replaceChildren(status(j('Kata laluan ditukar. Peranti lain perlu log masuk semula.'))); }, x => m.replaceChildren(x)); } },
      h('label', { className: 'medan' }, j('Kata laluan semasa'), lama), h('label', { className: 'medan' }, j('Kata laluan baharu'), baru), h('p', { className: 'nota', textContent: j('Sekurang-kurangnya 10 aksara, dengan huruf dan nombor.') }), b, m));
  }

  // Bahasa: draf soalan yang belum disimpan kekal kerana ia berada dalam S.draf
  function kepala() {
    document.title = j('Panel guru') + ': ' + Bahasa.t('nama'); $('g-tajuk').textContent = j('Panel guru'); $('g-buka').textContent = j('Buka permainan'); $('keluar').textContent = j('Log keluar');
    $('g-bahasa').replaceChildren(Bahasa.suis(() => { kepala(); if (badan?.isConnected) rangka(); else if (utama.querySelector('.log')) logMasuk(); }));
  }
  kepala();
  if (masuk() && TT.sedia) mula().catch(e => logMasuk(e.code === 'AUTH' ? '' : e.message)); else logMasuk();
})();

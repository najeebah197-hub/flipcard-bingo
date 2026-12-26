/* Flipcard Bingo: persediaan, papan, flip 3D, semakan jawapan, pemasa */
(() => {
  const { h, teks, arah, uid, baca, simpan, api } = TT, $ = id => document.getElementById(id), app = $('app');
  const WARNA = ['#e74c3c', '#3498db', '#27ae60', '#9b59b6', '#e67e22', '#16a085', '#d9860b', '#e91e63', '#0097b2', '#689f38', '#f4511e', '#673ab7'];
  const PASUKAN = ['#ff5a4f', '#2f9bff', '#2ecc71', '#ffb300', '#c56bff', '#ff6fb5'];
  const HAIWAN = { 3: ['🐱', '🐥', '🐘'], 4: ['🦁', '🐘', '🐒', '🐦', '🐯'], 5: ['🦁', '🐘', '🐒', '🐦', '🐯'] };
  const LISAN = { id: 'lisan', tajuk: 'Soalan lisan (cikgu bertanya sendiri)', soalan: [] };
  const PUJIAN = ['ممتاز! Hebat!', 'رائع! Bagus!', 'أحسنت! Syabas!', 'مبارك! Tahniah!'];
  const kurangGerak = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tunggu = ms => new Promise(r => setTimeout(r, ms));
  const acak = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };
  const guna = (id, k = '') => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS(s.namespaceURI, 'use'); u.setAttribute('href', '#' + id); s.append(u); s.setAttribute('class', k); s.setAttribute('aria-hidden', 'true'); s.setAttribute('viewBox', id === 'peti' ? '0 0 120 100' : '0 0 100 100'); return s; };
  let sets = [SET_ASAS], G = null, kad = null, sibuk = false;
  const set = () => (G.set);
  const digit = n => set().rtl ? String(n).replace(/\d/g, d => String.fromCharCode(0x660 + +d)) : String(n);
  Bunyi.hidup = baca('fb-bunyi', true);

  // ---------- Persediaan ----------
  const P = { setId: '', n: 5, mod: 'pilih', kelas: '', bil: 2, nama: [], ...baca('fb-pilihan', {}) };
  function persediaan() {
    G = null; kad?.tirai.remove(); kad = null; sibuk = false; Pemasa.henti();
    const semua = [...sets, LISAN]; if (!semua.some(s => s.id === P.setId)) P.setId = semua[0].id;
    const pilihTopik = h('select', { onchange: e => { P.setId = e.target.value; segar(); } }, semua.map(s => h('option', { value: s.id, textContent: s.soalan.length ? `${s.tajuk} (${s.soalan.length} soalan)` : s.tajuk }))); pilihTopik.value = P.setId;
    const suis = (k, ops) => { const d = h('div', { className: 'suis' }); const l = () => d.replaceChildren(...ops.map(([v, t]) => h('button', { type: 'button', textContent: t, 'aria-pressed': String(P[k] === v), onclick: () => { P[k] = v; l(); segar(); } }))); l(); return d; };
    const nota = h('p', { className: 'nota' }), modKotak = h('div', { className: 'medan' }, 'Cara menjawab', suis('mod', [['pilih', 'Pilih jawapan'], ['taip', 'Taip jawapan'], ['lisan', 'Sebut jawapan']]), nota);
    const pemain = h('div', { className: 'senarai-pemain' });
    function segar() {
      modKotak.hidden = P.setId === 'lisan';
      nota.textContent = { pilih: 'Jawapan disemak secara automatik.', taip: 'Jawapan disemak secara automatik. Baris dan hamzah tidak dikira.', lisan: 'Kad diflip untuk menunjukkan jawapan, kemudian cikgu tanda betul atau salah.' }[P.mod];
      pemain.replaceChildren(...Array.from({ length: P.bil }, (_, i) => h('label', { className: 'baris-pemain', style: `--w:${PASUKAN[i]}` }, h('i'), h('input', { value: P.nama[i] || '', maxLength: 40, placeholder: P.bil === 1 ? 'Nama pelajar atau kelas' : `Kumpulan ${i + 1}`, 'aria-label': `Nama ${i + 1}`, dir: 'auto', oninput: e => { P.nama[i] = e.target.value; } }))));
    }
    const lama = baca('fb-main', null);
    app.replaceChildren(h('main', { className: 'mula' },
      h('div', { className: 'mula-tajuk' }, h('div', { className: 'kipas', 'aria-hidden': 'true' }, [0, 1, 2, 3, 4].map(i => h('i', { style: `--i:${i};--w:${WARNA[i]}` }, guna(i === 2 ? 'bintang' : 'peti')))), h('h1', { textContent: 'Flipcard Bingo' }), h('p', { textContent: 'Flip kad, jawab soalan, lengkapkan garisan!' })),
      h('form', { className: 'panel borang', onsubmit: e => { e.preventDefault(); simpan('fb-pilihan', P); mulaBaru(); } },
        lama && !lama.tamat && h('button', { type: 'button', className: 'btn sambung', textContent: 'Sambung permainan tadi', onclick: () => { G = lama; papan(); } }),
        h('label', { className: 'medan' }, 'Topik', pilihTopik),
        h('div', { className: 'dua' }, h('div', { className: 'medan' }, 'Papan', suis('n', [[3, '3 × 3'], [4, '4 × 4'], [5, '5 × 5']])), h('label', { className: 'medan' }, 'Kelas', h('input', { value: P.kelas, maxLength: 40, placeholder: 'Pilihan', oninput: e => { P.kelas = e.target.value; } }))),
        modKotak, h('div', { className: 'medan' }, 'Bilangan pemain atau kumpulan', suis('bil', [1, 2, 3, 4, 5, 6].map(i => [i, String(i)]))), pemain,
        h('div', { className: 'kaki' }, h('a', { className: 'btn', href: 'guru.html', textContent: 'Panel guru' }), h('button', { className: 'btn emas', textContent: 'Mula bermain' })))));
    segar();
  }
  function mulaBaru() {
    const s = [...sets, LISAN].find(x => x.id === P.setId);
    G = { set: { ...s, rtl: arah(s.tajuk) === 'rtl' || arah(s.soalan[0]?.q || '') === 'rtl' }, n: P.n, kelas: P.kelas.trim(), mod: s.soalan.length ? P.mod : 'lisan', pemain: Array.from({ length: P.bil }, (_, i) => ({ nama: (P.nama[i] || '').trim() || (P.bil === 1 ? 'Kelas' : `Kumpulan ${i + 1}`), w: PASUKAN[i] })) };
    // Nama yang sama akan menggabungkan rekod, jadi bezakan
    const ada = {}; G.pemain.forEach(p => { const k = p.nama; if (ada[k]) p.nama += ` (${ada[k] + 1})`; ada[k] = (ada[k] || 0) + 1; });
    susun(); kosongkan(); papan();
  }
  function susun() {
    const J = G.n * G.n, tengah = G.n === 5 ? 12 : -1, bil = J - (tengah >= 0 ? 1 : 0), Q = G.set.soalan.length;
    let q = []; while (Q && q.length < Math.max(bil, Q)) q.push(...acak([...Array(Q).keys()]));
    const no = acak(Array.from({ length: bil }, (_, i) => i + 1)); let k = 0;
    G.awal = Array.from({ length: J }, (_, i) => i === tengah ? { bebas: true } : { no: no[k], q: Q ? q[k++] : (k++, -1) });
    G.awalSimpan = Q ? q.slice(bil) : [];
  }
  function kosongkan() {
    G.id = uid(); G.sel = G.awal.map(x => ({ ...x, buka: x.bebas ? 0 : -1 })); G.simpanan = [...G.awalSimpan];
    G.pemain.forEach(p => { p.mata = 0; p.bingo = 0; }); Object.assign(G, { giliran: 0, garis: [], log: [], tamat: false, terakhir: G.sel.map(() => -1) }); jaga();
  }
  const jaga = () => simpan('fb-main', G);

  // ---------- Papan ----------
  let grid, sisiSkor, jumlah;
  function papan() {
    const suara = h('button', { className: 'btn', onclick: () => { Bunyi.hidup = !Bunyi.hidup; simpan('fb-bunyi', Bunyi.hidup); labelBunyi(); } }), labelBunyi = () => { suara.textContent = Bunyi.hidup ? '🔊 Bunyi: hidup' : '🔇 Bunyi: mati'; }; labelBunyi();
    grid = h('div', { className: `grid n${G.n}`, dir: G.set.rtl ? 'rtl' : 'ltr', style: `--n:${G.n}` }); sisiSkor = h('ol', { className: 'skor' }); jumlah = h('b');
    const ulang = (susunBaru) => () => {
      if (sibuk || kad) return; if (G.log.length && !G.tamat && !confirm(susunBaru ? 'Susun semula semua kad dan mula dari awal?' : 'Mula dari awal dengan susunan kad yang sama?')) return;
      rekod(); if (susunBaru) susun(); kosongkan(); Pemasa.reset(); $('konfeti').replaceChildren(); $('toast').replaceChildren(); lukis(true);
    };
    app.replaceChildren(h('main', { className: 'main' },
      h('header', { className: 'atas' }, h('h1', { textContent: 'Flipcard Bingo' }), teks('p', G.set.tajuk), h('button', { className: 'btn', textContent: 'Tamat', onclick: () => { if (sibuk || kad) return; if (!G.log.length) persediaan(); else if (confirm('Tamatkan permainan dan lihat keputusan?')) tamat(); } })),
      h('section', { className: 'pentas', id: 'pentas', 'aria-label': 'Papan Bingo' }, grid),
      h('aside', { className: 'sisi' }, h('section', { className: 'panel' }, h('h2', {}, 'Jumlah Bingo: ', jumlah), sisiSkor), Pemasa.el(),
        h('details', { className: 'panel cara' }, h('summary', { textContent: 'Cara bermain' }), h('ol', {}, ['Pilih satu kad. Kad akan terbuka dan menunjukkan soalan.', 'Jawab soalan. Jika betul, kad kekal terbuka.', 'Jika salah, kad tertutup semula dan boleh dicuba lagi.', G.pemain.length > 1 ? `BINGO jika ${G.n} kad sebaris dijawab betul oleh pemain atau kumpulan yang sama. Halang garisan lawan!` : `${G.n} kad terbuka sebaris ialah BINGO! Teruskan untuk garisan lain.`, 'Setiap jawapan betul 10 mata, setiap Bingo 50 mata.'].map(t => h('li', { textContent: t })))),
        h('div', { className: 'kawalan' }, suara, h('button', { className: 'btn', textContent: '🔀 Susun semula', onclick: ulang(true) }), h('button', { className: 'btn', textContent: '🔄 Main semula', onclick: ulang(false) })))));
    lukis(true); scrollTo(0, 0);
  }
  const haiwan = i => { const H = HAIWAN[G.n]; return H[i % H.length]; };
  function selEl(s, i, masuk) {
    const p = G.pemain[s.buka];
    if (s.bebas) return h('div', { className: 'sel bebas', role: 'img', 'aria-label': 'Petak bintang percuma' }, guna('bintang'));
    if (p) return h('div', { className: 'sel buka', style: `--w:${p.w}`, 'aria-label': `Kad ${s.no}, dibuka oleh ${p.nama}`, role: 'img' }, ...mukaBuka(s, i));
    return h('button', { className: 'sel tutup' + (masuk ? ' masuk' : ''), style: `--w:${WARNA[i % 12]};--i:${i}`, 'aria-label': `Buka kad baris ${(i / G.n | 0) + 1}, lajur ${i % G.n + 1}`, onclick: () => bukaKad(i) }, guna('peti'));
  }
  const mukaBuka = (s, i) => [h('b', { textContent: digit(s.no) }), h('span', { textContent: haiwan(i) }), h('i')];
  function lukis(masuk) {
    const g = new Set(G.garis.flatMap(k => garisan()[k]));
    grid.replaceChildren(...G.sel.map((s, i) => { const e = selEl(s, i, masuk); e.classList.toggle('garis', g.has(i)); return e; })); lukisSkor();
  }
  function lukisSkor() {
    jumlah.textContent = G.garis.length;
    sisiSkor.replaceChildren(...G.pemain.map((p, i) => h('li', { className: i === G.giliran && !G.tamat ? 'kini' : '', style: `--w:${p.w}`, 'aria-current': i === G.giliran ? 'true' : null }, h('i'), h('span', { textContent: p.nama, dir: 'auto' }), h('small', { textContent: `${p.bingo} bingo` }), h('b', { textContent: p.mata }))));
  }
  const garisan = () => { const n = G.n, r = [...Array(n).keys()], L = {}; r.forEach(a => { L['m' + a] = r.map(b => a * n + b); L['t' + a] = r.map(b => b * n + a); }); L.d1 = r.map(a => a * n + a); L.d2 = r.map(a => a * n + n - 1 - a); return L; };

  // ---------- Kad terbang: flip 3D sebenar ----------
  // Kad mempunyai dua muka dan ketebalan. Muka yang tersembunyi diisi dahulu, kemudian kad dipusing 180 darjah.
  const T = (x, y, z, rx, ry, rz, sx, sy) => `translate3d(${x}px,${y}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale3d(${sx},${sy},1)`;
  const mukaPeti = i => { const d = h('div', { className: 'muka-peti', style: `--w:${WARNA[i % 12]}` }, guna('peti')); return d; };
  function buatKad(i) {
    const s = $('pentas').getBoundingClientRect(), kecil = innerWidth <= 900, bw = kecil ? innerWidth : s.width, bh = kecil ? innerHeight : s.height, bx = kecil ? 0 : s.left, by = kecil ? 0 : s.top;
    const W = Math.min(bw - 24, 1400), H = Math.min(bh - 24, Math.max(W * .72, 460)), x = bx + (bw - W) / 2, y = by + (bh - H) / 2;
    const A = h('div', { className: 'muka depan' }), B = h('div', { className: 'muka belakang' }), sinar = [h('div', { className: 'sinar' }), h('div', { className: 'sinar b' })];
    const badan = h('div', { className: 'badan' }, [-3, -2, -1, 0, 1, 2, 3].map(z => h('div', { className: 'tebal', style: `transform:translateZ(${z}px)` })), A, B, ...sinar);
    const bayang = h('div', { className: 'bayang', style: `left:${x}px;top:${y}px;width:${W}px;height:${H}px` });
    Object.assign(badan.style, { left: x + 'px', top: y + 'px', width: W + 'px', height: H + 'px' });
    const tirai = h('div', { className: 'tirai-kad', style: `perspective-origin:${x + W / 2}px ${y + H / 2}px` }, h('div', { className: 'gelap', style: kecil ? '' : `left:${s.left}px;top:${s.top}px;width:${s.width}px;height:${s.height}px` }), bayang, badan);
    document.body.append(tirai);
    return kad = { i, tirai, badan, bayang, sinar, muka: [A, B], sudut: 0, x, y, W, H, pada: null };
  }
  const padaSel = K => { const r = grid.children[K.i].getBoundingClientRect(); return { x: r.left + r.width / 2 - K.x - K.W / 2, y: r.top + r.height / 2 - K.y - K.H / 2, sx: r.width / K.W, sy: r.height / K.H }; };
  const PENUH = { x: 0, y: 0, sx: 1, sy: 1 };
  async function pusing(K, isi, ke, arahY = 1) {
    const dari = K.pada || ke, a = K.sudut, b = a + 180 * arahY, sorok = K.muka[((b / 180 % 2) + 2) % 2], lama = K.muka[((a / 180 % 2) + 2) % 2];
    sorok.replaceChildren(...[isi].flat()); sorok.inert = true; lama.inert = true; K.sudut = b; K.pada = ke; Bunyi.flip();
    const M = p => dari[p] + (ke[p] - dari[p]) * .5, angkat = dari === ke ? 190 : 260, ms = kurangGerak ? 1 : dari === ke ? 760 : 900;
    const kf = [
      { transform: T(dari.x, dari.y, 0, 0, a, 0, dari.sx, dari.sy), easing: 'cubic-bezier(.45,.05,.7,.6)' },
      { transform: T(M('x'), M('y') - 26, angkat, 12, a + 96 * arahY, -5 * arahY, M('sx'), M('sy')), offset: .5, easing: 'cubic-bezier(.2,.5,.35,1)' },
      { transform: T(ke.x, ke.y, 14, -3, b + 7 * arahY, 1, ke.sx * 1.01, ke.sy * 1.01), offset: .86, easing: 'ease-in-out' },
      { transform: T(ke.x, ke.y, 0, 0, b, 0, ke.sx, ke.sy) }];
    const o = { duration: ms, fill: 'forwards' }, an = K.badan.animate(kf, o);
    K.sinar.forEach(e => e.animate([{ opacity: 0, backgroundPosition: '160% 0' }, { opacity: .85, offset: .5 }, { opacity: 0, backgroundPosition: '-60% 0' }], { duration: ms }));
    const by = (p, z) => `translate(${p.x}px,${p.y + z * .16}px) scale(${p.sx * (1 + z / 1400)},${p.sy})`;
    K.bayang.animate([{ transform: by(dari, 10), opacity: .5 }, { transform: `translate(${M('x')}px,${M('y') + 70}px) scale(${M('sx') * .35},${M('sy')})`, opacity: .28, offset: .5 }, { transform: by(ke, 30), opacity: .5 }], o);
    // Tukar isyarat: pemasa penyelamat supaya permainan tidak tersekat jika tab disembunyikan
    await Promise.race([an.finished.catch(() => {}), tunggu(ms + 400)]);
    K.badan.style.transform = T(ke.x, ke.y, 0, 0, b, 0, ke.sx, ke.sy); an.cancel(); sorok.inert = false;
  }

  // ---------- Jawab dan semak ----------
  const norm = s => String(s).normalize('NFKC').toLowerCase().replace(/[\u0610-\u061a\u064b-\u065f\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ة/g, 'ه').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  function pilihan(S) {
    const betul = S.a[S.betul]; let lain = S.a.filter((_, i) => i !== S.betul);
    // Topik yang hanya ada soalan dan jawapan: ambil pilihan salah daripada jawapan kad lain
    if (!lain.length) lain = acak([...new Set(G.set.soalan.map(x => x.a[x.betul]))].filter(t => norm(t) !== norm(betul))).slice(0, 3);
    return acak([betul, ...lain]);
  }
  async function bukaKad(i) {
    if (sibuk || kad || G.tamat || G.sel[i].buka >= 0) return; sibuk = true;
    const s = G.sel[i], S = G.set.soalan[s.q], K = buatKad(i); K.muka[0].append(mukaPeti(i)); K.pada = padaSel(K); K.badan.style.transform = T(K.pada.x, K.pada.y, 0, 0, 0, 0, K.pada.sx, K.pada.sy);
    grid.children[i].style.visibility = 'hidden'; K.tirai.classList.add('hidup');
    setTimeout(() => kad === K && Bunyi.haiwan(haiwan(i)), kurangGerak ? 0 : 620);
    await pusing(K, mukaSoalan(K, s, S), PENUH); sibuk = false; K.muka[1].querySelector('.q-teks,textarea,input')?.focus({ preventScroll: true });
  }
  function kepalaKad(s, i, tutup) {
    const p = G.pemain[G.giliran];
    return h('div', { className: 'k-atas' }, h('b', { className: 'k-no', textContent: digit(s.no) }), h('span', { className: 'k-haiwan', textContent: haiwan(i), 'aria-hidden': 'true' }), h('span', { className: 'k-nama', style: `--w:${p.w}`, textContent: p.nama, dir: 'auto' }), tutup && h('button', { className: 'tutup-x', 'aria-label': 'Tutup kad tanpa menjawab', textContent: '✕', onclick: () => batal() }));
  }
  const teksBesar = (s, k = '') => { const e = teks('p', s, 'q-teks ' + k + (s.length > 90 ? ' panjang' : '')); e.tabIndex = -1; return e; };
  function mukaSoalan(K, s, S) {
    const bawah = h('div', { className: 'k-bawah' }); let tengah;
    if (!S) {
      const t = h('textarea', { placeholder: 'Taip soalan di sini, atau sebut sahaja…', maxLength: 500, dir: 'auto', 'aria-label': 'Soalan cikgu' }); tengah = h('div', { className: 'k-tengah' }, t);
      const nilai = b => () => hasil(K, b, b ? 'Betul (ditanda cikgu)' : 'Salah (ditanda cikgu)', t.value.trim() || 'Soalan lisan', '–');
      bawah.append(h('button', { className: 'btn salah', textContent: '✗ Salah', onclick: nilai(false) }), h('button', { className: 'btn betul', textContent: '✓ Betul', onclick: nilai(true) }));
    } else {
      tengah = h('div', { className: 'k-tengah' }, teksBesar(S.q)); const jwb = S.a[S.betul];
      if (G.mod === 'lisan') bawah.append(h('button', { className: 'btn emas besar', textContent: G.set.rtl ? 'الإجابة · Semak jawapan' : 'Semak jawapan', onclick: async () => { if (sibuk) return; sibuk = true; await pusing(K, mukaTanda(K, s, S, jwb), PENUH); sibuk = false; } }));
      else if (G.mod === 'taip') {
        const inp = h('input', { dir: 'auto', autocomplete: 'off', maxLength: 300, placeholder: 'Taip jawapan', 'aria-label': 'Jawapan', required: true });
        bawah.append(h('form', { className: 'k-taip', onsubmit: e => { e.preventDefault(); if (inp.value.trim()) hasil(K, norm(inp.value) === norm(jwb), inp.value.trim(), S.q, jwb, true); } }, inp, h('button', { className: 'btn emas', textContent: 'Semak' })));
      } else {
        const L = pilihan(S); bawah.className += ' k-pilihan' + (L.some(t => t.length > 34) ? ' satu' : '');
        bawah.append(...L.map(t => h('button', { className: 'jawab', dir: arah(t), textContent: t, onclick: async e => {
          if (sibuk) return; sibuk = true; const b = t === jwb; e.currentTarget.classList.add(b ? 'betul' : 'salah'); await tunggu(450); sibuk = false; hasil(K, b, t, S.q, jwb);
        } })));
      }
    }
    return [kepalaKad(s, K.i, true), tengah, bawah];
  }
  function mukaTanda(K, s, S, jwb) {
    const nilai = b => () => { if (sibuk) return; simpul(K, b, b ? 'Betul (ditanda cikgu)' : 'Salah (ditanda cikgu)', S.q, jwb); };
    return [kepalaKad(s, K.i), h('div', { className: 'k-tengah' }, teks('p', S.q, 'q-kecil'), teksBesar(jwb, 'jwb')), h('div', { className: 'k-bawah' }, h('button', { className: 'btn salah', textContent: '✗ Jawapan salah', onclick: nilai(false) }), h('button', { className: 'btn betul', textContent: '✓ Jawapan betul', onclick: nilai(true) }))];
  }
  // Kad diflip sekali lagi untuk menunjukkan keputusan semakan
  async function hasil(K, betul, dijawab, soalan, jwb, taip) {
    if (sibuk) return; if (jwb === '–') return simpul(K, betul, dijawab, soalan, jwb);
    sibuk = true; const terus = b => () => { if (!sibuk) simpul(K, b, dijawab, soalan, jwb); }, s = G.sel[K.i];
    const btn = h('button', { className: 'btn emas besar', textContent: 'Teruskan', onclick: terus(betul) });
    const p = pusing(K, [kepalaKad(s, K.i), h('div', { className: 'k-tengah ' + (betul ? 'ya' : 'tidak') }, h('p', { className: 'keputusan', textContent: betul ? '✓ ' + PUJIAN[Math.random() * 4 | 0] : '✗ Belum tepat' }), teks('p', soalan, 'q-kecil'), teksBesar(jwb, 'jwb'), !betul && h('p', { className: 'dijawab' }, 'Dijawab: ', h('bdi', { textContent: dijawab }))), h('div', { className: 'k-bawah' }, taip && !betul && h('button', { className: 'btn', textContent: 'Kira sebagai betul', onclick: terus(true) }), btn)], PENUH);
    setTimeout(() => betul ? Bunyi.betul() : Bunyi.salah(), kurangGerak ? 0 : 520); await p; sibuk = false; btn.focus({ preventScroll: true });
  }
  async function kembali(K, muka) { sibuk = true; await pusing(K, muka, padaSel(K)); K.tirai.remove(); kad = null; lukis(); grid.children[K.i].focus?.({ preventScroll: true }); sibuk = false; }
  const batal = () => { if (kad && !sibuk) { Bunyi.henti(); kembali(kad, mukaPeti(kad.i)); } };
  addEventListener('keydown', e => { if (e.key === 'Escape' && kad?.muka[1].querySelector('.tutup-x') && kad.sudut === 180) batal(); });

  async function simpul(K, betul, dijawab, soalan, jwb) {
    const i = K.i, s = G.sel[i], ke = G.giliran, p = G.pemain[ke];
    G.log.push({ pemain: p.nama, soalanId: G.set.soalan[s.q]?.id || '', soalan, pilihan: dijawab, jawapanBetul: jwb, betul, no: s.no });
    let baru = [];
    if (betul) {
      // Bingo hanya sah jika semua kad dalam garisan dibuka oleh pemain yang sama; petak bintang percuma untuk semua
      s.buka = ke; p.mata += 10; const L = garisan(); baru = Object.keys(L).filter(k => !G.garis.includes(k) && L[k].every(x => G.sel[x].bebas || G.sel[x].buka === ke)); G.garis.push(...baru); p.bingo += baru.length; p.mata += baru.length * 50;
      if (jwb === '–') Bunyi.betul();
    } else {
      // Soalan bertukar tempat supaya jawapan yang baru dilihat tidak boleh terus diulang pada kad yang sama
      if (jwb === '–') Bunyi.salah();
      const lain = G.sel.map((x, k) => k).filter(k => k !== i && G.sel[k].buka < 0);
      if (G.simpanan.length) { G.simpanan.push(s.q); s.q = G.simpanan.shift(); } else if (lain.length) { const k = lain[Math.random() * lain.length | 0]; [s.q, G.sel[k].q] = [G.sel[k].q, s.q]; }
    }
    G.giliran = (ke + 1) % G.pemain.length; const habis = G.sel.every(x => x.buka >= 0); jaga();
    await kembali(K, betul ? h('div', { className: 'sel buka besar-buka', style: `--w:${p.w};--cq:${K.W}px` }, ...mukaBuka(s, i)) : mukaPeti(i));
    if (baru.length) { const id = G.id; await tunggu(300); if (G?.id === id) raikan(p, baru); }
    if (habis) { const id = G.id; sibuk = true; await tunggu(baru.length ? 2300 : 700); sibuk = false; if (G?.id === id) tamat(); }
  }
  let tToast;
  function raikan(p, baru) {
    Bunyi.bingo(); konfeti(70); clearTimeout(tToast);
    baru.forEach(k => garisan()[k].forEach((x, n) => { const e = grid.children[x]; e.style.setProperty('--n', n); e.classList.add('baru'); setTimeout(() => e.classList.remove('baru'), 2200); }));
    const tutup = () => $('toast').replaceChildren(); tToast = setTimeout(tutup, 2300);
    $('toast').replaceChildren(h('div', { className: 'bingo', style: `--w:${p.w}` }, h('strong', { textContent: baru.length > 1 ? `${baru.length}× BINGO!` : 'BINGO!' }), h('span', {}, 'Tahniah, ', h('bdi', { textContent: p.nama }), '!'), h('button', { textContent: '✕', 'aria-label': 'Tutup', onclick: tutup })));
  }
  function konfeti(n) {
    if (kurangGerak) return; const k = $('konfeti');
    k.replaceChildren(...Array.from({ length: n }, () => h('i', { style: `--x:${Math.random() * 100}%;--c:${WARNA[Math.random() * 12 | 0]};--d:${(Math.random() * .6).toFixed(2)}s;--t:${(1.8 + Math.random() * 1.6).toFixed(2)}s` }))); setTimeout(() => k.replaceChildren(), 4200);
  }

  // ---------- Tamat dan semakan ----------
  function rekod() {
    if (!G.log.length || G.direkod === G.id) return false; G.direkod = G.id;
    const top = Math.max(...G.pemain.map(p => p.mata)), juara = G.pemain.filter(p => p.mata === top);
    TT.rekod({ id: G.id, masa: new Date().toISOString(), kelas: G.kelas, setId: G.set.id, set: G.set.tajuk, papan: `${G.n}×${G.n}`, selesai: G.sel.every(x => x.buka >= 0), pemenang: G.pemain.length > 1 && juara.length === 1 ? juara[0].nama : '', pemain: G.pemain.map(p => ({ nama: p.nama, mata: p.mata, bingo: p.bingo })), jawapan: G.log });
    jaga(); return true;
  }
  function tamat() {
    G.tamat = true; rekod(); jaga(); Pemasa.henti(); Bunyi.bingo(); konfeti(110);
    const L = [...G.pemain].sort((a, b) => b.mata - a.mata), seri = L.length > 1 && L[0].mata === L[1].mata;
    const st = h('p', { className: 'nota', role: 'status', textContent: TT.sedia ? 'Menyimpan jawapan…' : 'Database belum disambung. Jawapan disimpan dalam peranti ini dahulu.' });
    if (TT.sedia) TT.hantar().then(ok => { st.textContent = ok ? 'Jawapan disimpan dalam database.' : 'Belum dapat menghubungi database. Jawapan selamat dalam peranti ini dan akan dihantar kemudian.'; });
    app.replaceChildren(h('main', { className: 'mula akhir' }, h('div', { className: 'panel borang' },
      h('h1', {}, L.length === 1 ? 'Permainan selesai!' : seri ? 'Seri!' : [h('bdi', { textContent: L[0].nama }), ' menang!']), h('p', { className: 'ringkas', textContent: `Jumlah Bingo: ${G.garis.length}` }),
      h('ol', { className: 'skor' }, L.map(p => h('li', { style: `--w:${p.w}` }, h('i'), h('span', { textContent: p.nama, dir: 'auto' }), h('small', { textContent: `${p.bingo} bingo` }), h('b', { textContent: p.mata })))), st,
      h('h2', { textContent: 'Semak jawapan' }),
      h('div', { className: 'semakan' }, L.map(p => { const j = G.log.filter(x => x.pemain === p.nama); return h('details', { open: L.length === 1 }, h('summary', {}, h('b', { textContent: p.nama, dir: 'auto' }), h('span', { textContent: `${j.filter(x => x.betul).length} betul, ${j.filter(x => !x.betul).length} salah` })), h('ul', {}, j.map(x => h('li', {}, teks('p', x.soalan), h('p', { className: x.betul ? 'ya' : 'tidak' }, x.betul ? '✓ ' : '✗ ', h('bdi', { textContent: x.pilihan })), !x.betul && x.jawapanBetul !== '–' && h('p', {}, 'Jawapan: ', h('bdi', { textContent: x.jawapanBetul })))))); })),
      h('div', { className: 'kaki' }, h('button', { className: 'btn', textContent: 'Tukar topik', onclick: persediaan }), h('button', { className: 'btn emas', textContent: 'Main lagi', onclick: () => { susun(); kosongkan(); papan(); } })))));
  }

  // ---------- Pemasa pilihan ----------
  const Pemasa = (() => {
    let pilih = 60, baki = 60, akhir = 0, t = 0, jam, mula, mesej;
    const papar = () => { if (!jam) return; jam.textContent = `${String(baki / 60 | 0).padStart(2, '0')}:${String(baki % 60).padStart(2, '0')}`; jam.classList.toggle('akhir', baki <= 10); mula.textContent = t ? '⏸ Jeda' : '▶ Mula'; };
    const henti = () => { clearInterval(t); t = 0; papar(); };
    const reset = () => { henti(); baki = pilih; if (mesej) mesej.textContent = ''; papar(); };
    function detik() { const b = Math.max(0, Math.ceil((akhir - Date.now()) / 1000)); if (b === baki) return; baki = b; if (b === 0) { henti(); Bunyi.ding(); mesej.textContent = '⏰ Masa tamat!'; } else if (b <= 10) Bunyi.tik(); papar(); }
    function togol() { if (t) return henti(); if (!baki) baki = pilih; mesej.textContent = ''; akhir = Date.now() + baki * 1000; t = setInterval(detik, 200); Bunyi.mula(); papar(); }
    return { henti, reset, el() {
      jam = h('div', { className: 'jam', role: 'timer' }); mula = h('button', { className: 'btn emas', onclick: togol }); mesej = h('p', { className: 'masa-tamat', role: 'status' });
      const s = h('select', { 'aria-label': 'Tempoh pemasa', onchange: e => { pilih = +e.target.value; reset(); } }, [[30, '30 saat'], [60, '1 minit'], [120, '2 minit'], [180, '3 minit'], [300, '5 minit']].map(([v, n]) => h('option', { value: v, textContent: n }))); s.value = pilih; reset();
      return h('section', { className: 'panel pemasa' }, h('h2', { textContent: 'Pemasa' }), s, jam, mesej, h('div', { className: 'dua-btn' }, mula, h('button', { className: 'btn', textContent: '↻ Reset', onclick: reset })));
    } };
  })();

  // ---------- Mula ----------
  async function muatTopik() {
    const simpanan = baca('fb-sets', null); if (simpanan?.length) sets = simpanan; persediaan(); if (!TT.sedia) return; TT.hantar();
    try { const d = (await api('sets')).sets.filter(s => s.soalan.length); if (d.length) { sets = d; simpan('fb-sets', d); if (!G) persediaan(); } } catch { /* guna simpanan peranti */ }
  }
  muatTopik();
})();

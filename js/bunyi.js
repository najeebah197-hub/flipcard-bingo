/* Semua bunyi dijana oleh pelayar, tiada fail audio */
(() => {
  let ac, hidup = true, saluran, hingar;
  const mula = () => { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; };
  const cuba = fn => (...a) => { if (!hidup) return; try { mula(); fn(...a); } catch { /* pelayar tanpa audio */ } };
  function sampul(g, m, panjang, kuat) { g.gain.setValueAtTime(.0001, m); g.gain.exponentialRampToValueAtTime(kuat, m + Math.min(.03, panjang / 4)); g.gain.setValueAtTime(kuat, m + panjang * .55); g.gain.exponentialRampToValueAtTime(.0001, m + panjang); }
  // laluan: [[masa, frekuensi], ...]
  function suara(laluan, t, panjang, kuat, jenis = 'sine', o2 = {}) {
    const o = ac.createOscillator(), g = ac.createGain(), p = ac.createBiquadFilter(), m = ac.currentTime + t;
    o.type = jenis; laluan.forEach(([x, f], i) => i ? o.frequency.exponentialRampToValueAtTime(f, m + x) : o.frequency.setValueAtTime(f, m));
    p.type = 'lowpass'; p.frequency.value = o2.tapis || 9000; sampul(g, m, panjang, kuat);
    if (o2.getar) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o2.getar; lg.gain.value = o2.dalam || 20; l.connect(lg).connect(o.frequency); l.start(m); l.stop(m + panjang); }
    o.connect(p).connect(g).connect(o2.ke || ac.destination); o.start(m); o.stop(m + panjang + .03);
  }
  function desir(t, panjang, kuat, f, q = 1, ke) {
    if (!hingar) { hingar = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = hingar.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const b = ac.createBufferSource(), p = ac.createBiquadFilter(), g = ac.createGain(), m = ac.currentTime + t; b.buffer = hingar; b.loop = true; p.type = 'bandpass'; p.frequency.value = f; p.Q.value = q;
    sampul(g, m, panjang, kuat); b.connect(p).connect(g).connect(ke || ac.destination); b.start(m, Math.random()); b.stop(m + panjang + .03);
  }
  const HAIWAN = {
    '🦁': k => { suara([[0, 90], [.25, 165], [.9, 62]], 0, .9, .3, 'sawtooth', { tapis: 700, getar: 27, dalam: 26, ke: k }); desir(0, .85, .22, 420, .8, k); },
    '🐯': k => { [0, .42].forEach((t, i) => { suara([[0, 130], [.12, 210 - i * 30], [.4, 85]], t, .42, .28, 'sawtooth', { tapis: 950, getar: 34, dalam: 30, ke: k }); desir(t, .36, .16, 700, .9, k); }); },
    '🐘': k => suara([[0, 330], [.15, 720], [.5, 640], [.85, 380]], 0, .88, .13, 'sawtooth', { tapis: 2400, getar: 30, dalam: 34, ke: k }),
    '🐒': k => [0, .17, .34, .52, .68].forEach((t, i) => suara([[0, 420 + i * 60], [.07, 820 + i * 90], [.15, 520]], t, .16, .2, 'triangle', { ke: k })),
    '🐦': k => [0, .14, .28, .5, .64, .78].forEach((t, i) => suara([[0, 2500 + (i % 3) * 260], [.05, 3700], [.1, 2700]], t, .11, .12, 'sine', { ke: k })),
    '🐱': k => suara([[0, 480], [.2, 860], [.5, 740], [.85, 430]], 0, .85, .13, 'sawtooth', { tapis: 1900, getar: 7, dalam: 12, ke: k }),
    '🐥': k => [0, .2, .4, .6].forEach(t => suara([[0, 2100], [.06, 3100], [.13, 2300]], t, .14, .13, 'triangle', { ke: k }))
  };
  function henti() { if (saluran) { const s = saluran; saluran = null; s.gain.setTargetAtTime(0, ac.currentTime, .02); setTimeout(() => s.disconnect(), 200); } }
  const nota = (f, t, p, k, j = 'sine') => suara([[0, f]], t, p, k, j);
  window.Bunyi = {
    set hidup(v) { hidup = v; if (!v) henti(); }, get hidup() { return hidup; },
    // Hanya satu bunyi haiwan pada satu masa
    haiwan: cuba(e => { henti(); saluran = ac.createGain(); saluran.connect(ac.destination); HAIWAN[e]?.(saluran); }), henti,
    flip: cuba(() => { desir(0, .3, .16, 900, .7); desir(.22, .3, .2, 2300, .8); desir(.55, .05, .3, 500, 1.5); }),
    betul: cuba(() => [659, 880, 1109].forEach((f, i) => nota(f, i * .08, .25, .13, 'triangle'))),
    salah: cuba(() => [330, 262].forEach((f, i) => nota(f, i * .16, .28, .12, 'triangle'))),
    bingo: cuba(() => { henti(); [[523, 0], [659, .13], [784, .26], [1047, .4], [784, .62], [1047, .76]].forEach(([f, t], i) => { nota(f, t, i > 4 ? .75 : .24, .15, 'triangle'); nota(f * 2, t, .2, .04); }); }),
    mula: cuba(() => { nota(784, 0, .14, .12, 'triangle'); nota(1047, .13, .2, .12, 'triangle'); }),
    tik: cuba(() => nota(1000, 0, .05, .07, 'triangle')),
    ding: cuba(() => { nota(1175, 0, .9, .15); nota(2350, 0, .6, .05); })
  };
})();

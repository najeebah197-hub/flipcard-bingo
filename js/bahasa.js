/* Teks permainan dalam tiga bahasa. Setiap baris: kunci: [Melayu, Arab, Inggeris] */
(() => {
  const KAMUS = {
    nama: ['Flipcard Bingo', 'بنغو البطاقات', 'Flipcard Bingo'],
    slogan: ['Flip kad, jawab soalan, lengkapkan garisan!', 'اقلب البطاقة، أجب عن السؤال، وأكمل الخط!', 'Flip a card, answer the question, complete the line!'],
    lisanTopik: ['Soalan lisan (cikgu bertanya sendiri)', 'أسئلة شفوية (يسأل المعلم بنفسه)', 'Spoken questions (teacher asks)'],
    bilSoalan: ['{0} soalan', 'عدد الأسئلة: {0}', '{0} questions'],
    sambung: ['Sambung permainan tadi', 'متابعة اللعبة السابقة', 'Continue last game'],
    bahasa: ['Bahasa', 'اللغة', 'Language'], topik: ['Topik', 'الموضوع', 'Topic'], papan: ['Papan', 'اللوحة', 'Board'], kelas: ['Kelas', 'الصف', 'Class'], pilihan: ['Pilihan', 'اختياري', 'Optional'],
    cara: ['Cara menjawab', 'طريقة الإجابة', 'How to answer'], pilih: ['Pilih jawapan', 'اختيار الإجابة', 'Choose'], taip: ['Taip jawapan', 'كتابة الإجابة', 'Type'], lisan: ['Sebut jawapan', 'إجابة شفوية', 'Say it'],
    nPilih: ['Jawapan disemak secara automatik.', 'تُصحَّح الإجابة تلقائيًّا.', 'Answers are checked automatically.'],
    nTaip: ['Jawapan disemak secara automatik. Baris dan hamzah tidak dikira.', 'تُصحَّح الإجابة تلقائيًّا، ولا تُحتسب الحركات والهمزات.', 'Answers are checked automatically. Arabic vowel marks and hamzah are ignored.'],
    nLisan: ['Kad diflip untuk menunjukkan jawapan, kemudian cikgu tanda betul atau salah.', 'تُقلب البطاقة لإظهار الإجابة، ثم يحدد المعلم إن كانت صحيحة أو خاطئة.', 'The card flips to show the answer, then the teacher marks it right or wrong.'],
    bilPemain: ['Bilangan pemain atau kumpulan', 'عدد اللاعبين أو المجموعات', 'Number of players or teams'], namaSatu: ['Nama pelajar atau kelas', 'اسم الطالب أو الصف', 'Student or class name'], kumpulan: ['Kumpulan {0}', 'المجموعة {0}', 'Team {0}'], namaKe: ['Nama {0}', 'الاسم {0}', 'Name {0}'],
    guru: ['Panel guru', 'لوحة المعلم', 'Teacher panel'], mula: ['Mula bermain', 'ابدأ اللعب', 'Start game'],
    bunyiOn: ['🔊 Bunyi: hidup', '🔊 الصوت: مفعّل', '🔊 Sound: on'], bunyiOff: ['🔇 Bunyi: mati', '🔇 الصوت: مغلق', '🔇 Sound: off'],
    susun: ['🔀 Susun semula', '🔀 إعادة الترتيب', '🔀 Shuffle'], ulang: ['🔄 Main semula', '🔄 إعادة اللعب', '🔄 Restart'],
    tSusun: ['Susun semula semua kad dan mula dari awal?', 'هل تريد إعادة ترتيب البطاقات والبدء من جديد؟', 'Shuffle all cards and start over?'], tUlang: ['Mula dari awal dengan susunan kad yang sama?', 'هل تريد البدء من جديد بالترتيب نفسه؟', 'Start over with the same card order?'],
    tamat: ['Tamat', 'إنهاء', 'Finish'], tTamat: ['Tamatkan permainan dan lihat keputusan?', 'هل تريد إنهاء اللعبة وعرض النتائج؟', 'Finish the game and see the results?'],
    jumlah: ['Jumlah Bingo: ', 'مجموع البنغو: ', 'Total Bingos: '], bingo: ['{0} bingo', '{0} بنغو', '{0} bingo'],
    caraMain: ['Cara bermain', 'طريقة اللعب', 'How to play'],
    c1: ['Pilih satu kad. Kad akan terbuka dan menunjukkan soalan.', 'اختر بطاقة، فتنقلب ويظهر السؤال.', 'Pick a card. It flips to show a question.'], c2: ['Jawab soalan. Jika betul, kad kekal terbuka.', 'أجب عن السؤال. إذا كانت الإجابة صحيحة تبقى البطاقة مفتوحة.', 'Answer the question. If you are right, the card stays open.'], c3: ['Jika salah, kad tertutup semula dan boleh dicuba lagi.', 'إذا كانت خاطئة تُغلق البطاقة، ويمكن المحاولة مرة أخرى.', 'If you are wrong, the card closes and can be tried again.'],
    c4: ['BINGO jika {0} kad sebaris dijawab betul oleh pemain atau kumpulan yang sama. Halang garisan lawan!', 'بنغو! إذا أجاب اللاعب نفسه أو المجموعة نفسها إجابة صحيحة عن خط كامل من {0} بطاقات. امنع خط منافسك!', 'BINGO when the same player or team correctly answers a full line of {0} cards. Block your rivals!'], c4s: ['{0} kad terbuka sebaris ialah BINGO! Teruskan untuk garisan lain.', 'بنغو! عند فتح خط كامل من {0} بطاقات. تابع لإكمال خط آخر.', 'A full line of {0} open cards is BINGO! Keep going for more lines.'], c5: ['Setiap jawapan betul 10 mata, setiap Bingo 50 mata.', 'لكل إجابة صحيحة {1} نقاط، ولكل بنغو {2} نقطة.', 'Each correct answer is 10 points, each Bingo is 50.'],
    aPapan: ['Papan Bingo', 'لوحة البنغو', 'Bingo board'], aBintang: ['Petak bintang percuma', 'خانة النجمة المجانية', 'Free star space'], aBuka: ['Kad {0}, dibuka oleh {1}', 'البطاقة {0}، فتحها {1}', 'Card {0}, opened by {1}'], aKad: ['Buka kad baris {0}, lajur {1}', 'افتح البطاقة: الصف {0}، العمود {1}', 'Open card row {0}, column {1}'], aTutupKad: ['Tutup kad tanpa menjawab', 'أغلق البطاقة دون إجابة', 'Close card without answering'],
    taipSoalan: ['Taip soalan di sini, atau sebut sahaja…', 'اكتب السؤال هنا، أو اسأل شفويًّا…', 'Type the question here, or just say it…'], soalanCikgu: ['Soalan cikgu', 'سؤال المعلم', "Teacher's question"],
    betul: ['✓ Betul', '✓ صحيح', '✓ Correct'], salah: ['✗ Salah', '✗ خطأ', '✗ Wrong'], jBetul: ['✓ Jawapan betul', '✓ إجابة صحيحة', '✓ Correct answer'], jSalah: ['✗ Jawapan salah', '✗ إجابة خاطئة', '✗ Wrong answer'],
    semakSemua: ['Semak jawapan', 'مراجعة الإجابات', 'Review answers'],
    semak: ['Semak jawapan', 'الإجابة', 'Check answer'], semakPendek: ['Semak', 'تحقّق', 'Check'], jawapan: ['Jawapan', 'الإجابة', 'Answer'], teruskan: ['Teruskan', 'متابعة', 'Continue'], kiraBetul: ['Kira sebagai betul', 'احتسبها صحيحة', 'Count as correct'],
    belum: ['✗ Belum tepat', '✗ ليست صحيحة', '✗ Not quite'], dijawab: ['Dijawab: ', 'إجابتك: ', 'Answered: '], jwbIalah: ['Jawapan: ', 'الإجابة: ', 'Answer: '],
    p0: ['ممتاز! Hebat!', 'ممتاز!', 'Excellent!'], p1: ['رائع! Bagus!', 'رائع!', 'Great job!'], p2: ['أحسنت! Syabas!', 'أحسنت!', 'Well done!'], p3: ['مبارك! Tahniah!', 'مبارك!', 'Congratulations!'],
    BINGO: ['BINGO!', 'بنغو!', 'BINGO!'], tahniah: ['Tahniah, ', 'مبارك، ', 'Well done, '], tutup: ['Tutup', 'إغلاق', 'Close'],
    simpan: ['Menyimpan jawapan…', 'جارٍ حفظ الإجابات…', 'Saving answers…'], simpanOk: ['Jawapan disimpan dalam database.', 'حُفظت الإجابات في قاعدة البيانات.', 'Answers saved to the database.'], simpanGagal: ['Belum dapat menghubungi database. Jawapan selamat dalam peranti ini dan akan dihantar kemudian.', 'تعذّر الاتصال بقاعدة البيانات. الإجابات محفوظة في هذا الجهاز وستُرسل لاحقًا.', 'Could not reach the database. Answers are safe on this device and will be sent later.'], tiadaDb: ['Database belum disambung. Jawapan disimpan dalam peranti ini dahulu.', 'قاعدة البيانات غير متصلة. حُفظت الإجابات في هذا الجهاز.', 'No database connected yet. Answers are kept on this device.'],
    selesai: ['Permainan selesai!', 'انتهت اللعبة!', 'Game over!'], seri: ['Seri!', 'تعادل!', "It's a tie!"], menang: ['| menang!', 'الفائز: |', '| wins!'], kiraan: ['{0} betul, {1} salah', 'صحيحة: {0}، خاطئة: {1}', '{0} correct, {1} wrong'], tukar: ['Tukar topik', 'تغيير الموضوع', 'Change topic'], lagi: ['Main lagi', 'العب مرة أخرى', 'Play again'],
    pemasa: ['Pemasa', 'المؤقت', 'Timer'], tempoh: ['Tempoh pemasa', 'مدة المؤقت', 'Timer length'], pMula: ['▶ Mula', '▶ ابدأ', '▶ Start'], jeda: ['⏸ Jeda', '⏸ إيقاف', '⏸ Pause'], reset: ['↻ Reset', '↻ إعادة', '↻ Reset'], masaTamat: ['⏰ Masa tamat!', '⏰ انتهى الوقت!', "⏰ Time's up!"],
    m30: ['30 saat', '٣٠ ثانية', '30 seconds'], m60: ['1 minit', 'دقيقة واحدة', '1 minute'], m120: ['2 minit', 'دقيقتان', '2 minutes'], m180: ['3 minit', '٣ دقائق', '3 minutes'], m300: ['5 minit', '٥ دقائق', '5 minutes'],
    // Disimpan dalam database dalam Bahasa Melayu, diterjemah semasa dipaparkan sahaja
    dBetul: ['Betul (ditanda cikgu)', 'صحيح (بتقييم المعلم)', 'Correct (marked by teacher)'], dSalah: ['Salah (ditanda cikgu)', 'خطأ (بتقييم المعلم)', 'Wrong (marked by teacher)'], dLisan: ['Soalan lisan', 'سؤال شفوي', 'Spoken question']
  };
  const KOD = ['ms', 'ar', 'en']; let i = Math.max(0, KOD.indexOf(TT.baca('fb-bahasa', 'ms')));
  const angka = n => i === 1 ? String(n).replace(/\d/g, d => String.fromCharCode(0x660 + +d)) : String(n);
  const t = (k, ...a) => KAMUS[k][i].replace(/\{(\d)\}/g, (_, n) => angka(a[n]));
  const pasang = () => { document.documentElement.lang = KOD[i]; document.documentElement.dir = i === 1 ? 'rtl' : 'ltr'; document.title = t('nama'); };
  window.Bahasa = {
    t, angka, KAMUS, asal: k => KAMUS[k][0], get arab() { return i === 1; },
    papar: s => { const k = ['dBetul', 'dSalah', 'dLisan', 'lisanTopik'].find(k => KAMUS[k][0] === s); return k ? t(k) : s; },
    suis: lepas => TT.h('div', { className: 'suis bahasa', role: 'group', 'aria-label': t('bahasa') }, [['BM', 'Bahasa Melayu'], ['ع', 'العربية'], ['EN', 'English']].map(([s, n], k) => TT.h('button', { type: 'button', textContent: s, title: n, 'aria-label': n, lang: KOD[k], 'aria-pressed': String(k === i), onclick: () => { if (k === i) return; i = k; TT.simpan('fb-bahasa', KOD[k]); pasang(); lepas(); } })))
  };
  pasang();
})();

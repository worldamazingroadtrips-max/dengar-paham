// Ungkapan kajian. Disusun Claude, BELUM diperiksa ustadz.
// Tanda *1 dan *2 di depan = ayat Al-Fatihah, dibacakan qari. Tanda * saja = zikir atau pujian, dibaca suara buatan komputer seperti yang lain.
const u = t => t.trim().split('\n').map(b => {
  const [ar, latin, arti] = b.split('|').map(s => s.trim()), m = ar.match(/^\*(\d?)/);
  return { ar: ar.replace(/^\*\d?\s*/, ''), latin, arti, qari: m && m[1] ? +m[1] : 0 };
});
export const KELOMPOK = [
  { id: 'pembuka', bulan: 1, nama: 'Pembuka', guna: 'Terdengar di menit pertama kajian.', isi: u(`
*1 بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيم|bismillaahir-raḥmaanir-raḥiim|dengan nama Allah Yang Maha Pengasih, Maha Penyayang
*2 الحَمْدُ للهِ رَبِّ العَالَمِين|al-ḥamdu lillaahi rabbil-‘aalamiin|segala puji bagi Allah, Tuhan seluruh alam
* وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ الله|wash-shalaatu was-salaamu ‘alaa rasuulillaah|selawat dan salam untuk Rasulullah
* وَعَلَى آلِهِ وَصَحْبِهِ أَجْمَعِين|wa ‘alaa aalihii wa shaḥbihii ajma‘iin|dan untuk keluarga serta semua sahabatnya
أَمَّا بَعْد|ammaa ba‘d|adapun sesudah itu (tanda masuk ke isi)
قَالَ المُؤَلِّف|qaalal-mu’allif|penulis kitab berkata
قَالَ الشَّيْخ|qaalasy-syaikh|syaikh berkata
قَوْلُهُ|qauluhu|perkataannya
يَعْنِي|ya‘nii|maksudnya
المُرَاد|al-muraad|yang dimaksud
هَذَا البَاب|haadzal-baab|bab ini
فِي هَذَا الدَّرْس|fii haadzad-dars|dalam pelajaran ini
نَبْدَأ|nabda’|kita mulai
نَقْرَأ|naqra’|kita membaca
وَصَلْنَا إِلَى|washalnaa ilaa|kita sampai pada`) },
  { id: 'penghubung', bulan: 1, nama: 'Kata penghubung', guna: 'Penanda arah pembicaraan. Kalau ini tertangkap, alurnya ikut tertangkap.', isi: u(`
ثُمَّ|tsumma|kemudian
لَكِنْ|laakin|tetapi
لِأَنَّ|li’anna|karena
إِذَنْ|idzan|jadi, kalau begitu
أَيْضًا|aidhan|juga
كَذَلِك|kadzaalik|demikian pula
مَثَلًا|matsalan|misalnya
بِمَعْنَى|bima‘naa|dengan arti
بَلْ|bal|bahkan, melainkan
أَمَّا|ammaa|adapun
إِذَا|idzaa|apabila
حَتَّى|ḥattaa|sampai, sehingga
لِذَلِك|lidzaalik|oleh karena itu
هَذَا يَدُلُّ عَلَى|haadzaa yadullu ‘alaa|ini menunjukkan
بِخِلَاف|bikhilaaf|berbeda dengan
المَقْصُود|al-maqshuud|intinya, yang dituju
أَوَّلًا|awwalan|pertama
ثَانِيًا|tsaaniyan|kedua
انْتَبِهْ|intabih|perhatikan
وَاضِح؟|waadhiḥ?|jelas?`) },
  { id: 'dalil', bulan: 2, nama: 'Dalil', guna: 'Tanda bahwa ayat atau hadis akan dibacakan.', isi: u(`
* قَالَ اللهُ تَعَالَى|qaalallaahu ta‘aalaa|Allah Ta'ala berfirman
* قَالَ النَّبِيُّ ﷺ|qaalan-nabiyyu shallallaahu ‘alaihi wa sallam|Nabi ﷺ bersabda
فِي الحَدِيث|fil-ḥadiits|dalam hadis
رَوَاهُ البُخَارِي|rawaahul-bukhaarii|diriwayatkan oleh Bukhari
رَوَاهُ مُسْلِم|rawaahu muslim|diriwayatkan oleh Muslim
مُتَّفَقٌ عَلَيْه|muttafaqun ‘alaih|disepakati Bukhari dan Muslim
حَدِيثٌ صَحِيح|ḥadiitsun shaḥiiḥ|hadis sahih
حَدِيثٌ ضَعِيف|ḥadiitsun dha‘iif|hadis lemah
الآيَة|al-aayah|ayat
الدَّلِيل|ad-daliil|dalil
مَا الدَّلِيل؟|mad-daliil?|apa dalilnya?
وَجْهُ الدَّلَالَة|wajhud-dalaalah|sisi yang menjadi dalil
الإِجْمَاع|al-ijmaa‘|kesepakatan ulama
القِيَاس|al-qiyaas|kias
الصَّحَابَة|ash-shaḥaabah|para sahabat Nabi
عَنْ أَبِي هُرَيْرَة|‘an abii hurairah|dari Abu Hurairah
السَّنَد|as-sanad|rantai periwayat
السُّنَّة|as-sunnah|sunah Nabi`) },
  { id: 'hukum', bulan: 2, nama: 'Hukum', guna: 'Kata yang menentukan boleh atau tidaknya sesuatu. Untuk mengenali kata saja, bukan untuk mengambil fatwa.', isi: u(`
وَاجِب|waajib|wajib
مُسْتَحَبّ|mustaḥabb|dianjurkan
مَكْرُوه|makruuh|makruh, sebaiknya ditinggalkan
حَرَام|ḥaraam|haram
مُبَاح|mubaaḥ|mubah
يَجُوز|yajuuz|boleh
لَا يَجُوز|laa yajuuz|tidak boleh
شَرْط|syarth|syarat
رُكْن|rukn|rukun
يَصِحّ|yashiḥḥ|sah
لَا يَصِحّ|laa yashiḥḥ|tidak sah
يَبْطُل|yabthul|batal
الرَّاجِح|ar-raajiḥ|pendapat yang lebih kuat
قَوْلُ الجُمْهُور|qaulul-jumhuur|pendapat mayoritas ulama
فِيهِ خِلَاف|fiihi khilaaf|ada perbedaan pendapat
المَسْأَلَة|al-mas’alah|persoalan
الحُكْم|al-ḥukm|hukumnya`) },
  { id: 'akidah', bulan: 3, nama: 'Akidah', guna: 'Istilah yang sering muncul di pelajaran tauhid.', isi: u(`
التَّوْحِيد|at-tauḥiid|mengesakan Allah
الشِّرْك|asy-syirk|menyekutukan Allah
الإِيمَان|al-iimaan|iman
العِبَادَة|al-‘ibaadah|ibadah
الأَسْمَاءُ وَالصِّفَات|al-asmaa’u wash-shifaat|nama dan sifat Allah
أَهْلُ السُّنَّةِ وَالجَمَاعَة|ahlus-sunnati wal-jamaa‘ah|Ahlus Sunnah wal Jamaah
البِدْعَة|al-bid‘ah|perkara baru dalam agama
السَّلَف|as-salaf|generasi awal umat Islam
الإِخْلَاص|al-ikhlaash|ikhlas
القَدَر|al-qadar|takdir
اليَوْمُ الآخِر|al-yaumul-aakhir|hari akhir
المَلَائِكَة|al-malaa’ikah|para malaikat
الرُّسُل|ar-rusul|para rasul
النِّفَاق|an-nifaaq|kemunafikan
التَّوَكُّل|at-tawakkul|tawakal`) },
  { id: 'penutup', bulan: 3, nama: 'Tanya jawab dan penutup', guna: 'Pola yang berulang di akhir setiap halaqah.', isi: u(`
* وَاللهُ أَعْلَم|wallaahu a‘lam|Allah lebih mengetahui
نَكْتَفِي بِهَذَا القَدْر|naktafii bihaadzal-qadr|kita cukupkan sampai di sini
فِي الدَّرْسِ القَادِم|fid-darsil-qaadim|pada pelajaran berikutnya
بَارَكَ اللهُ فِيكُم|baarakallaahu fiikum|semoga Allah memberkahi kalian
جَزَاكُمُ اللهُ خَيْرًا|jazaakumullaahu khairan|semoga Allah membalas kalian dengan kebaikan
السُّؤَال|as-su’aal|pertanyaan
يَقُولُ السَّائِل|yaquulus-saa’il|penanya berkata
أَحْسَنَ اللهُ إِلَيْكُم|aḥsanallaahu ilaikum|semoga Allah berbuat baik kepada Anda (pembuka pertanyaan)
الجَوَاب|al-jawaab|jawabannya
نَعَم|na‘am|ya
سُؤَالٌ آخَر|su’aalun aakhar|pertanyaan lain
مَا حُكْمُ|maa ḥukmu|apa hukum
مَا مَعْنَى|maa ma‘naa|apa arti
هَلْ يَجُوز|hal yajuuz|apakah boleh
* سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِك|subḥaanakallaahumma wa biḥamdik|Mahasuci Engkau ya Allah, dan dengan memuji-Mu (awal doa penutup majelis)`) }
];

// Pengumuman dan jadwal di halaqah. Draf, memakai suara mesin. Tidak berisi hukum atau fatwa.
const d = t => t.map(([ar, arti, tanya, opsi]) => ({ ar, arti, tanya, opsi }));
export const JADWAL = d([
  ['الدَّرْسُ القَادِمُ بَعْدَ صَلَاةِ المَغْرِب، يَوْمَ الأَحَد.', 'Pelajaran berikutnya sesudah salat Magrib, hari Ahad.', 'Kapan pelajaran berikutnya?', ['Ahad sesudah Magrib', 'Senin sesudah Isya', 'Ahad sesudah Subuh']],
  ['لَا دَرْسَ اليَوْم. نَلْتَقِي غَدًا بَعْدَ العَصْر.', 'Hari ini tidak ada pelajaran. Kita bertemu besok sesudah Asar.', 'Kapan bertemu lagi?', ['Besok sesudah Asar', 'Hari ini sesudah Asar', 'Lusa sesudah Magrib']],
  ['افْتَحُوا الكِتَاب، صَفْحَةَ ثَلَاثِين.', 'Buka kitabnya, halaman tiga puluh.', 'Halaman berapa?', ['Tiga puluh', 'Dua puluh', 'Tiga belas']],
  ['وَصَلْنَا إِلَى البَابِ الخَامِسِ مِنَ الكِتَاب.', 'Kita sampai pada bab kelima kitab ini.', 'Pelajarannya sampai di mana?', ['Bab kelima', 'Bab keempat', 'Halaman lima']],
  ['نَكْتَفِي بِهَذَا القَدْر، وَنُكْمِلُ فِي الدَّرْسِ القَادِم.', 'Kita cukupkan sampai di sini, dan kita lanjutkan pada pelajaran berikutnya.', 'Apa maksudnya?', ['Pelajaran selesai, lanjut pertemuan berikutnya', 'Pelajaran diulang dari awal', 'Pelajaran pindah tempat']],
  ['مَنْ عِنْدَهُ سُؤَال، فَلْيَكْتُبْهُ فِي وَرَقَة.', 'Siapa yang punya pertanyaan, tulislah di kertas.', 'Bagaimana cara bertanya?', ['Ditulis di kertas', 'Mengangkat tangan', 'Menunggu di luar']],
  ['سَنَبْدَأُ اليَوْمَ كِتَابًا جَدِيدًا.', 'Hari ini kita akan memulai kitab baru.', 'Apa yang terjadi hari ini?', ['Memulai kitab baru', 'Menamatkan kitab', 'Ujian']],
  ['الدَّرْسُ يَبْدَأُ بَعْدَ عَشْرِ دَقَائِق.', 'Pelajaran dimulai sepuluh menit lagi.', 'Kapan pelajarannya dimulai?', ['Sepuluh menit lagi', 'Sebentar lagi selesai', 'Satu jam lagi']],
  ['الكِتَابُ مَوْجُودٌ فِي المَكْتَبَة، عِنْدَ البَابِ الكَبِير.', 'Kitabnya ada di perpustakaan, di dekat pintu besar.', 'Di mana kitabnya?', ['Di perpustakaan', 'Di kelas', 'Di rumah guru']]
]);

// Menyusun pertanyaan sopan. Kata dalam urutan yang benar. Draf.
export const TANYA = [
  ['Apa arti kata ini?', 'مَا|مَعْنَى|هَذِهِ|الكَلِمَة؟', 'maa ma‘naa haadzihil-kalimah?'],
  ['Kapan pelajaran berikutnya?', 'مَتَى|الدَّرْسُ|القَادِم؟', 'matad-darsul-qaadim?'],
  ['Di mana tempat pelajarannya?', 'أَيْنَ|مَكَانُ|الدَّرْس؟', 'aina makaanud-dars?'],
  ['Kita sampai di halaman berapa?', 'إِلَى|أَيِّ|صَفْحَةٍ|وَصَلْنَا؟', 'ilaa ayyi shafḥatin washalnaa?'],
  ['Bisakah hadisnya diulang?', 'هَلْ|يُمْكِنُ|أَنْ|تُعِيدُوا|الحَدِيث؟', 'hal yumkinu an tu‘iidul-ḥadiits?'],
  ['Apa nama kitab yang Anda jelaskan?', 'مَا|اسْمُ|الكِتَابِ|الَّذِي|تَشْرَحُونَه؟', 'masmul-kitaabil-ladzii tasyraḥuunah?'],
  ['Apa dalil persoalan ini?', 'مَا|الدَّلِيلُ|عَلَى|هَذِهِ|المَسْأَلَة؟', 'mad-daliilu ‘alaa haadzihil-mas’alah?'],
  ['Dari mana saya membeli kitabnya?', 'مِنْ|أَيْنَ|أَشْتَرِي|الكِتَاب؟', 'min aina asytaril-kitaab?']
].map(([arti, k, latin]) => ({ arti, kata: k.split('|'), latin }));

// Rekaman di kanal YouTube resmi televisi Saudi (Saudi Sunnah TV, terverifikasi). Diputar lewat pemutar resmi YouTube.
export const VIDEO = [
  { id: 'lv-opUs3sYM', judul: 'Tujuh golongan yang dinaungi Allah', guru: 'Syaikh Abdurrazzaq Al-Badr', menit: 8, untuk: 'Paling cocok untuk mulai' },
  { id: '_Z31aCNXdMg', judul: 'Hakikat iman kepada Allah', guru: 'Syaikh Abdurrazzaq Al-Badr', menit: 11, untuk: 'Pelan dan jelas' },
  { id: 'xqGdrXzPw_M', judul: 'Bersedekah dengan yang dicintai', guru: 'Syaikh Abdurrazzaq Al-Badr', menit: 12, untuk: 'Pelan dan jelas' },
  { id: 'sOQ7vGMiakA', judul: 'Kejujuran', guru: 'Syaikh Abdul Muhsin Al-Qasim', menit: 6, untuk: 'Pendek' },
  { id: 'XLl1uqTQML0', judul: 'Sebab manisnya iman', guru: 'Syaikh Abdul Muhsin Al-Qasim', menit: 9, untuk: 'Pendek' },
  { id: 'ac6CZ3MbF6k', judul: 'Syarah Al-Adab Al-Mufrad', guru: 'Syaikh Abdurrazzaq Al-Badr', menit: 15, untuk: 'Membaca kitab' },
  { id: 'Wpz-W04EDFA', judul: 'Hadis-hadis tentang salat sunah', guru: 'Syaikh Abdurrazzaq Al-Badr', menit: 20, untuk: 'Latihan tahan dengar' }
];
export const SIARAN = {
  madinah: 'UCROKYPep-UuODNwyipe6JMw',
  makkah: 'https://www.youtube.com/channel/UCos52azQNBgW63_9uDJoPDA',
  salat: { id: 'LlOfPin4YAc', judul: 'Salat Magrib di Masjid Nabawi', menit: 10 }
};
// Situs resmi yang bisa dibuka dari halaman kajian
export const GURU = [
  { nama: 'Abdurrazzaq Al-Badr', ket: 'Mengajar di Masjid Nabawi. Bahasanya paling ramah untuk pemula.', url: 'https://al-badr.net/', situs: 'al-badr.net' },
  { nama: 'Sulaiman Ar-Ruhaily', ket: 'Rekaman pelajarannya ada di kanal pelajaran Masjid Nabawi.', url: 'https://www.youtube.com/@wmngovksa', situs: 'YouTube' },
  { nama: 'Abdul Aziz bin Baz', ket: 'Wafat 1999. Arsip pelajaran dan fatwa.', url: 'https://binbaz.org.sa/', situs: 'binbaz.org.sa' },
  { nama: 'Muhammad bin Shalih Al-Utsaimin', ket: 'Wafat 2001. Banyak berisi tanya jawab dengan murid.', url: 'https://binothaimeen.net/', situs: 'binothaimeen.net' },
  { nama: 'Shalih Al-Fauzan', ket: 'Bicaranya cepat. Mulai sesudah bulan ketujuh.', url: 'https://www.alfawzan.af.org.sa/', situs: 'alfawzan.af.org.sa' },
  { nama: 'Ibrahim Ar-Ruhaily', ket: 'Jadwal dan rekaman di akun resminya.', url: 'https://x.com/rehyli', situs: 'x.com/rehyli' },
  { nama: 'Assim Al-Hakeem', ket: 'Banyak mengajar dalam bahasa Inggris, bagus sebagai jembatan.', url: 'https://www.assimalhakeem.net/', situs: 'assimalhakeem.net' },
  { nama: 'Sa\'ad Al-Atiq', ket: 'Penceramah nasihat. Tautan resminya belum ditemukan, jadi belum ditautkan.' }
];

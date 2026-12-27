// Percakapan di kampus. Bahasa Arab fusha, dan tiga keadaan juga punya versi logat Hijaz (santai). Disusun Claude, BELUM diperiksa penutur asli. Bunyinya memakai suara mesin.
const urai = t => t.trim().split('\n').map(b => {
  const [siapa, ar, latin, arti] = b.split('|').map(s => s.trim());
  return { siapa, ar, latin, arti, potong: null };
});
const dialog = (id, bulan, nama, bisa, tempat, lawan, teks, logat) => ({ id, bulan, nama, bisa, catatan: logat ? 'Fusha Anda akan dimengerti di mana saja. Di antara mereka sendiri, di kantin, dan di asrama, orang Saudi memakai logat daerahnya. Contoh di sini logat Jeddah.' : '',
  dialog: [{ id: id + '-1', judul: logat ? nama + ', fusha' : nama, tempat, lawan: { D: lawan }, baris: urai(teks) }, ...(logat ? [{ id: id + '-2', judul: nama + ', logat', tempat: logat[0], lawan: { D: logat[1] }, santai: true, baris: urai(logat[2]) }] : [])] });
export const KEGIATAN = [
  dialog('kampus-kenal', 1, 'Memperkenalkan diri', 'menyebut nama, asal, dan tujuan belajar', 'Hari pertama. Seorang teman duduk di samping Anda.', 'Teman baru', `
D|السَّلَامُ عَلَيْكُم. مَا اسْمُك؟|assalaamu ‘alaikum. masmuk?|Assalamu'alaikum. Siapa nama Anda?
J|وَعَلَيْكُمُ السَّلَام. اسْمِي أَحْمَد.|wa ‘alaikumus-salaam. ismii aḥmad.|Wa'alaikumussalam. Nama saya Ahmad.
D|مِنْ أَيْنَ أَنْتَ؟|min aina anta?|Anda dari mana?
J|أَنَا مِنْ إِنْدُونِيسِيَا.|ana min induuniisiyaa.|Saya dari Indonesia.
D|مَاذَا تَدْرُس؟|maadzaa tadrus?|Anda belajar apa?
J|أَدْرُسُ اللُّغَةَ العَرَبِيَّة.|adrusul-lughatal-‘arabiyyah.|Saya belajar bahasa Arab.
D|لِمَاذَا؟|limaadzaa?|Mengapa?
J|أُرِيدُ أَنْ أَفْهَمَ القُرْآن.|uriidu an afhamal-qur’aan.|Saya ingin memahami Al-Qur'an.`),
  dialog('kampus-wawancara', 2, 'Wawancara masuk', 'menjawab pertanyaan dasar penguji', 'Anda duduk di depan penguji.', 'Penguji', `
D|عَرِّفْ بِنَفْسِك.|‘arrif binafsik.|Perkenalkan diri Anda.
J|اسْمِي أَحْمَد، مِنْ إِنْدُونِيسِيَا.|ismii aḥmad, min induuniisiyaa.|Nama saya Ahmad, dari Indonesia.
D|كَمْ عُمْرُك؟|kam ‘umruk?|Berapa umur Anda?
J|عُمْرِي تِسْعَةَ عَشَرَ عَامًا.|‘umrii tis‘ata ‘asyara ‘aaman.|Umur saya sembilan belas tahun.
D|كَمْ جُزْءًا تَحْفَظ؟|kam juz’an taḥfazh?|Berapa juz yang Anda hafal?
J|أَحْفَظُ ثَلَاثَةَ أَجْزَاء.|aḥfazhu tsalaatsata ajzaa’.|Saya hafal tiga juz.
D|لِمَاذَا اخْتَرْتَ هَذِهِ الجَامِعَة؟|limaadzakhtarta haadzihil-jaami‘ah?|Mengapa Anda memilih kampus ini?
J|لِأَنَّ العُلَمَاءَ هُنَا كَثِيرُون.|li’annal-‘ulamaa’a hunaa katsiiruun.|Karena di sini banyak ulama.`),
  dialog('kampus-daftar', 2, 'Daftar ulang', 'menemukan kantor pendaftaran dan menanyakan berkas', 'Anda baru tiba di kampus.', 'Petugas', `
J|مِنْ فَضْلِك، أَيْنَ مَكْتَبُ التَّسْجِيل؟|min fadhlik, aina maktabut-tasjiil?|Permisi, di mana kantor pendaftaran?
D|فِي المَبْنَى الإِدَارِيّ، فِي الدَّوْرِ الأَوَّل.|fil-mabnal-idaariyy, fid-dauril-awwal.|Di gedung administrasi, lantai satu.
J|مَا الأَوْرَاقُ المَطْلُوبَة؟|mal-auraaqul-mathluubah?|Berkas apa yang diperlukan?
D|صُورَةُ الجَوَاز، وَأَصْلُ الشَّهَادَة.|shuuratul-jawaaz, wa ashlusy-syahaadah.|Fotokopi paspor, dan ijazah asli.
J|مَتَى تَبْدَأُ الدِّرَاسَة؟|mataa tabda’ud-diraasah?|Kapan kuliah dimulai?
D|يَوْمَ الأَحَدِ القَادِم.|yaumal-aḥadil-qaadim.|Hari Ahad depan.`),
  dialog('kampus-asrama', 3, 'Asrama', 'mengambil kunci dan menanyakan fasilitas', 'Anda berdiri di meja penjaga asrama.', 'Penjaga asrama', `
J|السَّلَامُ عَلَيْكُم. أَنَا طَالِبٌ جَدِيد.|assalaamu ‘alaikum. ana thaalibun jadiid.|Assalamu'alaikum. Saya mahasiswa baru.
D|أَهْلًا وَسَهْلًا. مَا رَقْمُ غُرْفَتِك؟|ahlan wa sahlan. maa raqmu ghurfatik?|Selamat datang. Nomor kamar Anda berapa?
J|لَا أَعْرِف. مَتَى أَسْتَلِمُ المِفْتَاح؟|laa a‘rif. mataa astalimul-miftaaḥ?|Saya tidak tahu. Kapan saya menerima kunci?
D|الآن. وَقِّعْ هُنَا مِنْ فَضْلِك.|al-aan. waqqi‘ hunaa min fadhlik.|Sekarang. Tolong tanda tangan di sini.
J|هَلْ يُوجَدُ إِنْتَرْنِت فِي السَّكَن؟|hal yuujadu intarnit fis-sakan?|Apakah ada internet di asrama?
D|نَعَم، كَلِمَةُ السِّرِّ عَلَى البَاب.|na‘am, kalimatus-sirri ‘alal-baab.|Ya, kata sandinya ada di pintu.`,
    ['Penjaga asramanya orang Jeddah dan memakai logat.', 'Penjaga asrama', `
J|السَّلَامُ عَلَيْكُم. أَنَا طَالِب جَدِيد.|assalaamu ‘alaikum. ana thaalib jadiid.|Assalamu'alaikum. Saya mahasiswa baru.
D|هَلَا والله. كَم رَقَم غُرْفَتَك؟|hala wallah. kam ragam ghurfatak?|Selamat datang. Nomor kamarmu berapa?
J|مَا أَدْرِي. مِن فِين آخُذ المِفْتَاح؟|maa adri. min feen aakhudz al-miftaaḥ?|Saya tidak tahu. Kuncinya diambil di mana?
D|مِن هِنَا. وَقِّع، لَو سَمَحْت.|min hina. waggi‘, law samaḥt.|Di sini. Tanda tangan dulu, tolong.
J|فِي نِت فِي السَّكَن؟|fii nit fis-sakan?|Ada internet di asrama?
D|إِيوَه، الرَّقَم السِّرِّي عَلَى البَاب.|iiwa, ar-ragam as-sirri ‘ala l-baab.|Ada, kata sandinya di pintu.`]),
  dialog('kampus-kelas', 3, 'Di kelas', 'memahami perintah dosen dan bertanya arti kata', 'Pelajaran baru dimulai.', 'Dosen', `
D|افْتَحُوا الكِتَاب، صَفْحَةَ عِشْرِين.|iftaḥul-kitaab, shafḥata ‘isyriin.|Buka bukunya, halaman dua puluh.
J|عَفْوًا يَا أُسْتَاذ، أَيُّ صَفْحَة؟|‘afwan yaa ustaadz, ayyu shafḥah?|Maaf, Ustaz, halaman berapa?
D|صَفْحَةُ عِشْرِين. اقْرَأْ يَا أَحْمَد.|shafḥatu ‘isyriin. iqra’ yaa aḥmad.|Halaman dua puluh. Baca, Ahmad.
J|مَا مَعْنَى هَذِهِ الكَلِمَة؟|maa ma‘naa haadzihil-kalimah?|Apa arti kata ini?
D|مَعْنَاهَا: الطَّرِيق.|ma‘naahaa: ath-thariiq.|Artinya: jalan.
J|فَهِمْتُ، شُكْرًا.|fahimtu, syukran.|Saya paham, terima kasih.`),
  dialog('kampus-teman', 3, 'Teman sekelas', 'mengobrol ringan dengan teman dari negara lain', 'Jam istirahat.', 'Teman sekelas', `
D|مِنْ أَيْنَ أَنْتَ؟|min aina anta?|Kamu dari mana?
J|مِنْ إِنْدُونِيسِيَا. وَأَنْتَ؟|min induuniisiyaa. wa anta?|Dari Indonesia. Kamu?
D|أَنَا مِنْ نَيْجِيرِيَا. فِي أَيِّ مُسْتَوًى أَنْتَ؟|ana min naijiiriyaa. fii ayyi mustawan anta?|Saya dari Nigeria. Kamu di tingkat berapa?
J|فِي المُسْتَوَى الأَوَّل.|fil-mustawal-awwal.|Di tingkat satu.
D|هَلْ نَذْهَبُ إِلَى المَطْعَمِ مَعًا؟|hal nadzhabu ilal-math‘ami ma‘an?|Kita pergi ke kantin bersama?
J|نَعَم، هَيَّا بِنَا.|na‘am, hayyaa binaa.|Ya, ayo.`,
    ['Teman Anda orang Jeddah. Di luar kelas ia memakai logat.', 'Teman sekelas', `
D|إِنْتَ مِن فِين؟|inta min feen?|Kamu dari mana?
J|مِن إِنْدُونِيسْيَا. وإِنْتَ؟|min induuniisya. w-inta?|Dari Indonesia. Kamu?
D|أَنَا مِن جِدَّة. إِيش تِدْرُس؟|ana min jidda. eesy tidrus?|Saya dari Jeddah. Kamu belajar apa?
J|قَاعِد أَتْعَلَّم عَرَبِي.|gaa‘id at‘allam ‘arabi.|Saya sedang belajar bahasa Arab.
D|كَلَامَك كْوَيِّس! نِرُوح المَطْعَم سَوَا؟|kalaamak kwayyis! niruuḥ al-math‘am sawa?|Bahasamu bagus! Kita ke kantin bersama?
J|يَلَّا، نِرُوح.|yalla, niruuḥ.|Ayo, kita pergi.`]),
  dialog('kampus-pustaka', 4, 'Perpustakaan', 'meminjam buku dan menanyakan masa pinjam', 'Anda membawa buku ke meja petugas.', 'Petugas perpustakaan', `
J|أُرِيدُ أَنْ أَسْتَعِيرَ هَذَا الكِتَاب.|uriidu an asta‘iira haadzal-kitaab.|Saya ingin meminjam buku ini.
D|أَعْطِنِي البِطَاقَةَ الجَامِعِيَّة.|a‘thinil-bithaaqatal-jaami‘iyyah.|Berikan kartu mahasiswa Anda.
J|تَفَضَّل. كَمْ مُدَّةُ الإِعَارَة؟|tafadhdhal. kam muddatul-i‘aarah?|Silakan. Berapa lama masa pinjamnya?
D|أُسْبُوعَانِ فَقَط.|usbuu‘aani faqath.|Dua minggu saja.`),
  dialog('kampus-kantin', 4, 'Kantin kampus', 'memesan makanan dan minuman', 'Anda di depan penjual.', 'Penjual', `
D|مَاذَا تَطْلُب؟|maadzaa tathlub?|Mau pesan apa?
J|أُرِيدُ خُبْزًا وَشَايًا بِالحَلِيب.|uriidu khubzan wa syaayan bil-ḥaliib.|Saya mau roti dan teh susu.
D|سَبْعَةُ رِيَالَات.|sab‘atu riyaalaat.|Tujuh riyal.
J|تَفَضَّل. هَلْ عِنْدَكُمْ مَاءٌ بَارِد؟|tafadhdhal. hal ‘indakum maa’un baarid?|Silakan. Apakah ada air dingin?
D|نَعَم، فِي الثَّلَّاجَة.|na‘am, fits-tsallaajah.|Ada, di kulkas.`,
    ['Antreannya panjang. Penjualnya memakai logat.', 'Penjual', `
D|هَلَا، إِيش تِبْغَى؟|hala, eesy tibgha?|Halo, mau apa?
J|أَبْغَى خُبْز وشَاهِي بِحَلِيب.|abgha khubz wu syaahi bi-ḥaliib.|Saya mau roti dan teh susu.
D|سَبْعَة رِيَال. كَاش وَلَّا شَبَكَة؟|sab‘a riyaal. kaasy walla syabaka?|Tujuh riyal. Tunai atau kartu?
J|شَبَكَة. عِنْدَكُم مُويَة بَارْدَة؟|syabaka. ‘indakum mooya baarda?|Kartu. Ada air dingin?
D|إِيوَه، فِي الثَّلَّاجَة.|iiwa, fits-tsallaaja.|Ada, di kulkas.
J|شُكْرًا. اللهُ يِعْطِيك العَافِيَة.|syukran. allaah yi‘thiik al-‘aafya.|Terima kasih. Semoga Allah memberi Anda kesehatan.`]),
  dialog('kampus-iqamah', 5, 'Mengurus iqamah', 'menanyakan kapan dan di mana kartu izin tinggal diambil', 'Anda di kantor kemahasiswaan.', 'Petugas', `
J|مَتَى تَصْدُرُ الإِقَامَة؟|mataa tashdurul-iqaamah?|Kapan iqamah saya terbit?
D|بَعْدَ أُسْبُوعٍ تَقْرِيبًا.|ba‘da usbuu‘in taqriiban.|Kira-kira seminggu lagi.
J|أَيْنَ أَسْتَلِمُهَا؟|aina astalimuhaa?|Di mana saya mengambilnya?
D|هُنَا، فِي مَكْتَبِ شُؤُونِ الطُّلَّاب.|hunaa, fii maktabi syu’uunith-thullaab.|Di sini, di kantor kemahasiswaan.
J|جَزَاكَ اللهُ خَيْرًا.|jazaakallaahu khairan.|Semoga Allah membalas kebaikan Anda.`),
  dialog('kampus-presentasi', 6, 'Presentasi', 'membuka dan menutup presentasi singkat', 'Giliran Anda maju ke depan kelas.', 'Dosen', `
D|عِنْدَكَ خَمْسُ دَقَائِق. تَفَضَّل.|‘indaka khamsu daqaa’iq. tafadhdhal.|Anda punya lima menit. Silakan.
J|مَوْضُوعِي اليَوْمَ عَنْ فَضْلِ العِلْم.|maudhuu‘il-yauma ‘an fadhlil-‘ilm.|Topik saya hari ini tentang keutamaan ilmu.
D|مَا مَصَادِرُك؟|maa mashaadiruk?|Apa sumber Anda?
J|كِتَابَانِ مِنْ مَكْتَبَةِ الجَامِعَة.|kitaabaani min maktabatil-jaami‘ah.|Dua buku dari perpustakaan kampus.
D|أَحْسَنْتَ. هَلْ مِنْ سُؤَال؟|aḥsanta. hal min su’aal?|Bagus. Ada pertanyaan?
J|شُكْرًا لِاسْتِمَاعِكُم.|syukran listimaa‘ikum.|Terima kasih atas perhatian kalian.`)
];
export const PENGUMUMAN_KAMPUS = [
  ['المُحَاضَرَةُ فِي القَاعَةِ رَقْمِ أَرْبَعَة.', 'Kuliahnya di ruang nomor empat.', 'Di ruang berapa?', ['Empat', 'Tujuh', 'Sepuluh']],
  ['الاخْتِبَارُ يَوْمَ الخَمِيس، السَّاعَةَ الثَّامِنَةَ صَبَاحًا.', 'Ujiannya hari Kamis, jam delapan pagi.', 'Kapan ujiannya?', ['Kamis jam delapan pagi', 'Senin jam delapan pagi', 'Kamis jam delapan malam']],
  ['سَلِّمُوا الوَاجِبَ قَبْلَ نِهَايَةِ الأُسْبُوع.', 'Kumpulkan tugas sebelum akhir pekan.', 'Apa yang diminta?', ['Mengumpulkan tugas', 'Membayar uang kuliah', 'Mengembalikan buku']],
  ['المَكْتَبَةُ تُغْلَقُ السَّاعَةَ العَاشِرَةَ مَسَاءً.', 'Perpustakaan tutup jam sepuluh malam.', 'Kapan perpustakaan tutup?', ['Jam sepuluh malam', 'Jam dua belas malam', 'Jam empat sore']],
  ['غَدًا إِجَازَة.', 'Besok libur.', 'Ada apa besok?', ['Libur', 'Ujian', 'Kuliah pagi']]
].map(([ar, arti, tanya, opsi]) => ({ ar, arti, tanya, opsi }));

// Program bahasa di sembilan kampus. Ringkasan dari halaman resmi yang terbaca Desember 2026. Selalu cek lagi di situsnya.
export const KAMPUS = [
  { nama: 'Universitas Islam Madinah', program: 'Institut bahasa Arab untuk non-Arab. Ada beasiswa, asrama, dan tiket untuk mahasiswa internasional.', url: 'https://iu.edu.sa/colleges/Institute1' },
  { nama: 'Umm Al-Qura, Makkah', program: 'Diploma persiapan bahasa, gratis, empat tingkat.', url: 'https://uqu.edu.sa/App/Degrees/151' },
  { nama: 'Imam Muhammad bin Saud, Riyadh', program: 'Diploma persiapan bahasa intensif, dan diploma digital dua tahun.', url: 'https://units.imamu.edu.sa/colleges/TeachingArabicLanguageInstitute/studyprograms/Pages/default.aspx' },
  { nama: 'King Saud, Riyadh', program: 'Program intensif empat tingkat selama dua tahun.', url: 'https://ali.ksu.edu.sa/en/Programs-and-Admission' },
  { nama: 'King Abdulaziz, Jeddah', program: 'Diploma dua tahun dan kursus singkat delapan tingkat. Ada tes penempatan.', url: 'https://ali.kau.edu.sa/Pages-%D8%A7%D9%84%D8%A8%D8%B1%D8%A7%D9%85%D8%AC-%D8%A7%D9%84%D8%AF%D8%B1%D8%A7%D8%B3%D9%8A%D8%A9.aspx' },
  { nama: 'King Khalid, Abha', program: 'Persiapan bahasa satu sampai empat semester dan diploma dua tahun.', url: 'https://istudents.kku.edu.sa/en/Admission-Requirements-and-Procedures-for-International-Students' },
  { nama: 'Qassim', program: 'Ada jurusan bahasa Arab untuk non-Arab. Rincian programnya belum ditemukan.', url: 'https://www.qu.edu.sa/colleges/asc/contact/' },
  { nama: 'Taibah, Madinah', program: 'Diploma dua tahun, 84 unit, gratis.', url: 'https://www.taibahu.edu.sa/en/admission-and-study/programs/teaching-arabic-non-native-speakers' },
  { nama: 'Majmaah', program: 'Diploma dua tahun. Status terbarunya belum jelas.', url: 'https://www.mu.edu.sa' }
];

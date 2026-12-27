// Percakapan harian di Arab Saudi.
// asli  = rekaman penutur Jeddah dari kursus FSI "Saudi Arabic Basic Course (Urban Hijazi Dialect)", 1975, karya pemerintah AS,
//         diputar langsung dari archive.org. Tulisan Arabnya disalin ulang dari transkrip Latin di buku kursus.
// draf  = disusun Claude, BELUM diperiksa penutur asli. Bunyinya memakai suara mesin dari HP.
// Satu baris: peran | Arab | bacaan | arti | potongan rekaman (detik). J = Anda, D dan E = lawan bicara.
const arsip = (n, berkas) => `https://archive.org/download/HijaziArabicLesson${n}/${encodeURIComponent(berkas || n + ' A.mp3')}`;

const urai = t => t.trim().split('\n').map(b => {
  const [siapa, ar, latin, arti, potong] = b.split('|').map(s => s.trim());
  return { siapa, ar, latin, arti, potong: potong ? potong.split('-').map(Number) : null };
});
const dialog = (id, judul, tempat, lawan, teks, lain = {}) => ({ id, judul, tempat, lawan, baris: urai(teks), ...lain });
const asli = (id, n, judul, tempat, lawan, teks, berkas) => dialog(id, judul, tempat, lawan, teks, { asli: n, url: arsip(n, berkas) });

export const TOPIK = [
  {
    id: 'taksi', bulan: 1, nama: 'Taksi', bisa: 'menyebut tujuan, menanyakan ongkos, dan menawar',
    catatan: 'Huruf ق di Hijaz sering dibaca g: gariib (dekat), dagiiga (menit). Sopir dari negara lain sering memakai kata nafar (orang), dan memakai fii di mana-mana. Cukup dipahami, tidak perlu ditiru.',
    dialog: [
      asli('taksi-asli', '21', 'Naik taksi ke kedutaan', 'Anda menghentikan taksi di pinggir jalan.', { D: 'Sopir' }, `
J|إِنْتَ فَاضِي؟|inta faadhi?|Anda kosong?|0.9-1.9
D|إِيوَه، اتْفَضَّل.|iiwa, itfadhdhal.|Ya, silakan.|5.3-6.2
J|بِكَم مِن هِنَا لِلسَّفَارَة؟|bikam min hina lis-safaara?|Berapa dari sini ke kedutaan?|9.9-11.3
D|خَمْسَة رِيَال.|khamsa riyaal.|Lima riyal.|15.2-16.1
J|مُو مَعْقُول! تَلَاتَة كِفَايَة.|muu ma'guul! talaata kifaaya.|Tidak masuk akal! Tiga cukup.|20.1-21.9
D|طَيِّب، خَلِّيهَا تَلَاتَة.|thayyib, khalliiha talaata.|Baik, jadi tiga.|26.8-28.1
J|أَنَا مِسْتَعْجِل شُوَيَّة، لَكِن سُوق عَلَى مَهْلَك.|ana mista'jil syuwayya, laakin suug 'ala mahlak.|Saya agak buru-buru, tapi menyetirlah pelan-pelan.|32.9-35.7
D|إِن شَاءَ الله.|in syaa-allaah.|Insya Allah.|41.3-42.1`),
      dialog('taksi-1', 'Ke Masjidil Haram', 'Anda di depan hotel. Sebuah taksi berhenti.', { D: 'Sopir' }, `
D|السَّلَامُ عَلَيْكُم. عَلَى فِين؟|assalaamu 'alaikum. 'ala feen?|Assalamu'alaikum. Mau ke mana?
J|وَعَلَيْكُمُ السَّلَام. الحَرَم، لَو سَمَحْت. بَاب المَلِك فَهْد.|wa 'alaikumus-salaam. al-haram, law samaht. baab al-malik fahd.|Wa'alaikumussalam. Ke Masjidil Haram, tolong. Pintu Raja Fahd.
D|الطَّرِيق زَحْمَة دَحِين. أَنَزِّلَك عِنْدَ الجِسْر؟|ath-thariig zahma dahiin. anazzilak 'ind al-jisr?|Jalannya macet sekarang. Saya turunkan di dekat jembatan?
J|طَيِّب، مَا فِي مُشْكِلَة. بِكَم؟|thayyib, maa fii musykila. bikam?|Baik, tidak masalah. Berapa ongkosnya?
D|ثَلَاثِين رِيَال.|tsalaatsiin riyaal.|Tiga puluh riyal.
J|غَالِي شُوَيَّة. عِشْرِين؟|ghaali syuwayya. 'isyriin?|Agak mahal. Dua puluh?
D|خَمْسَة وعِشْرِين، وخَلَاص. تَفَضَّل ارْكَب.|khamsa wu 'isyriin, wu khalaash. tafadhdhal irkab.|Dua puluh lima, sudah pas. Silakan naik.
J|وَقِّف هِنَا، لَو سَمَحْت.|waggif hina, law samaht.|Berhenti di sini, tolong.`),
      dialog('taksi-2', 'Taksi online menelepon', 'Anda sudah memesan lewat aplikasi. Pengemudinya menelepon.', { D: 'Pengemudi' }, `
D|السَّلَامُ عَلَيْكُم، أَنَا الكَابْتِن. إِنْتَ فِين بِالضَّبْط؟|assalaamu 'alaikum, ana l-kaabtin. inta feen bidh-dhabth?|Assalamu'alaikum, saya pengemudinya. Anda tepatnya di mana?
J|أَنَا قُدَّام الفُنْدُق، عِنْدَ البَاب الرَّئِيسِي.|ana guddaam al-fundug, 'ind al-baab ar-ra-iisi.|Saya di depan hotel, di pintu utama.
D|كَم نَفَر إِنْتُو؟|kam nafar intu?|Kalian berapa orang?
J|إِحْنَا أَرْبَعَة، ومَعَانَا شَنْطَتِين.|ihna arba'a, wu ma'aana syanthateen.|Kami berempat, dan membawa dua koper.
D|طَيِّب، دَقِيقَتِين وأَكُون عِنْدَك.|thayyib, dagiigateen wu akuun 'indak.|Baik, dua menit lagi saya sampai.
J|شُكْراً، أَنَا فِي انْتِظَارَك.|syukran, ana fi ntizhaarak.|Terima kasih, saya tunggu.`),
      dialog('taksi-3', 'Sopir dari negara lain', 'Sopirnya pekerja asing. Bahasa Arabnya disederhanakan.', { D: 'Sopir' }, `
D|السَّلَامُ عَلَيْكُم. فِين رُوح؟|assalaamu 'alaikum. feen ruuh?|Assalamu'alaikum. Mau ke mana?
J|وَعَلَيْكُمُ السَّلَام. الحَرَم، لَو سَمَحْت.|wa 'alaikumus-salaam. al-haram, law samaht.|Wa'alaikumussalam. Ke Masjidil Haram, tolong.
D|كَم نَفَر؟|kam nafar?|Berapa orang?
J|أَرْبَعَة. بِكَم؟|arba'a. bikam?|Empat. Berapa ongkosnya?
D|عِشْرِين رِيَال. الحَرَم فِي قَرِيب.|'isyriin riyaal. al-haram fii gariib.|Dua puluh riyal. Masjidil Haram dekat.
J|الطَّرِيق زَحْمَة؟|ath-thariig zahma?|Jalannya macet?
D|لَا، مَا فِي زَحْمَة.|laa, maa fii zahma.|Tidak, tidak macet.
J|تَمَام، شُكْراً.|tamaam, syukran.|Baik, terima kasih.`)
    ]
  },
  {
    id: 'toko', bulan: 1, nama: 'Toko dan tawar-menawar', bisa: 'menanyakan harga, menawar, dan menutup pembelian',
    catatan: 'Kalimat andalan menawar: bikam aakhir kalaam? (berapa harga terakhir?).',
    dialog: [
      asli('toko-asli', '16', 'Menawar sampai jadi', 'Anda melihat barang di toko.', { D: 'Penjual' }, `
J|قُول، هَادَا يِكَلِّف كَم؟|guul, haada yikallif kam?|Pak, ini harganya berapa?|0.9-2.3
D|هَادَا رَخِيص. بَلَا فُلُوس.|haada rakhiish. bala fuluus.|Ini murah. Seperti gratis.|6.7-8.2
J|يَعْنِي قَدِّيش؟|ya'ni gaddeesy?|Maksudnya berapa?|11.7-12.8
D|عِشْرِين رِيَال بَس.|'isyriin riyaal bass.|Dua puluh riyal saja.|16.3-17.7
J|مُو مَعْقُول! هَادَا مَرَّة غَالِي. أَنَا أَدِّيك عَشَرَة.|muu ma'guul! haada marra ghaali. ana addiik 'asyara.|Tidak masuk akal! Ini mahal sekali. Saya beri sepuluh.|20.9-24.4
D|لَأ، لَأ.|la', la'.|Tidak, tidak.|30.8-31.7
J|بِكَم آخِر كَلَام؟|bikam aakhir kalaam?|Berapa harga terakhirnya?|34.3-35.6
D|طَيِّب، عَشَان خَاطْرَك، تَمَنْطَعْش.|thayyib, 'asyaan khaathrak, tamanta'sy.|Baik, demi Anda, delapan belas.|39.6-41.4
J|اتْنَعْش... طَيِّب، خَمَسْطَعْش وخَلَاص.|itna'sy... thayyib, khamasta'sy wu khalaash.|Dua belas... Baik, lima belas dan selesai.|45.6-48.8
D|طَيِّب. مَبْرُوك.|thayyib. mabruuk.|Baik. Selamat.|54.3-55.3
J|اللهُ يِبَارِك فِيك.|allaah yibaarik fiik.|Semoga Allah memberkahi Anda.|58.3-59.3`),
      dialog('toko-1', 'Membeli abaya', 'Anda masuk ke toko pakaian.', { D: 'Penjual' }, `
D|هَلَا، تَفَضَّل. إِيش تِبْغَى؟|hala, tafadhdhal. eesy tibgha?|Halo, silakan. Cari apa?
J|بِكَم هَذِي العَبَايَة؟|bikam haadzi l-'abaaya?|Berapa harga abaya ini?
D|بِمِيَّة وخَمْسِين رِيَال.|bi-miyya wu khamsiin riyaal.|Seratus lima puluh riyal.
J|غَالْيَة مَرَّة! بِكَم آخِر كَلَام؟|ghaalya marra! bikam aakhir kalaam?|Mahal sekali! Berapa harga terakhirnya?
D|عَشَان خَاطْرَك، مِيَّة وعِشْرِين.|'asyaan khaathrak, miyya wu 'isyriin.|Demi Anda, seratus dua puluh.
J|طَيِّب، آخُذ وَحْدَة.|thayyib, aakhudz wahda.|Baik, saya ambil satu.
D|مَبْرُوك!|mabruuk!|Selamat!
J|اللهُ يِبَارِك فِيك.|allaah yibaarik fiik.|Semoga Allah memberkahi Anda.`)
    ]
  },
  {
    id: 'pasar', bulan: 1, nama: 'Pasar', bisa: 'membeli kurma dan buah, serta mengobrol dengan pembeli lain',
    catatan: 'Panggil penjual yang lebih tua dengan yaa \'amm (Paman).',
    dialog: [
      asli('pasar-asli', '39', 'Membeli jeruk dan menukar uang', 'Anda di kios buah.', { D: 'Penjual' }, `
J|أَبْغَى أَشْتَرِي كِيلُو بُرْتُكَان.|abgha asytari kiilu burtukaan.|Saya mau membeli sekilo jeruk.|1-3.2
D|الكِيلُو بِتَلَاتَة رِيَال.|al-kiilu bi-talaata riyaal.|Sekilonya tiga riyal.|8.7-10.2
J|مُو أَرْخَص مِن كِدَا؟|muu arkhash min kida?|Tidak ada yang lebih murah dari ini?|14-15.2
D|لَأ، طَبْعاً لَأ، يَا سِتّ.|la', thab'an la', yaa sitt.|Tidak, tentu tidak, Bu.|17-18.3
J|عِنْدَك فَكَّة خَمْسِين رِيَال؟|'indak fakkat khamsiin riyaal?|Ada uang kecil untuk lima puluh riyal?|22-23.8
D|لَأ، مَع الأَسَف. مُمْكِن تِصْرُفِي فُلُوسِك عِنْدَ الصَّرَّاف.|la', ma'a l-asaf. mumkin tishrufi fuluusik 'ind ash-sharraaf.|Tidak ada, maaf. Anda bisa menukarnya di penukaran uang.|28.3-31.9`),
      dialog('pasar-1', 'Kurma untuk oleh-oleh', 'Anda di pasar kurma Madinah.', { D: 'Penjual', E: 'Pembeli lain' }, `
J|السَّلَامُ عَلَيْكُم يَا عَمّ. الكِيلُو بِكَم؟|assalaamu 'alaikum yaa 'amm. al-kiilu bikam?|Assalamu'alaikum, Paman. Sekilo berapa?
D|وَعَلَيْكُمُ السَّلَام. العَجْوَة بِسِتِّين، والسُّكَّرِي بِثَلَاثِين.|wa 'alaikumus-salaam. al-'ajwa bi-sittiin, was-sukkari bi-tsalaatsiin.|Wa'alaikumussalam. Ajwa enam puluh, Sukkari tiga puluh.
J|مُمْكِن أَذُوق السُّكَّرِي؟|mumkin adzuug as-sukkari?|Boleh saya cicipi yang Sukkari?
D|تَفَضَّل ذُوق. حِلُو مَرَّة.|tafadhdhal dzuug. hilu marra.|Silakan cicipi. Manis sekali.
E|خُذ السُّكَّرِي، أَطْيَب.|khudz as-sukkari, athyab.|Ambil yang Sukkari, lebih enak.
J|شُكْراً. أَدِّينِي اتْنِين كِيلُو سُكَّرِي.|syukran. addiini itneen kiilu sukkari.|Terima kasih. Beri saya dua kilo Sukkari.
D|سِتِّين رِيَال. تِبْغَى كِيس؟|sittiin riyaal. tibgha kiis?|Enam puluh riyal. Mau kantong?
J|إِيوَه، لَو سَمَحْت.|iiwa, law samaht.|Ya, tolong.`)
    ]
  },
  {
    id: 'kenalan', bulan: 1, nama: 'Berkenalan dan asal negara', bisa: 'menyebut nama dan asal, lalu bertanya balik',
    catatan: 'Kepada perempuan, inta menjadi inti dan akhiran -ak menjadi -ik: ismik, haalik.',
    dialog: [
      asli('kenalan-asli', '11', 'Siapa dan kerja di mana', 'Seseorang mengajak Anda berkenalan.', { D: 'Kenalan baru' }, `
D|حَضْرَتَك مِين؟|hadhratak miin?|Anda siapa? (sopan)|0.9-1.9
J|إِسْمِي عَبْد الرَّحْمٰن.|ismi 'abd ar-rahmaan.|Nama saya Abdurrahman.|6-7.2
D|تِشْتَغِل فِين؟|tisytaghil feen?|Anda bekerja di mana?|11.4-12.5
J|فِي وِزَارَة الخَارِجِيَّة.|fi wizaarat al-khaarijiyya.|Di Kementerian Luar Negeri.|16.5-17.9
D|إِنْتَ سُعُودِي؟|inta su'uudi?|Anda orang Saudi?|22.6-23.7
J|إِيوَه، طَبْعاً. مِن جِدَّة.|iiwa, thab'an. min jidda.|Ya, tentu. Dari Jeddah.|27.5-31.2
D|أَهْلاً وسَهْلاً.|ahlan wu sahlan.|Selamat datang.|36.8-37.9
J|أَهْلاً بِيك.|ahlan biik.|Terima kasih. (jawaban sambutan)|42.3-43.3`),
      asli('kenalan-asli-2', '03', 'Memperkenalkan teman', 'Anda bertamu, lalu diperkenalkan dengan orang lain.', { D: 'Tuan rumah' }, `
J|السَّلَامُ عَلَيْكُم.|as-salaamu 'aleekum.|Assalamu'alaikum.|1-2.1
D|وعَلَيْكُمُ السَّلَام. أَهْلاً وسَهْلاً.|wu 'aleekum as-salaam. ahlan wu sahlan.|Wa'alaikumussalam. Selamat datang.|6.7-10.1
J|أَهْلاً بِيك.|ahlan biik.|Terima kasih. (jawaban sambutan)|14.4-15.4
D|اتْفَضَّل.|itfadhdhal.|Silakan.|18.7-19.4
J|شُكْراً.|syukran.|Terima kasih.|22.4-23.1
D|أَحُبّ أَعَرِّفَك عَلَى السَّيِّد أَحْمَد.|ahubb a'arrifak 'ala s-sayyid ahmad.|Saya ingin memperkenalkan Anda dengan Tuan Ahmad.|26.8-28.8
J|أَهْلاً وسَهْلاً.|ahlan wu sahlan.|Selamat bertemu.|32.9-34
D|هَادَا مِسْتَر سْمِيث. هُوَّ أَمْرِيكَانِي، مِن شِيكَاغُو.|haada mistar smith. huwwa amrikaani, min syikaagu.|Ini Tuan Smith. Dia orang Amerika, dari Chicago.|37.9-42.6
J|اتْشَرَّفْت بِمَعْرِفَتْكُم.|atsyarraft bi-ma'rifatkum.|Senang berkenalan dengan kalian.|46.4-47.8`),
      dialog('kenalan-1', 'Di pelataran masjid', 'Orang di samping Anda menyapa sesudah salat.', { D: 'Jemaah' }, `
D|مِن فِين إِنْتَ؟|min feen inta?|Anda dari mana?
J|أَنَا مِن إِنْدُونِيسْيَا، مِن جَاكَرْتَا.|ana min induniisya, min jaakarta.|Saya dari Indonesia, dari Jakarta.
D|مَا شَاءَ الله! أَوَّل مَرَّة تِجِي مَكَّة؟|maa syaa-allaah! awwal marra tiji makka?|Masya Allah! Pertama kali datang ke Makkah?
J|إِيوَه، أَوَّل مَرَّة. وإِنْتَ مِن فِين؟|iiwa, awwal marra. w-inta min feen?|Ya, pertama kali. Kalau Anda dari mana?
D|أَنَا مِن جِدَّة. إِيش إِسْمَك؟|ana min jidda. eesy ismak?|Saya dari Jeddah. Siapa nama Anda?
J|إِسْمِي أَحْمَد. تَشَرَّفْنَا.|ismi ahmad. tasyarrafna.|Nama saya Ahmad. Senang berkenalan.`)
    ]
  },
  {
    id: 'sapaan', bulan: 1, nama: 'Menyapa tua, sebaya, dan anak', bisa: 'menyapa orang tua, teman sebaya, dan anak kecil',
    catatan: 'Orang tua dipanggil yaa \'amm (Paman) atau yaa khaala (Bibi).',
    dialog: [
      asli('sapaan-asli', '01', 'Halo, apa kabar?', 'Anda bertemu teman di jalan.', { D: 'Teman' }, `
D|مَرْحَبَا. كِيف حَالَك؟|marhaba. keef haalak?|Halo. Apa kabar?|1.1-5.9
J|طَيِّب، الحَمْدُ لله. وإِنْتَ؟|thayyib, al-hamdu lillaah. w-inta?|Baik, alhamdulillah. Kamu?|9.5-11.9
D|أَنَا طَيِّب، الحَمْدُ لله.|ana thayyib, al-hamdu lillaah.|Saya baik, alhamdulillah.|14.7-16.1
J|يَا هَلَا.|ya hala.|Senang bertemu.|18.5-19.3
D|أَهْلاً بِيك.|ahlan biik.|Senang bertemu juga.|20.8-21.8`, '01A.mp3'),
      dialog('sapaan-1', 'Bapak tua di masjid', 'Anda duduk di dekat seorang bapak tua.', { D: 'Bapak tua' }, `
J|السَّلَامُ عَلَيْكُم يَا عَمّ. كِيف حَالَك؟|assalaamu 'alaikum yaa 'amm. keef haalak?|Assalamu'alaikum, Paman. Apa kabar?
D|وَعَلَيْكُمُ السَّلَام. بِخِير، الحَمْدُ لله. وإِنْتَ كِيفَك يَا وَلَدِي؟|wa 'alaikumus-salaam. bikheer, al-hamdu lillaah. w-inta keefak yaa waladi?|Wa'alaikumussalam. Baik, alhamdulillah. Kamu apa kabar, Nak?
J|الحَمْدُ لله. اللهُ يِعْطِيك العَافِيَة.|al-hamdu lillaah. allaah yi'thiik al-'aafya.|Alhamdulillah. Semoga Allah memberi Paman kesehatan.
D|اللهُ يِعَافِيك يَا وَلَدِي.|allaah yi'aafiik yaa waladi.|Semoga Allah menyehatkanmu juga, Nak.`),
      dialog('sapaan-2', 'Teman sebaya dan anaknya', 'Teman sebaya datang bersama anaknya.', { D: 'Teman', E: 'Anaknya' }, `
D|هَلَا والله! إِيش أَخْبَارَك؟|hala wallah! eesy akhbaarak?|Halo! Bagaimana kabarmu?
J|تَمَام، الحَمْدُ لله. وإِنْتَ كِيفَك؟|tamaam, al-hamdu lillaah. w-inta keefak?|Baik, alhamdulillah. Kamu bagaimana?
D|بِخِير. هَذَا وَلَدِي.|bikheer. haadza waladi.|Baik. Ini anak saya.
J|هَلَا يَا بَطَل! إِيش إِسْمَك؟|hala yaa bathal! eesy ismak?|Halo, jagoan! Siapa namamu?
E|إِسْمِي مُحَمَّد.|ismi muhammad.|Namaku Muhammad.
J|مَا شَاءَ الله. كَم عُمْرَك؟|maa syaa-allaah. kam 'umrak?|Masya Allah. Umurmu berapa?
E|عُمْرِي سِتَّة سِنِين.|'umri sitta siniin.|Umurku enam tahun.`)
    ]
  },
  {
    id: 'bandara', bulan: 2, nama: 'Bandara', bisa: 'menjawab petugas imigrasi dan menemukan tempat bagasi',
    catatan: 'Jawab pendek dan tenang. Siapkan paspor dan visa di tangan.',
    dialog: [
      asli('bandara-asli', '31', 'Tiket, paspor, dan koper', 'Anda di meja lapor-masuk.', { D: 'Petugas' }, `
D|التَّذْكَرَة وجَوَاز السَّفَر، مِن فَضْلَك.|at-tazkara wu jawaaz as-safar, min fadhlak.|Tiket dan paspor, tolong.|1.1-3.1
J|اتْفَضَّل.|itfadhdhal.|Silakan.|8.9-9.7
D|أَدِّينِي هُمَّا. عِنْدَك تَأْشِيرَة دُخُول؟|addiinihumma. 'indak ta-syiirat dukhuul?|Berikan keduanya. Anda punya visa masuk?|14-17.1
J|إِيوَه.|iiwa.|Ya.|23.3-24
D|كَم شَنْطَة؟|kam syantha?|Berapa koper?|26.2-27.1
J|التَّلَاتَة الشُّنَط الحُمُر هَادُول.|at-talaata sy-syunath al-humur haadool.|Tiga koper merah ini.|30.2-31.7
D|لَازِم تِدْفَع خَمْسَة وعِشْرِين رِيَال وَزْن زِيَادَة، زَايِد ضَرِيبَة المَطَار.|laazim tidfa' khamsa wu 'isyriin riyaal wazn ziyaada, zaayid dhariibat al-mathaar.|Anda harus membayar 25 riyal untuk kelebihan berat, ditambah pajak bandara.|36.4-40.9`),
      dialog('bandara-1', 'Di loket imigrasi', 'Anda baru mendarat di Jeddah.', { D: 'Petugas' }, `
D|الجَوَاز، لَو سَمَحْت.|al-jawaaz, law samaht.|Paspornya, tolong.
J|تَفَضَّل.|tafadhdhal.|Silakan.
D|إِيش سَبَب الزِّيَارَة؟|eesy sabab az-ziyaara?|Apa tujuan kunjungannya?
J|عُمْرَة، إِن شَاءَ الله.|'umra, in syaa-allaah.|Umrah, insya Allah.
D|كَم يَوم رَاح تِجْلِس؟|kam yoom raah tijlis?|Berapa hari akan tinggal?
J|أُسْبُوعِين، فِي مَكَّة والمَدِينَة.|usbuu'een, fi makka wal-madiina.|Dua minggu, di Makkah dan Madinah.
D|حُطّ يَدَّك اليَمِين هِنَا، وشُوف الكَامِيرَا.|huthth yaddak al-yamiin hina, wu syuuf al-kaamira.|Letakkan tangan kanan di sini, dan lihat kamera.
J|طَيِّب. فِين أَسْتَلِم الشُّنَط؟|thayyib. feen astalim asy-syunath?|Baik. Di mana saya mengambil koper?
D|عَلَى طُول، بَعْدِين يَسَار.|'ala thuul, ba'deen yasaar.|Lurus, lalu kiri.`)
    ]
  },
  {
    id: 'kereta', bulan: 2, nama: 'Stasiun kereta', bisa: 'menemukan gerbang, gerbong, dan jam berangkat',
    catatan: 'Setengah sebelas adalah \'asyara wu nushsh: sepuluh dan setengah.',
    dialog: [
      asli('kereta-asli', '12', 'Jam berapa sekarang?', 'Anda takut terlambat.', { D: 'Orang di dekat Anda' }, `
J|مِن فَضْلَك، السَّاعَة كَم؟|min fadhlak, as-saa'a kam?|Permisi, jam berapa sekarang?|1-2.5
D|السَّاعَة تَلَاتَة.|as-saa'a talaata.|Jam tiga.|6.2-7.3
J|أَنَا مَرَّة اتْأَخَّرْت.|ana marra at-akhkhart.|Saya sangat terlambat.|11-12.2
D|شُوَيَّة. لَكِن لِسَّع بَدْرِي. مَعَ السَّلَامَة.|syuwayya. laakin lissa' badri. ma'a s-salaama.|Sedikit. Tapi masih awal. Selamat jalan.|16.4-20.6
J|فِي أَمَانِ الله.|fi amaan illaah.|Dalam lindungan Allah.|24.7-25.6`),
      dialog('kereta-1', 'Kereta ke Madinah', 'Anda di stasiun kereta cepat Haramain.', { D: 'Petugas stasiun' }, `
J|لَو سَمَحْت، فِين قِطَار المَدِينَة؟|law samaht, feen githaar al-madiina?|Permisi, kereta ke Madinah di mana?
D|التَّذْكَرَة مَعَاك؟|at-tadzkara ma'aak?|Tiketnya ada?
J|إِيوَه، فِي الجَوَّال.|iiwa, fil-jawwaal.|Ya, di HP.
D|البَوَّابَة ثَلَاثَة، فِي الدُّور اللِّي تَحْت.|al-bawwaaba tsalaatsa, fid-door alli taht.|Gerbang tiga, di lantai bawah.
J|مَتَى يِمْشِي القِطَار؟|mata yimsyi l-githaar?|Kapan keretanya berangkat?
D|السَّاعَة عَشَرَة ونُصّ.|as-saa'a 'asyara wu nushsh.|Jam setengah sebelas.
J|ومَقْعَدِي رَقَم كَم؟|wu mag'adi ragam kam?|Dan kursi saya nomor berapa?
D|مَقْعَد سَبْعَة، عَرَبَة خَمْسَة.|mag'ad sab'a, 'araba khamsa.|Kursi tujuh, gerbong lima.`)
    ]
  },
  {
    id: 'hotel', bulan: 2, nama: 'Hotel', bisa: 'lapor masuk, menanyakan sarapan, dan melaporkan masalah kamar',
    catatan: 'Untuk barang rusak, cukup: maa yisytaghil (tidak menyala, tidak jalan).',
    dialog: [
      asli('hotel-asli', '22', 'Menunggu di lobi', 'Teman Anda datang terlambat ke lobi.', { D: 'Teman' }, `
D|لَك كَتِير مِسْتَنِّي هِنَا؟|lak katiir mistanni hina?|Sudah lama menunggu di sini?|1-2.6
J|لِيَّ مِسْتَنِّي هِنَا تُلْت سَاعَة.|liyya mistanni hina tult saa'a.|Saya sudah menunggu di sini dua puluh menit.|7.1-8.8
D|أَنَا مِتْأَسِّف.|ana mit-assif.|Saya minta maaf.|13.8-14.8
J|مَعَلِيش. مَا فِي شَيّ.|ma'aleesy. maa fii syay.|Tidak apa-apa.|18.1-19.5
D|تِحُبّ تِشْرَب فِنْجَان قَهْوَة؟|tihubb tisyrab finjaan gahwa?|Mau minum secangkir kopi?|24-25.6
J|شَيّ بَارِد، مِن فَضْلَك.|syay baarid, min fadhlak.|Yang dingin saja, tolong.|31-32.2`),
      dialog('hotel-1', 'Lapor masuk', 'Anda tiba di hotel membawa koper.', { D: 'Resepsionis' }, `
J|السَّلَامُ عَلَيْكُم. عِنْدِي حَجْز بِاسْم أَحْمَد.|assalaamu 'alaikum. 'indi hajz bism ahmad.|Assalamu'alaikum. Saya punya reservasi atas nama Ahmad.
D|أَهْلاً وسَهْلاً. الجَوَاز، لَو سَمَحْت.|ahlan wa sahlan. al-jawaaz, law samaht.|Selamat datang. Paspornya, tolong.
J|تَفَضَّل. الغُرْفَة فِي أَيّ دُور؟|tafadhdhal. al-ghurfa fi ayy door?|Silakan. Kamarnya di lantai berapa?
D|فِي الدُّور السَّابِع.|fid-door as-saabi'.|Di lantai tujuh.
J|الفُطُور السَّاعَة كَم؟|al-futhuur as-saa'a kam?|Sarapan jam berapa?
D|مِن سِتَّة لِعَشَرَة، فِي المَطْعَم تَحْت.|min sitta li-'asyara, fil-math'am taht.|Dari jam enam sampai sepuluh, di restoran bawah.`),
      dialog('hotel-2', 'AC tidak menyala', 'Anda menelepon resepsionis dari kamar.', { D: 'Resepsionis' }, `
J|لَو سَمَحْت، المُكَيِّف مَا يِشْتَغِل.|law samaht, al-mukayyif maa yisytaghil.|Permisi, AC-nya tidak menyala.
D|غُرْفَة رَقَم كَم؟|ghurfa ragam kam?|Kamar nomor berapa?
J|سَبْعَمِيَّة وعَشَرَة. مُمْكِن أَحَد يِجِي يِشُوفُه؟|sab'amiyya wu 'asyara. mumkin ahad yiji yisyuufu?|Tujuh ratus sepuluh. Bisa ada yang datang melihatnya?
D|حَاضِر، دَحِين نِرْسِل لَك الفَنِّي.|haadhir, dahiin nirsil lak al-fanni.|Siap, sekarang kami kirim teknisinya.`)
    ]
  },
  {
    id: 'restoran', bulan: 2, nama: 'Restoran', bisa: 'memesan makanan, membayar di kasir, dan bicara dengan pelayan',
    catatan: 'Kasir hampir selalu bertanya: mahalli walla safari? (makan di sini atau dibawa?). Rekaman penutur aslinya dari tahun 1975. Untuk memesan, sekarang lebih wajar abgha athlub daripada ahubb athlub.',
    dialog: [
      asli('restoran-asli', '38', 'Memesan makan siang', 'Pelayan datang ke meja Anda.', { D: 'Pelayan' }, `
D|إِيش طَلَبَاتَكُم؟|eesy thalabaatakum?|Mau pesan apa?|1-2.2
J|اللِّيسْتَة، مِن فَضْلَك. أَحُبّ أَطْلُب غَدَا.|al-lista, min fadhlak. ahubb athlub ghada.|Daftar menunya, tolong. Saya mau memesan makan siang.|7.4-9.6
D|اليَوم عِنْدَنَا سَمَك طَازَة.|al-yoom 'indana samak thaaza.|Hari ini kami punya ikan segar.|14.5-16.2
J|طَيِّب. وجِيب طَحِينَة وسَلَطَة وبِبْسِي كُولَا.|thayyib. wu jiib thahiina wu salatha wu bibsi-koola.|Baik. Bawakan juga tahini, salad, dan Pepsi-Cola.|19.7-22.6
D|حَاضِر. تِبْغَى شَيّ حِلُو؟|haadhir. tibgha syay hilu?|Siap. Mau yang manis?|28.8-30.5
J|بَقْلَاوَة، وبَعْدِين جِيب الحِسَاب.|baglaawa, wu ba'deen jiib al-hisaab.|Baklava, lalu bawakan tagihannya.|33.2-36.2
J|خَلِّي البَاقِي لَك.|khalli l-baagi lak.|Kembaliannya untuk Anda.|40.8-41.8`),
      dialog('restoran-1', 'Di kasir', 'Anda antre di kasir restoran.', { D: 'Kasir', E: 'Pelayan' }, `
D|هَلَا. مَحَلِّي وَلَّا سَفَرِي؟|hala. mahalli walla safari?|Halo. Makan di sini atau dibawa?
J|مَحَلِّي. أَبْغَى نُصّ دَجَاجَة مَع رُزّ.|mahalli. abgha nushsh dajaaja ma'a ruzz.|Makan di sini. Saya mau setengah ayam dengan nasi.
D|وتِشْرَب إِيش؟|wu tisyrab eesy?|Minumnya apa?
J|مُويَة، لَو سَمَحْت.|mooya, law samaht.|Air putih, tolong.
D|خَمْسَة وعِشْرِين رِيَال. كَاش وَلَّا شَبَكَة؟|khamsa wu 'isyriin riyaal. kaasy walla syabaka?|Dua puluh lima riyal. Tunai atau kartu?
J|شَبَكَة.|syabaka.|Kartu.
E|تَفَضَّل. تِبْغَى شَيّ ثَانِي؟|tafadhdhal. tibgha syay tsaani?|Silakan. Mau yang lain?
J|لَا، شُكْراً. اللهُ يِعْطِيك العَافِيَة.|laa, syukran. allaah yi'thiik al-'aafya.|Tidak, terima kasih. Semoga Allah memberi Anda kesehatan.`)
    ]
  },
  {
    id: 'arah', bulan: 3, nama: 'Meminta arah', bisa: 'bertanya jalan dan memahami petunjuk kanan, kiri, lurus',
    catatan: 'Empat kata kunci: yamiin (kanan), syimaal atau yasaar (kiri), \'ala thuul (lurus), giddaam (di depan).',
    dialog: [
      asli('arah-asli', '15', 'Jalan ke kantor pos', 'Anda bertanya kepada orang di jalan.', { D: 'Orang di jalan' }, `
J|إِسْمَحْ لِي، كِيف أَرُوح البَرِيد؟|ismah-li, keef aruuh al-bariid?|Permisi, bagaimana jalan ke kantor pos?|1-3.2
D|لُفّ يَمِين فِي آخِر الشَّارِع.|luff yamiin fi aakhir asy-syaari'.|Belok kanan di ujung jalan.|9-10.8
J|وبَعْدِين؟|wu ba'deen?|Lalu?|15.7-16.6
D|رُوح لِلْإِشَارَة، ولُفّ شِمَال. البَرِيد مُقَابِل البَنْك.|ruuh lil-isyaara, wu luff syimaal. al-bariid mugaabil al-bank.|Jalan sampai lampu lalu lintas, lalu belok kiri. Kantor posnya di seberang bank.|20.4-24.7
J|مَشْكُور.|masykuur.|Terima kasih.|33.4-34.2
D|لَا شُكْر عَلَى وَاجِب.|laa syukr 'ala waajib.|Sama-sama.|37-38.2`),
      dialog('arah-1', 'Mencari apotek', 'Anda perlu apotek terdekat.', { D: 'Orang di jalan' }, `
J|لَو سَمَحْت، فِين أَقْرَب صَيْدَلِيَّة؟|law samaht, feen agrab shaydaliyya?|Permisi, di mana apotek terdekat?
D|امْشِي عَلَى طُول، وبَعْد الإِشَارَة لُفّ يَمِين.|imsyi 'ala thuul, wu ba'd al-isyaara luff yamiin.|Jalan lurus, dan setelah lampu lalu lintas belok kanan.
J|بَعِيدَة؟|ba'iida?|Jauh?
D|لَا، قَرِيبَة. خَمْس دَقَايِق مَشِي.|laa, gariiba. khams dagaayig masyi.|Tidak, dekat. Lima menit jalan kaki.
J|قُدَّام المَسْجِد؟|guddaam al-masjid?|Di depan masjid?
D|لَا، جَنْب البَنْك.|laa, jamb al-bank.|Bukan, di samping bank.`)
    ]
  },
  {
    id: 'polisi', bulan: 3, nama: 'Polisi dan askar', bisa: 'memahami perintah askar dan menjawab dengan sopan',
    catatan: 'Jawaban paling aman: haadhir (baik, siap).',
    dialog: [
      dialog('polisi-1', 'Di pelataran Haram', 'Anda duduk di jalur orang lewat.', { D: 'Askar' }, `
D|طَرِيق يَا حَاجّ! مَمْنُوع الجُلُوس هِنَا.|thariig yaa haajj! mamnuu' al-juluus hina.|Beri jalan, Pak Haji! Dilarang duduk di sini.
J|حَاضِر. آسِف.|haadhir. aasif.|Baik. Maaf.
D|امْشِي، امْشِي، لَا تِوَقِّف.|imsyi, imsyi, laa tiwaggif.|Jalan, jalan, jangan berhenti.
J|لَو سَمَحْت، فِين بَاب السَّلَام؟|law samaht, feen baab as-salaam?|Permisi, di mana Pintu Babussalam?
D|هَذَا المَسَار لِلْخُرُوج بَس. ارْجَع مِن هِنَاك.|haadza l-masaar lil-khuruuj bass. irja' min hinaak.|Jalur ini khusus keluar. Kembali lewat sana.
J|شُكْراً، جَزَاكَ اللهُ خِير.|syukran, jazaak allaah kheer.|Terima kasih, semoga Allah membalas kebaikan Anda.`)
    ]
  },
  {
    id: 'raudhah', bulan: 3, nama: 'Masuk Raudhah', bisa: 'menunjukkan izin Nusuk dan memahami jam masuk',
    catatan: 'Izin Raudhah gratis dan dipesan lewat aplikasi Nusuk. Aturannya bisa berubah, jadi cek lagi sebelum berangkat. Petugas dari Riyadh sering berkata ween, bukan feen. Artinya sama: di mana.',
    dialog: [
      dialog('raudhah-1', 'Memeriksa izin', 'Anda di antrean Raudhah.', { D: 'Petugas' }, `
D|فِين التَّصْرِيح؟|feen at-tashriih?|Mana izinnya?
J|هَذَا هُوَّ، فِي تَطْبِيق نُسُك.|haadza huwwa, fi tathbiig nusuk.|Ini, di aplikasi Nusuk.
D|مَوْعِدَك السَّاعَة كَم؟|maw'idak as-saa'a kam?|Jadwal Anda jam berapa?
J|السَّاعَة عَشَرَة.|as-saa'a 'asyara.|Jam sepuluh.
D|لِسَّه بَدْرِي. اسْتَنَّى هِنَا.|lissa badri. istanna hina.|Masih terlalu awal. Tunggu di sini.
J|طَيِّب. مِن فِين أَدْخُل؟|thayyib. min feen adkhul?|Baik. Saya masuk dari mana?
D|مِن هِنَا، لَمَّا نِنَادِي عَلَيْكُم.|min hina, lamma ninaadi 'aleekum.|Dari sini, saat kami memanggil kalian.`)
    ]
  },
  {
    id: 'tersesat', bulan: 3, nama: 'Tersesat', bisa: 'meminta bantuan dan menyebut hotel Anda',
    catatan: 'Simpan kartu hotel di saku. Kartu itu menjawab setengah percakapan ini.',
    dialog: [
      dialog('tersesat-1', 'Mencari jalan pulang', 'Anda terpisah dari rombongan.', { D: 'Petugas' }, `
J|لَو سَمَحْت، أَنَا ضَايِع. مُمْكِن تِسَاعِدْنِي؟|law samaht, ana dhaayi'. mumkin tisaa'idni?|Permisi, saya tersesat. Bisa bantu saya?
D|إِيش اسْم فُنْدُقَك؟|eesy ism fundugak?|Apa nama hotel Anda?
J|هَذَا كَرْت الفُنْدُق.|haadza kart al-fundug.|Ini kartu hotelnya.
D|هَذَا فِي العَزِيزِيَّة، بَعِيد مِن هِنَا. خُذ البَاص.|haadza fil-'aziiziyya, ba'iid min hina. khudz al-baash.|Ini di Aziziyah, jauh dari sini. Naik bus saja.
J|فِين مَوْقِف البَاص؟|feen mawgif al-baash?|Di mana halte busnya?
D|تَحْت الجِسْر، عَلَى اليَسَار.|taht al-jisr, 'ala l-yasaar.|Di bawah jembatan, sebelah kiri.`)
    ]
  },
  {
    id: 'apotek', bulan: 3, nama: 'Apotek dan sakit', bisa: 'menyebut keluhan dan memahami aturan minum obat',
    catatan: 'Untuk obat sungguhan, ikuti tulisan di kemasan dan petunjuk apoteker atau dokter.',
    dialog: [
      asli('apotek-asli', '44', 'Teman tidak enak badan', 'Teman bertanya karena Anda tampak pucat.', { D: 'Teman' }, `
D|إِيش بَك؟|eesy bak?|Kamu kenapa?|0.7-1.4
J|أَنَا تَعْبَان شُوَيَّة. رَاسِي تُوجَعْنِي.|ana ta'baan syuwayya. raasi tuuja'ni.|Saya agak tidak enak badan. Kepala saya sakit.|5.6-8.3
D|سَلَامَتَك.|salaamatak.|Semoga lekas sembuh.|14.6-15.5
J|اللهُ يِسَلِّمَك. كُنْت أَبْغَى أَرُوح الجَامْعَة، لَكِن مَا حَأَقْدَر.|allaah yisallimak. kunt abgha aruuh al-jaam'a, laakin maa hagdar.|Terima kasih. Tadinya saya mau ke kampus, tapi tidak akan sanggup.|19-22.9
D|مَعَلِيش. لَازِم تِسْتَرِيح.|ma'aleesy. laazim tistariih.|Tidak apa-apa. Kamu harus istirahat.|29.4-31.2
J|مُمْكِن تِعْمِل لِي خِدْمَة؟|mumkin ti'mil-li khidma?|Boleh minta tolong?|36.4-37.9
D|إِبْشِر. قُول.|ibsyir. guul.|Siap. Katakan saja.|41.9-43.2
J|إِشْتِرِي لِي هَادَا الدَّوَا مِن الصَّيْدَلِيَّة.|isytirii-li haada d-dawa min ash-shaydaliyya.|Belikan saya obat ini di apotek.|47.6-49.5`),
      dialog('apotek-1', 'Bicara dengan apoteker', 'Anda batuk dan sakit kepala.', { D: 'Apoteker' }, `
D|سَلَامَات! إِيش عِنْدَك؟|salaamaat! eesy 'indak?|Semoga lekas sembuh! Keluhannya apa?
J|رَاسِي يِوَجِّعْنِي، وعِنْدِي كُحَّة.|raasi yiwajji'ni, wu 'indi kuhha.|Kepala saya sakit, dan saya batuk.
D|مِن مَتَى؟|min mata?|Sejak kapan?
J|مِن أَمْس.|min ams.|Sejak kemarin.
D|عِنْدَك حَسَاسِيَّة مِن أَيّ دَوَا؟|'indak hasaasiyya min ayy dawa?|Ada alergi obat?
J|لَا، مَا عِنْدِي.|laa, maa 'indi.|Tidak, tidak ada.`)
    ]
  },
  {
    id: 'hilang', bulan: 3, nama: 'Barang hilang', bisa: 'melaporkan barang hilang, warnanya, dan isinya',
    catatan: 'Warna yang sering dipakai: sooda (hitam), beedha (putih), hamra (merah), zarga (biru).',
    dialog: [
      dialog('hilang-1', 'Tas tertinggal', 'Anda di kantor barang hilang.', { D: 'Petugas' }, `
J|لَو سَمَحْت، ضَاعَت شَنْطَتِي.|law samaht, dhaa'at syanthati.|Permisi, tas saya hilang.
D|فِين ضَاعَت؟|feen dhaa'at?|Hilang di mana?
J|عِنْدَ بَاب المَلِك عَبْد العَزِيز.|'ind baab al-malik 'abd al-'aziiz.|Di dekat Pintu Raja Abdul Aziz.
D|إِيش لُونَهَا؟|eesy loonaha?|Warnanya apa?
J|سُودَا وصَغِيرَة. فِيهَا جَوَّال وجَوَاز.|sooda wu shaghiira. fiiha jawwaal wu jawaaz.|Hitam dan kecil. Isinya HP dan paspor.
D|اكْتُب رَقَمَك هِنَا. إِذَا لَقِينَاهَا نِتَّصِل عَلَيْك.|uktub ragamak hina. idza lageenaaha nittashil 'aleek.|Tulis nomor Anda di sini. Kalau ketemu, kami telepon.
J|اللهُ يِجْزَاك خِير.|allaah yijzaak kheer.|Semoga Allah membalas kebaikan Anda.`)
    ]
  }
];

// Pengumuman bandara, kereta, dan jalan (bahasa Arab resmi). Draf, memakai suara mesin.
export const PENGUMUMAN = [
  ['نَرْجُو مِنَ المُسَافِرِينَ إِلَى جَاكَرْتَا التَّوَجُّهَ إِلَى البَوَّابَةِ رَقْمِ سَبْعَة.', 'Penumpang tujuan Jakarta dimohon menuju gerbang nomor tujuh.', 'Gerbang nomor berapa?', ['Tujuh', 'Lima', 'Sembilan']],
  ['القِطَارُ المُتَّجِهُ إِلَى المَدِينَةِ يُغَادِرُ بَعْدَ عَشْرِ دَقَائِق.', 'Kereta tujuan Madinah berangkat sepuluh menit lagi.', 'Kapan keretanya berangkat?', ['Sepuluh menit lagi', 'Dua puluh menit lagi', 'Sudah berangkat']],
  ['المَحَطَّةُ القَادِمَةُ: المَدِينَة.', 'Stasiun berikutnya: Madinah.', 'Apa isi pengumumannya?', ['Stasiun berikutnya Madinah', 'Kereta terlambat', 'Pintu akan ditutup']],
  ['يُرْجَى إِبْرَازُ التَّذَاكِرِ وَالجَوَازَات.', 'Harap tunjukkan tiket dan paspor.', 'Apa yang harus ditunjukkan?', ['Tiket dan paspor', 'Tiket dan tas', 'Paspor saja']],
  ['تَأَخَّرَتِ الرِّحْلَةُ سَاعَةً وَاحِدَة.', 'Penerbangan terlambat satu jam.', 'Apa yang terjadi?', ['Terlambat satu jam', 'Dibatalkan', 'Berangkat lebih awal']],
  ['مَمْنُوعُ الدُّخُولِ مِن هَذَا البَاب.', 'Dilarang masuk dari pintu ini.', 'Bolehkah masuk dari pintu ini?', ['Tidak boleh', 'Boleh', 'Boleh sesudah jam sepuluh']]
].map(([ar, arti, tanya, opsi]) => ({ ar, arti, tanya, opsi }));

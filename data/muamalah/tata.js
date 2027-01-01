// Tata cara langkah demi langkah. Tiap langkah: judul, gambar, penjelasan, hukumnya (bab, masalah, baris tabel, nama lain).
// Hukum tiap langkah diambil dari tabel masalahnya, jadi isinya selalu sama dengan halaman masalahnya.
const MINHAJ = ['Yang didahulukan dari harta orang yang wafat: Minhaj ath-Thalibin, an-Nawawi, hlm. 180', 'https://shamela.ws/book/12096/207'];
export const TATA = {
  nikah: { nama: 'Akad nikah', arab: 'صِفَةُ عَقْدِ النِّكَاحِ', ringkas: 'Delapan langkah, dari memilih calon sampai mencatat.', dari: [['Nabi menikahkan seorang laki-laki dengan mahar hafalan Al-Qur\'an', '#hadis-lihat-6045'], ['Tidak ada nikah kecuali dengan wali', '#hadis-lihat-58066'], ['Umumkanlah pernikahan', '#hadis-lihat-58065'], ['Pencatatan nikah di Indonesia: Kompilasi Hukum Islam pasal 5 dan 14', 'https://id.wikisource.org/wiki/Kompilasi_Hukum_Islam_di_Indonesia/Buku_Kesatu']], langkah: [
    ['Memilih calon', 'calon', 'Lihat agama dan akhlaknya lebih dulu.', [['keluarga', 'kufu', 0], ['keluarga', 'kufu', 1]]],
    ['Meminta izin calon istri', 'izin', 'Tanyakan kerelaannya. Gadis cukup dengan diam, janda menyatakannya dengan ucapan.', [['keluarga', 'izin', 0, 'Menikahkan gadis balig tanpa izinnya'], ['keluarga', 'izin', 2, 'Izin janda dewasa']]],
    ['Menghadirkan wali', 'wali', 'Wali adalah kerabat laki-laki dari pihak ayah. Bila tidak ada, hakim yang menikahkan.', [['keluarga', 'wali', 0], ['keluarga', 'wali', 1, 'Wali yang paling dahulu']]],
    ['Menyepakati mahar', 'mahar', 'Mahar adalah hak istri, bukan hak walinya. Sebutkan dengan jelas supaya tidak menjadi perselisihan.', [['keluarga', 'mahar', 0, 'Mahar paling sedikit'], ['keluarga', 'mahar', 1]]],
    ['Menghadirkan dua saksi', 'saksi', 'Saksinya dua laki-laki muslim yang dikenal baik.', [['keluarga', 'saksi', 0], ['keluarga', 'saksi', 1]]],
    ['Ijab dan kabul', 'ijab', 'Wali berkata, "Aku nikahkan engkau dengan putriku." Calon suami menjawab, "Aku terima nikahnya." Jawabannya langsung, tanpa jeda yang lama.', [['keluarga', 'akad', 0], ['keluarga', 'akad', 1]]],
    ['Mengumumkan pernikahan', 'umumkan', 'Kabarkan kepada keluarga dan tetangga. Nikah tidak untuk dirahasiakan.', [['keluarga', 'saksi', 2]]],
    ['Mencatat pernikahan', 'catat', 'Di Indonesia akad dicatat oleh Pegawai Pencatat Nikah dari KUA, supaya hak istri dan anak terlindungi.', []]] },
  sembelih: { nama: 'Menyembelih hewan', arab: 'صِفَةُ الذَّكَاةِ', ringkas: 'Tujuh langkah, tanpa menyakiti hewannya.', dari: [['Nabi menyembelih dua domba dengan tangannya, membaca basmalah dan takbir', '#hadis-lihat-2971'], ['Tajamkan pisau dan buat hewannya tenang', '#hadis-lihat-66521'], ['Yang mengalirkan darah dan disebut nama Allah padanya, makanlah', '#hadis-lihat-2984'], ['Yang dimakruhkan saat menyembelih: Zad al-Mustaqni\', al-Hajjawi, hlm. 228', 'https://shamela.ws/book/11230/298']], langkah: [
    ['Memastikan hewannya', 'hewan', 'Hewannya halal dan masih hidup.', [['makanan', 'alat', 3]]],
    ['Memastikan penyembelihnya', 'penyembelih', 'Muslim yang berakal, laki-laki atau perempuan.', [['makanan', 'penyembelih', 0], ['makanan', 'penyembelih', 1], ['makanan', 'penyembelih', 3]]],
    ['Menajamkan pisau', 'tajam', 'Pisau tumpul menyiksa hewan. Jangan mengasah pisau di depan hewan yang akan disembelih.', [['makanan', 'alat', 0], ['makanan', 'alat', 1]]],
    ['Merebahkan menghadap kiblat', 'rebah', 'Rebahkan dengan lembut. Menghadapkannya ke selain kiblat makruh.', []],
    ['Menyebut nama Allah', 'bismillah', 'Ucapkan "bismillah, wallahu akbar" tepat sebelum memotong.', [['makanan', 'basmalah', 0, 'Sengaja tidak membaca bismillah'], ['makanan', 'basmalah', 1, 'Lupa membaca bismillah']]],
    ['Memotong lehernya', 'potong', 'Potong dengan cepat di leher. Unta ditusuk di pangkal lehernya.', [['makanan', 'potong', 0], ['makanan', 'potong', 1]]],
    ['Menunggu sampai benar-benar mati', 'tunggu', 'Jangan mematahkan leher atau menguliti sebelum tubuhnya dingin.', []]] },
  waris: { nama: 'Membagi waris', arab: 'قِسْمَةُ التَّرِكَةِ', ringkas: 'Enam langkah, dan urutannya tidak boleh dibalik.', dari: [['Hitung bagiannya di kalkulator waris', '#muamalah-waris'], ['Bagian anak dan orang tua, An-Nisa\' ayat 11', '#ayat-4-11'], ['Bagian suami, istri, dan saudara seibu, An-Nisa\' ayat 12', '#ayat-4-12'], ['Bagian saudara kandung dan seayah, An-Nisa\' ayat 176', '#ayat-4-176'], ['Berikan bagian kepada pemiliknya, sisanya untuk laki-laki terdekat', '#hadis-lihat-5887'], MINHAJ], langkah: [
    ['Mengurus jenazah', 'jenazah', 'Biaya memandikan, mengafani, dan menguburkan diambil dari hartanya.', []],
    ['Melunasi utangnya', 'lunasU', 'Semua utangnya dilunasi lebih dulu, sebelum siapa pun mendapat bagian.', [['keluarga', 'waris', 3]]],
    ['Menjalankan wasiat', 'wasiatL', 'Paling banyak sepertiga dari sisa harta, dan untuk orang yang bukan ahli waris.', [['keluarga', 'wasiat', 0], ['keluarga', 'wasiat', 1]]],
    ['Mendata ahli waris', 'daftar', 'Catat siapa saja yang masih hidup ketika ia wafat, lalu periksa siapa yang terhalang.', [['keluarga', 'waris', 2], ['keluarga', 'waris', 1]]],
    ['Memberi bagian yang sudah ditentukan', 'bagian', 'Bagian dalam Al-Qur\'an: ½, ¼, ⅛, ⅔, ⅓, dan ⅙.', [['keluarga', 'kakek', 0], ['keluarga', 'musytarakah', 0, 'Saudara kandung bila harta habis']]],
    ['Memberikan sisanya', 'sisa', 'Sisanya untuk kerabat laki-laki terdekat. Anak laki-laki mendapat dua kali bagian anak perempuan.', [['keluarga', 'radd', 0], ['keluarga', 'radd', 1]]]] },
  utang: { nama: 'Berutang yang benar', arab: 'آدَابُ الدَّيْنِ', ringkas: 'Enam langkah menurut ayat terpanjang dalam Al-Qur\'an.', dari: [['Mencatat utang dan menghadirkan saksi, Al-Baqarah ayat 282', '#ayat-2-282'], ['Memberi waktu kepada yang kesulitan, Al-Baqarah ayat 280', '#ayat-2-280'], ['Berutang dengan niat membayar: Bukhari 2387', 'https://sunnah.com/bukhari:2387'], ['Yang terbaik adalah yang paling baik melunasi utangnya', '#hadis-lihat-3628'], ['Memberi kelonggaran kepada orang yang kesulitan', '#hadis-lihat-4186']], langkah: [
    ['Meluruskan niat', 'tolong', 'Yang memberi berniat menolong, yang berutang berniat membayar.', [['transaksi', 'utang', 1]]],
    ['Menulis utangnya', 'tulis', 'Tulis jumlahnya, nama kedua pihak, dan tanggal membayarnya.', [['transaksi', 'utang', 0]]],
    ['Menghadirkan saksi', 'saksiU', 'Saksi membuat kedua pihak tenang bila salah satunya lupa.', [['pengadilan', 'jumlah-saksi', 3, 'Saksi utang']]],
    ['Memberi jaminan bila perlu', 'jaminanU', 'Jaminannya boleh barang gadai atau orang yang menanggung.', [['transaksi', 'gadai', 1, 'Menempati rumah yang digadaikan'], ['transaksi', 'jaminan', 0], ['transaksi', 'jaminan', 1]]],
    ['Memberi kelonggaran', 'lapang', 'Bila yang berutang kesulitan, beri ia waktu. Menyedekahkannya lebih baik lagi.', [['transaksi', 'cicilan', 2]]],
    ['Melunasi dengan baik', 'lunas', 'Bayar tepat waktu dan ucapkan terima kasih. Orang mampu yang menunda berarti berbuat zalim.', [['transaksi', 'utang', 2]]]] },
  sidang: { nama: 'Jalannya sidang', arab: 'مَجْلِسُ الْقَضَاءِ', ringkas: 'Tujuh langkah perkara harta di depan hakim.', dari: [['Jangan memutus sebelum mendengar pihak yang lain: Abu Dawud 3582, hasan menurut al-Albani', 'https://sunnah.com/abudawud:3582'], ['Bukti atas penggugat, sumpah atas yang mengingkari', '#hadis-lihat-4722'], ['Nabi mendamaikan dua orang yang berselisih tentang utang: Bukhari 457', 'https://sunnah.com/bukhari:457'], ['Hakim tidak memutus saat marah', '#hadis-lihat-2988']], langkah: [
    ['Mengajukan gugatan', 'gugat', 'Penggugat menyebutkan dengan jelas apa yang dituntut dan kepada siapa.', []],
    ['Mendengar kedua pihak', 'dengar', 'Hakim mendengar keduanya dengan perlakuan yang sama.', [['pengadilan', 'damai', 1], ['pengadilan', 'hakim', 2]]],
    ['Menawarkan damai', 'damaiL', 'Damai lebih baik daripada menang dan kalah. Kedua pihak boleh menunjuk penengah.', [['pengadilan', 'damai', 0], ['pengadilan', 'damai', 2]]],
    ['Mengajukan bukti', 'bukti', 'Bukti adalah tanggungan penggugat: saksi, surat, atau petunjuk lain.', [['pengadilan', 'jumlah-saksi', 3, 'Saksi perkara harta'], ['pengadilan', 'satu-saksi', 0], ['pengadilan', 'petunjuk', 0]]],
    ['Memeriksa saksi', 'periksa', 'Hakim memastikan saksinya jujur dan tidak punya kepentingan.', [['pengadilan', 'adil', 0], ['pengadilan', 'adil', 2]]],
    ['Bersumpah', 'sumpahL', 'Bila penggugat tidak punya bukti, tergugat diminta bersumpah.', [['pengadilan', 'sumpah', 0], ['pengadilan', 'sumpah', 2]]],
    ['Membacakan putusan', 'putus', 'Hakim memutus berdasarkan bukti yang sampai kepadanya.', [['pengadilan', 'tahu', 0], ['pengadilan', 'hakim', 3]]]] }
};

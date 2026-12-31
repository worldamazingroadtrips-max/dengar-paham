// Hari-hari di Kalender Hijriah. Hanya yang punya dalil. Hari yang tidak ada dasarnya sengaja tidak dipasang, dan alasannya ada di DILEWATI.
export const BULAN_H = ['Muharram', 'Safar', 'Rabiulawal', 'Rabiulakhir', 'Jumadilawal', 'Jumadilakhir', 'Rajab', 'Syakban', 'Ramadan', 'Syawal', 'Zulkaidah', 'Zulhijah'];
export const BULAN_AR = ['مُحَرَّم', 'صَفَر', 'رَبِيع الأَوَّل', 'رَبِيع الآخِر', 'جُمَادَى الأُولَى', 'جُمَادَى الآخِرَة', 'رَجَب', 'شَعْبَان', 'رَمَضَان', 'شَوَّال', 'ذُو القَعْدَة', 'ذُو الحِجَّة'];
export const HARI = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
// awal bulan menurut Kalender Hijriah Indonesia 2027 (Kementerian Agama)
export const KEMENAG = { '1448-8': '2027-01-09', '1448-9': '2027-02-08', '1448-10': '2027-03-10', '1448-11': '2027-04-08', '1448-12': '2027-05-08', '1449-1': '2027-06-06', '1449-2': '2027-07-06', '1449-3': '2027-08-04', '1449-4': '2027-09-02', '1449-5': '2027-10-02', '1449-6': '2027-10-31', '1449-7': '2027-11-30', '1449-8': '2027-12-29' };
const Q = 'https://islamqa.info/';
export const RUJUKAN = {
  negeri: ['Mengikuti negeri tempat tinggal: Syaikh Ibnu Utsaimin, Majmu\' al-Fatawa jilid 19', Q + 'en/answers/40720'],
  tasyrik: ['Tidak berpuasa tanggal 13 Zulhijah: Syaikh Bin Baz', 'https://binbaz.org.sa/fatwas/12547/حكم-صيام-الثالث-عشر-من-ذي-الحجة-بنية-انه-من-الايام-البيض'],
  asyura: ['Asyura dengan tanggal 9 atau 11: Syaikh Bin Baz', 'https://binbaz.org.sa/fatwas/12711/عاشوراء-هل-الافضل-صيام-يوم-قبله-ام-بعده'],
  syakban: ['Puasa di paruh kedua Syakban', Q + 'en/answers/13726'],
  sabtu: ['Arafah atau Asyura yang jatuh di hari Sabtu: Syaikh Ibnu Utsaimin, Majmu\' Fatawa 20/57', Q + 'en/answers/81621']
};
/* jenis: larang (tidak boleh puasa), hindari, wajib, khusus (sunnah yang ada tanggalnya), umum (sunnah rutin), malam, amal */
export const JENIS = {
  larang: ['Tidak boleh berpuasa', 'a3'], hindari: ['Jangan berpuasa', 'a3'], wajib: ['Puasa wajib', 'quran'], khusus: ['Puasa sunnah khusus', 'doa'], putih: ['Puasa tengah bulan', 'percakapan'], pekan: ['Puasa Senin dan Kamis', 'quran'], malam: ['Malam ganjil', 'kajian'], amal: ['Perbanyak amal saleh', 'doa']
};
export const TANDA = {
  fitri: { k: 'larang', j: 'Idul Fitri', t: 'Hari raya. Tidak boleh berpuasa pada hari ini.', d: 'Bukhari 1990 dan 1991, Muslim 1137' },
  adha: { k: 'larang', j: 'Idul Adha', t: 'Hari raya dan hari menyembelih kurban. Tidak boleh berpuasa pada hari ini.', d: 'Bukhari 1990 dan 1991, Muslim 1137' },
  tasyrik: { k: 'larang', j: 'Hari Tasyrik', t: 'Hari makan, minum, dan mengingat Allah. Tidak boleh berpuasa, kecuali jemaah haji yang tidak mendapat hewan hadyu.', d: 'Muslim 1141, Bukhari 1997 dan 1998' },
  tasyrik13: { k: 'larang', j: 'Hari Tasyrik', t: 'Meskipun tanggal 13, hari ini tidak boleh dipuasai, kecuali jemaah haji yang tidak mendapat hewan hadyu. Puasa tengah bulannya tanggal 14 dan 15, lalu tambah satu hari lain.', d: 'Muslim 1141, Bukhari 1997 dan 1998', r: 'tasyrik' },
  syak: { k: 'hindari', j: 'Hari yang diragukan', t: 'Jangan berpuasa untuk berjaga-jaga menyambut Ramadan. Dikecualikan orang yang memang terbiasa berpuasa pada hari itu, misalnya puasa Senin atau Kamis.', d: 'Abu Dawud 2334, Tirmidzi 686, Bukhari 1914, Muslim 1082' },
  ramadan: { k: 'wajib', j: 'Puasa Ramadan', t: 'Puasa wajib bagi yang mampu. Yang sakit atau bepergian boleh menggantinya di hari lain.', d: 'QS Al-Baqarah 183 sampai 185, Bukhari 38' },
  ganjil: { k: 'malam', j: 'Malam ganjil di sepuluh malam terakhir', t: '', d: 'Bukhari 2017, Muslim 1175' },
  sepuluh: { k: 'malam', j: 'Sepuluh malam terakhir', t: '', d: 'Muslim 1175, iktikaf: Bukhari 2026' },
  arafah: { k: 'khusus', j: 'Puasa Arafah', t: 'Untuk yang tidak sedang wukuf di Arafah. Diharapkan menghapus dosa setahun sebelum dan setahun sesudahnya. Perbanyak doa pada hari ini.', d: 'Muslim 1162, doa hari Arafah: Tirmidzi 3585', r: 'negeri' },
  zulhijah: { k: 'khusus', j: 'Sepuluh hari pertama Zulhijah', t: 'Amal saleh pada hari-hari ini sangat dicintai Allah: takbir, tahlil, tahmid, sedekah, dan puasa sampai tanggal 9.', d: 'Bukhari 969, Abu Dawud 2437 dan 2438' },
  tasua: { k: 'khusus', j: 'Puasa Tasu\'a', t: 'Tanggal 9 Muharram, dipasangkan dengan tanggal 10. Inilah yang diinginkan Rasulullah ﷺ.', d: 'Muslim 1134', r: 'asyura' },
  asyura: { k: 'khusus', j: 'Puasa Asyura', t: 'Diharapkan menghapus dosa setahun sebelumnya. Yang utama tanggal 9 dan 10. Tanggal 10 dan 11 juga cukup.', d: 'Muslim 1162, Bukhari 2004', r: 'asyura' },
  sebelas: { k: 'khusus', j: 'Pasangan Asyura', t: 'Bila tanggal 9 terlewat, puasa Asyura dipasangkan dengan tanggal 11.', d: 'Fatwa Syaikh Bin Baz', r: 'asyura' },
  putih: { k: 'putih', j: 'Puasa tengah bulan, ayyamul bidh', t: 'Tanggal 13, 14, dan 15. Puasa tiga hari setiap bulan nilainya seperti puasa sepanjang masa. Kalau berhalangan, tiga hari lain di bulan yang sama juga boleh.', d: 'Bukhari 1981, Muslim 1160, Tirmidzi 761, Nasa\'i 2424' },
  ganti: { k: 'putih', j: 'Pengganti tanggal 13', t: 'Tanggal 13 Zulhijah tidak boleh dipuasai. Supaya tetap tiga hari, boleh ditambah tanggal 16 atau hari lain di bulan ini.', d: 'Fatwa Syaikh Bin Baz, dasarnya Muslim 1160', r: 'tasyrik' },
  senin: { k: 'pekan', j: 'Puasa Senin', t: 'Hari Rasulullah ﷺ dilahirkan dan diturunkan wahyu kepadanya. Amal diperlihatkan pada hari Senin dan Kamis.', d: 'Muslim 1162, Tirmidzi 747' },
  kamis: { k: 'pekan', j: 'Puasa Kamis', t: 'Amal diperlihatkan pada hari Senin dan Kamis, dan beliau suka amalnya diperlihatkan saat sedang berpuasa.', d: 'Tirmidzi 747' },
  jumat: { k: 'amal', j: 'Hari Jumat', t: 'Mandi, perbanyak selawat, baca surat Al-Kahfi, dan cari waktu dikabulkannya doa, terutama akhir sesudah Asar. Jangan mengkhususkan puasa hanya di hari Jumat.', d: 'Bukhari 879 dan 935, Abu Dawud 1047 dan 1048, Muslim 1144, Shahihul Jami\' 6470' }
};
// keterangan untuk satu bulan penuh
export const PER_BULAN = {
  1: ['Puasa sunnah yang paling utama sesudah Ramadan adalah di bulan Muharram.', 'Muslim 1163'],
  8: ['Rasulullah ﷺ banyak berpuasa di bulan Syakban. Yang belum mulai sampai pertengahan bulan, sebagian ulama seperti Syaikh Bin Baz melarang baru memulainya di paruh kedua, kecuali puasa yang sudah biasa. Ulama lain membolehkan.', 'Bukhari 1969, Muslim 1156, Tirmidzi 738', 'syakban'],
  9: ['Puasa Ramadan karena iman dan mengharap pahala menghapus dosa yang telah lalu.', 'Bukhari 38, Muslim 760'],
  10: ['Enam hari puasa di bulan Syawal setelah Ramadan seperti berpuasa setahun. Boleh mulai tanggal 2, berurutan atau terpisah.', 'Muslim 1164'],
  12: ['Sepuluh hari pertama adalah hari-hari terbaik untuk beramal saleh.', 'Bukhari 969']
};
export const DILEWATI = [
  ['Isra Mikraj, 27 Rajab', 'Peristiwanya benar ada. Tanggalnya tidak pernah pasti, dan Nabi ﷺ serta para sahabat tidak memperingatinya.', 'Syaikh Bin Baz', Q + 'en/answers/60288'],
  ['Puasa, salat, dan umrah khusus Rajab', 'Tidak ada hadis sahih tentang keutamaan khusus puasa di bulan ini. Puasa Senin, Kamis, dan tengah bulan tetap seperti bulan lain.', 'Ibnu Hajar, Ibnul Qayyim, dan Lajnah Daimah', Q + 'en/articles/68'],
  ['Maulid Nabi, 12 Rabiulawal', 'Tidak diajarkan Nabi ﷺ dan tidak dikerjakan para sahabat. Beliau justru berpuasa setiap Senin.', 'Lajnah Daimah 3/59', Q + 'en/answers/10070'],
  ['Nisfu Syakban', 'Mengkhususkan malam atau siang tanggal 15 Syakban tidak punya dasar yang sahih. Puasa tanggal 15 sebagai puasa tengah bulan tetap boleh.', 'Syaikh Bin Baz', Q + 'en/answers/49675'],
  ['Peringatan 17 Ramadan', 'Mengkhususkan tanggal ini tidak dicontohkan Nabi ﷺ, sahabat, dan tabiin.', 'Syaikh Abdurrahman al-Barrak', 'https://sh-albarrak.com/fatwas/2175'],
  ['Memastikan Lailatulqadar di malam 27', 'Lailatulqadar dicari di semua malam ganjil. Perayaan khusus malam 27 tidak ada dasarnya.', 'islamqa.info', Q + 'ar/answers/406116'],
  ['Doa dan ucapan tahun baru Hijriah', 'Tidak ada riwayat dari generasi salaf. Bila diberi ucapan, boleh dibalas dengan doa yang baik, tetapi tidak memulainya.', 'Syaikh Ibnu Utsaimin', Q + 'en/answers/21290'],
  ['Rabu terakhir Safar', 'Safar bukan bulan sial, dan tidak ada salat penolak bala.', 'Lajnah Daimah 2/354. Bukhari 5757, Muslim 2220', Q + 'en/answers/224025'],
  ['Amalan Asyura selain puasa', 'Celak, mandi, masakan khusus, dan peringatan duka tidak berasal dari sunnah.', 'Ibnu Taimiyah', Q + 'en/answers/4033']
];

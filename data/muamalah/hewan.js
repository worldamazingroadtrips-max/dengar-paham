// Daftar hewan: gambar, nama, nama Arab, cara baca, masalah, dan baris tabelnya. Hukumnya diambil dari tabel masalahnya.
export const HEWAN = [
  ['unta', 'Unta', 'الْإِبِلُ', 'al-ibil', 'ukuran', 1], ['sapi', 'Sapi dan kerbau', 'الْبَقَرُ', 'al-baqar', 'ukuran', 1], ['kambing', 'Kambing dan domba', 'الْغَنَمُ', 'al-ghanam', 'ukuran', 1],
  ['ayam', 'Ayam', 'الدَّجَاجُ', 'ad-dajaj', 'ukuran', 2], ['bebek', 'Bebek dan angsa', 'الْبَطُّ', 'al-bathth', 'ukuran', 2], ['merpati', 'Merpati dan burung pipit', 'الْحَمَامُ', 'al-hamam', 'ukuran', 2],
  ['rusa', 'Kijang dan rusa', 'الظَّبْيُ', 'azh-zhaby', 'ukuran', 3], ['kelinci', 'Kelinci', 'الْأَرْنَبُ', 'al-arnab', 'kecil', 0], ['keledaiLiar', 'Keledai liar', 'حِمَارُ الْوَحْشِ', 'himarul wahsy', 'kuda', 2],
  ['ikan', 'Ikan', 'السَّمَكُ', 'as-samak', 'laut', 0], ['hiu', 'Hiu dan paus', 'الْحُوتُ', 'al-hut', 'laut', 0], ['belut', 'Belut', 'الْأَنْقَلِيسُ', 'al-anqalis', 'laut', 6], ['belalang', 'Belalang yang ditangkap', 'الْجَرَادُ', 'al-jarad', 'serangga', 0],
  ['udang', 'Udang', 'الرُّوبِيَانُ', 'ar-rubiyan', 'laut', 1], ['cumi', 'Cumi dan gurita', 'الْحَبَّارُ', 'al-habbar', 'laut', 2], ['kerang', 'Kerang', 'الْمَحَارُ', 'al-mahar', 'laut', 2], ['kepiting', 'Kepiting', 'السَّرَطَانُ', 'as-sarathan', 'laut', 3],
  ['penyu', 'Kura-kura air', 'السُّلَحْفَاةُ', 'as-sulahfah', 'laut', 7], ['katak', 'Katak', 'الضِّفْدَعُ', 'adh-dhifda\'', 'laut', 4], ['buaya', 'Buaya', 'التِّمْسَاحُ', 'at-timsah', 'laut', 5], ['ikanMati', 'Ikan mati mengapung', 'السَّمَكُ الطَّافِي', 'as-samakuth thafi', 'apung', 0], ['belalangMati', 'Belalang mati sendiri', 'الْجَرَادُ الْمَيِّتُ', 'al-jaradul mayyit', 'serangga', 1],
  ['kuda', 'Kuda', 'الْخَيْلُ', 'al-khail', 'kuda', 0], ['keledai', 'Keledai jinak', 'الْحِمَارُ الْأَهْلِيُّ', 'al-himarul ahli', 'kuda', 1], ['dhab', 'Dhab, kadal gurun', 'الضَّبُّ', 'adh-dhabb', 'kecil', 1], ['dubuk', 'Dubuk, hyena', 'الضَّبُعُ', 'adh-dhabu\'', 'kecil', 2], ['landak', 'Landak', 'الْقُنْفُذُ', 'al-qunfudz', 'kecil', 3],
  ['singa', 'Singa, macan, serigala', 'الْأَسَدُ', 'al-asad', 'buas', 0], ['elang', 'Elang dan rajawali', 'الصَّقْرُ', 'ash-shaqr', 'buas', 1], ['kucing', 'Kucing', 'الْقِطُّ', 'al-qithth', 'buas', 2], ['gajah', 'Gajah', 'الْفِيلُ', 'al-fil', 'buas', 3],
  ['anjing', 'Anjing', 'الْكَلْبُ', 'al-kalb', 'jijik', 0], ['tikus', 'Tikus', 'الْفَأْرُ', 'al-fa\'r', 'jijik', 1], ['ular', 'Ular dan kalajengking', 'الْحَيَّةُ وَالْعَقْرَبُ', 'al-hayyah wal-\'aqrab', 'jijik', 1], ['gagak', 'Gagak pemakan bangkai', 'الْغُرَابُ', 'al-ghurab', 'jijik', 2], ['siput', 'Bekicot', 'الْحَلَزُونُ', 'al-halazun', 'jijik', 3],
  ['kumbang', 'Kumbang dan kecoak', 'الْحَشَرَاتُ', 'al-hasyarat', 'serangga', 2], ['cacing', 'Cacing', 'الدُّودُ', 'ad-dud', 'serangga', 2], ['jallalah', 'Ayam pemakan kotoran', 'الْجَلَّالَةُ', 'al-jallalah', 'jallalah', 0], ['babi', 'Babi', 'الْخِنْزِيرُ', 'al-khinzir', 'ukuran', 4]
];
// tanda yang dilihat ulama: tulisan, gambar, masalah, baris tabel
export const TANDA = [
  ['Bertaring dan memangsa', 'singa', 'buas', 0], ['Burung bercakar yang memangsa', 'elang', 'buas', 1], ['Pemakan bangkai', 'gagak', 'jijik', 2], ['Makan kotoran', 'jallalah', 'jallalah', 0], ['Dianggap menjijikkan', 'kumbang', 'ukuran', 5], ['Mati sebelum disembelih', 'ayam', 'alat', 3]
];

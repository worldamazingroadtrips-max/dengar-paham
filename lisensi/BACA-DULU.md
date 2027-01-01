# Bahan pihak lain dan lisensinya

Aplikasi ini memuat bahan dari banyak pihak. Tiap bahan tetap milik pemegang haknya dan ikut lisensinya sendiri, walaupun berada di satu repositori. Berkas dengan lisensi berbeda sengaja dipisah.

| Berkas | Bahan | Pemilik | Lisensi atau izin | Diubah? |
| --- | --- | --- | --- | --- |
| `data/quran.js`, `data/surat/`, `data/cari/arab.js`, `data/cari/terjemah.js` | Teks ayat dan terjemah Indonesia | Kementerian Agama RI, lewat QuranEnc.com versi 1.0.1 | Izin QuranEnc: boleh diterbitkan ulang asal tidak diubah, sumber dan versinya disebut | Teks dan terjemah tidak diubah |
| `data/quran.js`, `data/surat/`, `data/kerap.js` (bagian waktu kata) | Waktu tiap kata pada bacaan qari | quran-word-timings, muslimappuz | CC BY 4.0 | Ya, disesuaikan dengan bunyi rekaman |
| `data/cari/akar.js`, `data/kerap.js` (jumlah dan bentuk), susunan arti per kata di `data/surat/` dan `data/cari/arti.js` | Akar kata, jumlah kata, dan susunan bentuk kata | Quranic Arabic Corpus v0.4, (C) 2011 Kais Dukes, https://corpus.quran.com | GNU General Public License. Teksnya: `GPL-3.0.txt` | Ya. Ini hasil hitungan dan ringkasan, bukan salinan korpusnya. Arti Indonesianya disusun untuk aplikasi ini |
| `data/irab/` | Urutan bab dan sebagian rumus hafalan | *Ilmu Nahwu untuk Pemula*, Abu Razin dan Ummu Razin, Pustaka BISA, 2015 | Boleh diperbanyak sebagian atau seluruhnya untuk tujuan nonkomersial, dengan atau tanpa izin penerbit | Ya. Penjelasan, contoh, dan materi lanjutnya ditulis baru |
| `data/doa/` | Teks Arab doa hadis, sebagian terjemah, dan letak kata di rekaman | *Hisnul Muslim* (Sa'id bin Ali al-Qahtani) lewat salinan data hisnmuslim.com, HadeethEnc.com, dan rekaman IslamHouse.com | Teks doa berasal dari hadis. Terjemah bertanda HadeethEnc memakai ketentuan HadeethEnc.com. Rekamannya tidak disertakan, hanya diputar dari situsnya | Terjemah HadeethEnc tidak diubah. Arti per kata, catatan, dan terjemah lainnya ditulis baru |
| `data/arab/`, `js/rihlah-adegan.js` | Naskah dan gambar Rihlah: Kursus Bahasa Arab | Ditulis dan digambar baru untuk aplikasi ini | Tidak memuat bahan dari buku atau kursus lain, kecuali teks ayat (Kementerian Agama RI) dan satu potongan hadis yang rujukannya disebut | Ditulis baru |
| `data/fikih/`, `js/fikih-gambar.js`, `js/fikih-rupa.js` | Naskah, tabel, dan gambar Fikih Ibadah | Ditulis dan digambar baru untuk aplikasi ini | Pendapat mazhab dan ulama diringkas dengan kalimat sendiri dari kitab dan situs yang ditautkan di tiap halaman. Terjemah ayat milik Kementerian Agama RI, dan hadis diambil dari HadeethEnc.com saat dibuka | Ditulis baru |
| `data/fikih/bacaan.js`, `data/fikih/bacaan-lafaz.js`, `js/fikih-bacaan.js` | Bacaan Salat: lafaz, letak kata di rekaman, derajat hadis, dan ringkasan pendapat ulama | Lafaz dari *Hisnul Muslim* dan kitab hadis. Derajat hadis dari hadith-api, https://github.com/fawazahmed0/hadith-api. Rekaman milik IslamHouse.com | Lafaznya berasal dari hadis. hadith-api: The Unlicense (domain publik). Rekamannya tidak disertakan, hanya diputar dari situsnya | Arti per kata, catatan, ringkasan, dan sebagian terjemah ditulis baru |
| `data/muamalah/`, `js/muamalah.js`, `js/muamalah-alat.js`, `js/muamalah-gambar.js`, `js/waris.js` | Naskah, tabel, gambar, dan kalkulator waris Fikih Muamalah | Ditulis dan digambar baru untuk aplikasi ini | Pendapat mazhab, ulama, dan aturan negara diringkas dengan kalimat sendiri dari kitab dan situs yang ditautkan di tiap halaman. Terjemah ayat milik Kementerian Agama RI, dan hadis diambil dari HadeethEnc.com saat dibuka | Ditulis baru |
| `js/muamalah-ikon.js` | Gambar benda | Fluent Emoji, (C) Microsoft Corporation | MIT, `fluent-emoji-MIT.txt` | Ya, warna sebagian diubah, dan wajah hewannya dihapus |
| `js/muamalah-ikon.js` | Gambar hewan dan sebagian benda | Twemoji, (C) Twitter, Inc dan para penyumbangnya, https://github.com/jdecked/twemoji | CC BY 4.0, https://creativecommons.org/licenses/by/4.0/ | Ya, warna sebagian diubah, dan mata, hidung, serta mulut hewannya dihapus |
| `data/sharaf/` | Kerangka tingkat pemula dan satu rumus hafalan | *Ilmu Sharaf Untuk Pemula*, Abu Razin dan Ummu Razin, Maktabah Ar Razin, 2014 | Boleh diperbanyak untuk tujuan nonkomersial, dengan atau tanpa izin penerbit | Ya. Penjelasan, contoh, daftar kata kerja, dan materi lanjutnya ditulis baru |
| `data/cari/kata-dasar.js` | Kata dasar bahasa Indonesia | Kateglo, lewat PySastrawi (MIT) | CC BY-NC-SA 3.0, tidak untuk tujuan komersial | Ya, dikoreksi dan disusun ulang |
| `data/cari/kata-sah.js` | Kata yang sering dipakai | wordfreq, Robyn Speer | CC BY-SA 4.0 | Ya, dipilih sebagian |
| `data/hadis/arbain.js` (ar, arti, judul, hr, derajat) dan yang diambil saat dibuka | Teks, terjemah, derajat, penjelasan hadis | HadeethEnc.com | Boleh dipakai di aplikasi lain asal tidak diubah dan sumbernya disebut | Tidak |
| `data/hadis/bacaan.js` | Letak hadis di rekaman | Dihitung untuk aplikasi ini. Rekamannya milik IslamHouse.com dan tidak disalin ke sini | Rekaman: izin IslamHouse.com | Tidak ada rekaman di sini |
| `suara/` | Suara buatan komputer | Dibuat dengan Supertonic 3, Supertone Inc. | Modelnya OpenRAIL-M, tidak disertakan. Lihat `suara/KETERANGAN.txt` | Ya, diolah supaya jernih |
| `js/adhan.js` | Penghitung waktu salat | Batoul Apps | MIT, `adhan-MIT.txt` | Tidak |
| `js/magnet.js` | World Magnetic Model 2025, lewat magvar 2.2.0 | NOAA dan BGS (data umum), Darren Yeates (kode) | MIT, `magvar-MIT.txt` | Ya, diringkas |
| `js/leaflet.js`, `leaflet.css` | Leaflet 1.9.4 | Volodymyr Agafonkin, CloudMade | BSD-2-Clause, `leaflet-BSD-2.txt` | Hanya aturan bergambar di CSS yang dibuang |
| `pustaka/hls.light.min.mjs` | hls.js 1.7.5 | Dailymotion dan penyumbang | Apache-2.0, `hls-Apache-2.0.txt` | Tidak, hanya baris penunjuk peta kode yang dibuang |
| `js/ingat.js` | Rumus FSRS-6 | Open Spaced Repetition | MIT, `fsrs-MIT.txt` | Ditulis ulang |
| `fonts/` | El Messiri, Readex Pro, Amiri Quran, Noto Naskh Arabic | Pembuat masing-masing | SIL Open Font License 1.1, teksnya di `fonts/` | Ya, dikecilkan. Nama terlarangnya hanya "RevReading Lexend", dan tidak dipakai |
| `data/kursus/` | Saudi Arabic Basic Course | Margaret K. Omar, Foreign Service Institute | Karya pemerintah Amerika Serikat, domain publik di sana | Ya, diringkas, diterjemahkan, ditambah |

Layanan yang dipakai saat aplikasi berjalan: Quran Foundation (QuranicAudio, EveryAyah), IslamHouse.com, HadeethEnc.com, Open-Meteo.com (CC BY 4.0, nonkomersial), BigDataCloud, GeoNames, OpenStreetMap dan Overpass API (© OpenStreetMap contributors, ODbL), dan pemutar YouTube.

Kode dan isi lain di repositori ini belum diberi lisensi terbuka. Hak pada pembuatnya, sejauh diakui hukum.

Merasa bahan Anda dipakai tidak semestinya? Tulis di https://github.com/worldamazingroadtrips-max/dengar-paham/issues. Bahannya dinonaktifkan dulu, lalu diperiksa.

# Dengar Paham

Aplikasi belajar bahasa Arab dengan mendengar dan menjawab. Gratis, tanpa akun, tanpa iklan.

**Buka aplikasinya:** https://worldamazingroadtrips-max.github.io/dengar-paham/

Isinya empat latihan:

1. **Al-Qur'an**: memahami bacaan dengan mendengar, 22 surat, enam qari.
2. **Percakapan**: keadaan sehari-hari saat umrah dan haji di Arab Saudi.
3. **Kajian**: ungkapan, pertanyaan, dan jadwal di halaqah.
4. **Kampus**: percakapan di kampus Arab Saudi.

Beranda menampilkan hitung mundur ke waktu salat berikutnya dan perkiraan cuaca di lokasi pengguna.

## Memasang di HP

- **Android (Chrome)**: buka alamat aplikasinya, ketuk menu tiga titik, lalu pilih instal atau tambahkan ke layar utama.
- **iPhone (Safari)**: ketuk Bagikan, lalu Tambah ke Layar Utama.

Kemajuan belajar tersimpan di HP dan alamat ini saja. Sebelum pindah HP atau pindah alamat, buka Pengaturan, lalu ketuk **Simpan cadangan**.

## Yang belum diperiksa manusia

Teks ayat dan terjemahnya berasal dari Kementerian Agama RI dan tidak diubah. Arti per kata, percakapan, ungkapan kajian, dan percakapan kampus disusun oleh AI (Claude) dan **belum diperiksa ustadz atau penutur asli**. Daftarnya bisa dikirim dari halaman "Sumber dan lembar periksa" di aplikasi.

Aplikasi ini melatih telinga dan bahasa. Pertanyaan hukum agama tanyakan kepada ustadz.

## Sumber

| Bagian | Sumber |
| --- | --- |
| Teks ayat dan terjemah | Kementerian Agama RI lewat [QuranEnc.com](https://quranenc.com/), versi 1.0.1 |
| Bacaan qari | Diputar langsung dari [Quran Foundation](https://quran.foundation/) dan EveryAyah.com, tidak diunggah ulang di sini |
| Waktu tiap kata | [quran-word-timings](https://github.com/muslimappuz/quran-word-timings), CC BY 4.0, disesuaikan |
| Rekaman penutur asli | Saudi Arabic Basic Course, Urban Hijazi Dialect (Foreign Service Institute, 1975), diputar dari archive.org |
| Suara percakapan lain, kampus, dan ungkapan kajian | Suara buatan komputer, dibuat dengan [Supertonic 3](https://github.com/supertone-inc/supertonic) dari Supertone. Tidak dipakai untuk ayat, zikir, atau hadis, dan tidak meniru siapa pun. Keterangannya di `suara/KETERANGAN.txt` |
| Video kajian | Kanal YouTube resmi [Saudi Sunnah TV](https://www.youtube.com/@SaudiSunnahTv), lewat pemutar YouTube |
| Waktu salat | [Adhan](https://github.com/batoulapps/adhan-js), lisensi MIT |
| Cuaca | [Open-Meteo.com](https://open-meteo.com/), CC BY 4.0, pemakaian nonkomersial |
| Nama tempat | [BigDataCloud](https://www.bigdatacloud.com/) dan GeoNames |
| Huruf | El Messiri, Readex Pro, Amiri Quran, Noto Naskh Arabic, SIL Open Font License |

## Untuk yang mengubah berkas

Aplikasi ini berkas statis biasa, tidak perlu proses build. Setiap kali ada berkas yang berubah, ganti juga kode versi di baris `VERSI` pada `sw.js`. Tanpa itu, HP pengguna tetap memakai versi lama.

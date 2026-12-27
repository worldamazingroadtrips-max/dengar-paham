// Dibuat otomatis dari naskah modul Nahwu dasar. Disusun Claude, BELUM diperiksa ustadz. Ayat hanya ditunjuk dengan nomornya, teksnya dari data/quran.js.
export const BEDA = [
{"nama":"Kata yang berbeda","isi":[["apa",["مَاذَا","maadzaa","k",0],["إِيش","eesy","k",1]],["di mana",["أَيْنَ","aina","k",0],["فَين","feen","k",1]],["mengapa",["لِمَاذَا","limaadzaa","k",0],["لَيش","leesy","k",1]],["kapan",["مَتَى","mataa","k",0],["مِتَى","mita","k",1]],["siapa",["مَنْ","man","k",0],["مِين","miin","k",1]],["saya mau",["أُرِيدُ","uriidu","k",0],["أَبْغَى","abgha","k",1]],["sekarang",["الآنَ","al-aana","k",0],["دَحِّين","daḥḥiin","k",1]],["kami, kita",["نَحْنُ","naḥnu","k",0],["إِحْنَا","iḥna","k",1]],["besok",["غَدًا","ghadan","k",0],["بُكْرَة","bukra","k",1]],["bagus",["جَيِّدٌ","jayyidun","k",0],["كْوَيِّس","kwayyis","k",1]]]},
{"nama":"Aturan yang berbeda","isi":[["saya akan pergi",["سَأَذْهَبُ","sa’adzhabu","k",0],["حَارُوح","ḥ-aruuḥ","k",1]],["saya tidak pergi",["لَمْ أَذْهَبْ","lam adzhab","k",0],["مَا رُحْت","maa ruḥt","k",0]],["bukan, tidak",["لَيْسَ","laisa","k",0],["مُو","muu","k",1]],["yang",["الَّذِي، الَّتِي","alladzii, allatii","k",0],["اللِّي","alli","k",1]],["dua buku",["كِتَابَانِ","kitaabaani","k",0],["كِتَابَين","kitaabeen","k",1]]]},
{"nama":"Bunyi yang berbeda","isi":[["tiga",["ثَلَاثَةٌ","tsalaatsatun","k",0],["تَلَاتَة","talaata","k",1]],["ini",["هَذَا","haadzaa","k",0],["هَادَا","haada","k",1]],["dekat",["قَرِيبٌ","qariibun","k",0],["قَرِيب","gariib","k",1]]]}
];
export const ANGKA = [
{"nama":"0 sampai 10","isi":[[0,"صِفْر","shifr","m"],[1,"وَاحِد","waaḥid","m"],[2,"اثْنَان","itsnaan","m"],[3,"ثَلَاثَة","tsalaatsah","m"],[4,"أَرْبَعَة","arba‘ah","m"],[5,"خَمْسَة","khamsah","m"],[6,"سِتَّة","sittah","m"],[7,"سَبْعَة","sab‘ah","m"],[8,"ثَمَانِيَة","tsamaaniyah","m"],[9,"تِسْعَة","tis‘ah","m"],[10,"عَشَرَة","‘asyarah","m"]]},
{"nama":"11 sampai 19","isi":[[11,"أَحَدَ عَشَر","aḥada ‘asyar","m"],[12,"اثْنَا عَشَر","itsnaa ‘asyar","m"],[13,"ثَلَاثَةَ عَشَر","tsalaatsata ‘asyar","m"],[14,"أَرْبَعَةَ عَشَر","arba‘ata ‘asyar","m"],[15,"خَمْسَةَ عَشَر","khamsata ‘asyar","m"],[16,"سِتَّةَ عَشَر","sittata ‘asyar","m"],[17,"سَبْعَةَ عَشَر","sab‘ata ‘asyar","m"],[18,"ثَمَانِيَةَ عَشَر","tsamaaniyata ‘asyar","m"],[19,"تِسْعَةَ عَشَر","tis‘ata ‘asyar","m"]]},
{"nama":"Puluhan, ratusan, ribuan","isi":[[20,"عِشْرُون","‘isyruun","m"],[30,"ثَلَاثُون","tsalaatsuun","m"],[40,"أَرْبَعُون","arba‘uun","m"],[50,"خَمْسُون","khamsuun","m"],[60,"سِتُّون","sittuun","m"],[70,"سَبْعُون","sab‘uun","m"],[80,"ثَمَانُون","tsamaanuun","m"],[90,"تِسْعُون","tis‘uun","m"],[100,"مِئَة","mi’ah","m"],[1000,"أَلْف","alf","m"]]},
{"nama":"Satuan disebut dulu","isi":[[25,"خَمْسَةٌ وَعِشْرُون","khamsatun wa ‘isyruun","m"],[37,"سَبْعَةٌ وَثَلَاثُون","sab‘atun wa tsalaatsuun","m"],[46,"سِتَّةٌ وَأَرْبَعُون","sittatun wa arba‘uun","m"],[58,"ثَمَانِيَةٌ وَخَمْسُون","tsamaaniyatun wa khamsuun","m"],[64,"أَرْبَعَةٌ وَسِتُّون","arba‘atun wa sittuun","m"],[73,"ثَلَاثَةٌ وَسَبْعُون","tsalaatsatun wa sab‘uun","m"],[89,"تِسْعَةٌ وَثَمَانُون","tis‘atun wa tsamaanuun","m"],[91,"وَاحِدٌ وَتِسْعُون","waaḥidun wa tis‘uun","m"]]}
];
export const KURSI = [
["سُئِلَ","su’ila","m","ditanya","u bertemu i, menang i","ئ"],
["بِئْرٌ","bi’run","m","sumur","i bertemu mati, menang i","ئ"],
["سُؤَالٌ","su’aalun","m","pertanyaan","u bertemu a, menang u","ؤ"],
["مَسْؤُولٌ","mas’uulun","m","penanggung jawab","mati bertemu u, menang u","ؤ"],
["يَسْأَلُ","yas’alu","m","dia bertanya","mati bertemu a, menang a","أ"],
["رَأْسٌ","ra’sun","m","kepala","a bertemu mati, menang a","أ"]
];
export const EJAAN = [
["seratus","مِئَة","مِائَة","Dua-duanya dibaca <i>mi’ah</i>. Akademi Kairo membolehkan tulisan tanpa alif pada tahun 1963, dan bentuk lama tetap banyak dipakai."],
["akhiran -an","كِتَابًا","كِتَاباً","Tanwinnya di atas huruf atau di atas alif. Aplikasi ini memakai bentuk pertama, sama seperti Mushaf Madinah."],
["urusan-urusan","شُؤُون","شُئُون","Yang pertama lazim di Arab Saudi, yang kedua banyak dipakai di Mesir."],
["kalau begitu","إِذَنْ","إِذًا","Dua-duanya dibaca <i>idzan</i>."]
];
export const LATIN = [
["ث","ts","ṡ","th"],
["ح","ḥ","ḥ","h"],
["خ","kh","kh","kh"],
["ذ","dz","ż","dh"],
["ش","sy","sy","sh"],
["ص","sh","ṣ","s"],
["ض","dh","ḍ","d"],
["ط","th","ṭ","t"],
["ظ","zh","ẓ","dh"],
["ع","‘","‘","’"],
["غ","gh","g","gh"],
["ء","’","’","’"],
["ه","h","h","h"]
];
export const PENJAGA = [
["Abad ke-1 H","Abu al-Aswad ad-Du’ali menandai bunyi akhir kata di mushaf dengan titik berwarna. Dari sinilah harakat berkembang."],
["Abad ke-2 H","Sibawaih, ulama asal Persia yang belajar di Basrah, menulis <i class=\"u\">Al-Kitab</i>. Itulah buku nahwu tertua yang masih ada."],
["1919","Akademi Bahasa Arab Damaskus berdiri, yang tertua di antara akademi bahasa Arab."],
["1932","Mesir mendirikan Akademi Bahasa Arab Kairo. Keputusannya tentang ejaan dan istilah menjadi rujukan di banyak negara."],
["1957","Liga Arab menyetujui Persatuan Akademi Bahasa Arab, untuk menyatukan istilah. Anggota awalnya Damaskus, Kairo, dan Baghdad."],
["1973","Bahasa Arab menjadi bahasa resmi PBB pada 18 Desember. Sejak 2012, tanggal itu dirayakan sebagai Hari Bahasa Arab Sedunia."],
["2020","Arab Saudi mendirikan Akademi Raja Salman untuk Bahasa Arab di Riyadh. Akademi ini juga membuat ujian Hamzah."],
["2026","Arab Saudi menetapkan Kebijakan Nasional Bahasa Arab. Isinya tentang pemakaian bahasa Arab di kantor, sekolah, dan tempat umum."]
];
export const SUMBER = [
["Persatuan Akademi Bahasa Arab","Tugas dan anggota awalnya","https://www.unionacademies.org/"],
["Lembaran negara Arab Saudi, Umm al-Qura","Kebijakan Nasional Bahasa Arab, Februari 2026","https://www.uqn.gov.sa/details?p=28826"],
["Perserikatan Bangsa-Bangsa","Hari Bahasa Arab Sedunia","https://www.un.org/en/observances/arabiclanguageday"],
["Pedoman transliterasi Indonesia","Keputusan bersama Menteri Agama dan Menteri P dan K, 1987","https://uu.vlsm.org/SKB/AGAMA-DIKBUD/SKB-1987-AGAMA-158-DIKBUD-543b-TRANSLITERASI-ARAB-LATIN.pdf"],
["Huruf Latin menurut PBB","Baru dipakai sebagian di Arab Saudi, Yordania, dan Oman","https://unstats.un.org/unsd/ungegn/working_groups/wg5/documents/wgrr5arabic.pdf"],
["Titik Abu al-Aswad","Sejarah tanda baca mushaf, di perpustakaan Shamela","https://shamela.ws/book/5465/5"],
["Ejaan “seratus”","Penjelasan dua tulisannya, di ensiklopedia Ad-Durar As-Saniyyah","https://dorar.net/arabia/2635"]
];

export type GuideCategory = "Semua" | "Panduan salat" | "Doa & amalan" | "Tahlil & istigasah" | "Sholawat";

type Reading = {
  title: string;
  arabic: string;
  latin: string;
  meaning: string;
  note?: string;
};

export type Guide = {
  number: string;
  category: Exclude<GuideCategory, "Semua">;
  title: string;
  description: string;
  tag: string;
  steps?: string[];
  readings?: Reading[];
  note?: string;
  source: string;
};

export const guides: Guide[] = [
  {
    number: "00", category: "Panduan salat", title: "Urutan Salat Fardu", tag: "PANDUAN DASAR",
    description: "Pengingat urutan gerakan salat berjamaah maupun sendiri untuk membantu belajar dasar ibadah.",
    steps: [
      "Bersuci dari hadas dan najis, menutup aurat, masuk waktu, menghadap kiblat, lalu berniat dalam hati.",
      "Takbiratul ihram, berdiri dan membaca Al-Fatihah serta ayat Al-Qur’an, rukuk, iktidal, sujud, duduk di antara dua sujud, lalu sujud kembali.",
      "Berdiri untuk rakaat berikutnya dan ulangi gerakan. Pada rakaat akhir, duduk tasyahud, membaca shalawat dan doa, lalu salam.",
      "Jumlah rakaat fardu: Subuh 2, Zuhur 4, Asar 4, Magrib 3, dan Isya 4. Bacaan serta rincian gerakan dipelajari bertahap bersama guru atau imam."
    ],
    note: "Ini ringkasan urutan, bukan pengganti belajar bacaan dan syarat-rukun salat secara lengkap.",
    source: "Kementerian Agama RI · Buku Fikih Kelas 2; ringkasan urutan salat fardu"
  },
  {
    number: "01", category: "Panduan salat", title: "Salat Tahajud", tag: "QIYAMUL LAIL",
    description: "Salat malam setelah tidur, dikerjakan dua rakaat salam dan dapat ditambah sesuai kemampuan.",
    steps: [
      "Waktunya setelah salat Isya hingga sebelum Subuh. Tahajud secara khusus dilakukan setelah sempat tidur; waktu sepertiga malam terakhir memiliki keutamaan untuk berdoa.",
      "Berwudu, berniat dalam hati, lalu salat dua rakaat seperti salat sunah biasa. Tidak ada surah khusus yang wajib dibaca; pilih ayat yang mudah.",
      "Salam, lalu berdoa. Jumlah rakaat tidak dibatasi; kerjakan dua rakaat demi dua rakaat sesuai kemampuan."
    ],
    readings: [{
      title: "Doa setelah Tahajud yang diriwayatkan dari Nabi ﷺ",
      arabic: "اللَّهُمَّ رَبَّنَا لَكَ الْحَمْدُ أَنْتَ قَيِّمُ السَّمَاوَاتِ وَالْأَرْضِ وَمَنْ فِيهِنَّ، وَلَكَ الْحَمْدُ أَنْتَ مَلِكُ السَّمَاوَاتِ وَالْأَرْضِ وَمَنْ فِيهِنَّ، وَلَكَ الْحَمْدُ أَنْتَ نُورُ السَّمَاوَاتِ وَالْأَرْضِ وَمَنْ فِيهِنَّ، وَلَكَ الْحَمْدُ أَنْتَ الْحَقُّ، وَوَعْدُكَ الْحَقُّ، وَلِقَاؤُكَ حَقٌّ، وَقَوْلُكَ حَقٌّ، وَالْجَنَّةُ حَقٌّ، وَالنَّارُ حَقٌّ، وَالنَّبِيُّونَ حَقٌّ، وَمُحَمَّدٌ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ حَقٌّ، وَالسَّاعَةُ حَقٌّ. اللَّهُمَّ لَكَ أَسْلَمْتُ، وَبِكَ آمَنْتُ، وَعَلَيْكَ تَوَكَّلْتُ، وَإِلَيْكَ أَنَبْتُ، وَبِكَ خَاصَمْتُ، وَإِلَيْكَ حَاكَمْتُ، فَاغْفِرْ لِي مَا قَدَّمْتُ وَمَا أَخَّرْتُ، وَمَا أَسْرَرْتُ وَمَا أَعْلَنْتُ، وَمَا أَنْتَ أَعْلَمُ بِهِ مِنِّي، أَنْتَ الْمُقَدِّمُ وَأَنْتَ الْمُؤَخِّرُ، لَا إِلَهَ إِلَّا أَنْتَ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
      latin: "Allāhumma rabbanā lakal-ḥamdu, anta qayyimus-samāwāti wal-arḍi wa man fīhinna. Wa lakal-ḥamdu anta malikus-samāwāti wal-arḍi wa man fīhinna. Wa lakal-ḥamdu anta nūrus-samāwāti wal-arḍi wa man fīhinna. Wa lakal-ḥamdu antal-ḥaqqu, wa wa‘dukal-ḥaqqu, wa liqā’uka ḥaqqun, wa qauluka ḥaqqun, wal-jannatu ḥaqqun, wan-nāru ḥaqqun, wan-nabiyyūna ḥaqqun, wa Muḥammadun ṣallallāhu ‘alaihi wa sallama ḥaqqun, was-sā‘atu ḥaqq. Allāhumma laka aslamtu, wa bika āmantu, wa ‘alaika tawakkaltu, wa ilaika anabtu, wa bika khāṣamtu, wa ilaika ḥākamtu. Faghfir lī mā qaddamtu wa mā akhkhartu, wa mā asrartu wa mā a‘lantu, wa mā anta a‘lamu bihī minnī. Antal-muqaddimu wa antal-mu’akhkhiru. Lā ilāha illā anta, wa lā ḥaula wa lā quwwata illā billāh.",
      meaning: "Ya Allah, segala puji bagi-Mu. Engkaulah penegak dan pemilik langit, bumi, serta seluruh isinya. Engkau Maha Benar; janji, firman, pertemuan dengan-Mu, surga, neraka, para nabi, Muhammad ﷺ, dan hari Kiamat adalah benar. Kepada-Mu aku berserah, beriman, bertawakal, dan kembali. Ampunilah dosa yang telah lalu maupun yang kemudian, yang tersembunyi maupun yang tampak. Engkaulah Yang Mendahulukan dan Mengakhirkan. Tiada Tuhan selain Engkau; tiada daya dan kekuatan selain dengan pertolongan Allah.",
      note: "Doa ini panjang; boleh dibaca dari layar dengan tenang atau memohon dengan doa lain yang baik."
    }],
    source: "NU Online · Tata Cara Shalat Tahajud; hadis riwayat al-Bukhari dan Muslim"
  },
  {
    number: "02", category: "Panduan salat", title: "Salat Taubat", tag: "KEMBALI KEPADA ALLAH",
    description: "Salat sunah dua rakaat yang diikuti taubat sungguh-sungguh dan upaya memperbaiki kesalahan.",
    steps: [
      "Segera tinggalkan dosa, sesali perbuatan, dan teguhkan niat untuk tidak mengulanginya. Jika menyangkut hak orang lain, kembalikan hak atau minta kehalalan.",
      "Berwudu dan kerjakan dua rakaat seperti salat sunah biasa. Niat tempatnya di hati; tidak ada bacaan surah tertentu yang diwajibkan.",
      "Setelah salam, perbanyak istigfar dan panjatkan doa dengan tulus. Salat bukan pengganti kewajiban mengembalikan hak orang lain."
    ],
    readings: [{
      title: "Doa taubat Nabi Adam dan Hawa · QS Al-A‘raf: 23",
      arabic: "رَبَّنَا ظَلَمْنَا أَنْفُسَنَا وَإِنْ لَمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ",
      latin: "Rabbanā ẓalamnā anfusanā wa in lam taghfir lanā wa tarḥamnā lanakūnanna minal-khāsirīn.",
      meaning: "Ya Tuhan kami, kami telah menzalimi diri sendiri. Jika Engkau tidak mengampuni dan merahmati kami, sungguh kami termasuk orang-orang yang merugi."
    }, {
      title: "Istigfar singkat",
      arabic: "أَسْتَغْفِرُ اللهَ وَأَتُوبُ إِلَيْهِ",
      latin: "Astaghfirullāha wa atūbu ilaih.",
      meaning: "Aku memohon ampun kepada Allah dan bertobat kepada-Nya."
    }],
    source: "NU Online · Tata Cara Pelaksanaan Shalat Taubat; Al-Qur’an QS Al-A‘raf: 23"
  },
  {
    number: "03", category: "Panduan salat", title: "Salat Tasbih", tag: "300 TASBIH",
    description: "Salat empat rakaat dengan bacaan tasbih tambahan di beberapa posisi pada setiap rakaat.",
    steps: [
      "Kerjakan empat rakaat. Pada malam hari, dianjurkan salam setiap dua rakaat. Tata cara dasarnya sama dengan salat sunah biasa.",
      "Setelah Al-Fatihah dan surah, baca tasbih 15 kali. Lalu baca 10 kali pada rukuk, iktidal, sujud pertama, duduk di antara dua sujud, sujud kedua, dan duduk setelah sujud kedua.",
      "Jumlahnya 75 kali per rakaat dan 300 kali untuk empat rakaat. Pada rakaat berikutnya ulangi susunan yang sama; selesaikan dengan tasyahud dan salam."
    ],
    readings: [{
      title: "Bacaan tasbih",
      arabic: "سُبْحَانَ اللهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَهَ إِلَّا اللهُ وَاللهُ أَكْبَرُ",
      latin: "Subḥānallāhi wal-ḥamdu lillāhi wa lā ilāha illallāhu wallāhu akbar.",
      meaning: "Mahasuci Allah, segala puji bagi Allah, tiada Tuhan selain Allah, dan Allah Maha Besar.",
      note: "Dalam sebagian redaksi ditambah: wa lā ḥaula wa lā quwwata illā billāhil-‘aliyyil-‘aẓīm."
    }],
    note: "Ada perbedaan ulama mengenai penilaian riwayat dan rincian praktiknya. Ikuti bimbingan imam atau guru setempat.",
    source: "NU Online · Tata Cara Pelaksanaan Shalat Tasbih; Al-Minhājul Qawīm karya Ibnu Hajar al-Haitami"
  },
  {
    number: "04", category: "Panduan salat", title: "Salat Hajat", tag: "MUNAJAT & PERMOHONAN",
    description: "Salat sunah untuk bermunajat ketika memiliki kebutuhan atau menghadapi kesulitan.",
    steps: [
      "Berwudu dan salat dua rakaat seperti salat sunah biasa. Tidak ada surah tertentu yang menjadi syarat; bacalah ayat yang mudah.",
      "Setelah salam, pujilah Allah, bershalawat kepada Nabi ﷺ, lalu baca doa berikut dan sampaikan hajat dengan bahasa yang dipahami.",
      "Jaga adab berdoa: memohon yang baik, tidak tergesa-gesa, dan tetap berikhtiar. Dua rakaat merupakan bentuk ringkas yang memadai dalam panduan ulama."
    ],
    readings: [{
      title: "Doa memohon pertolongan",
      arabic: "لَا إِلَهَ إِلَّا اللهُ الْحَلِيمُ الْكَرِيمُ، لَا إِلَهَ إِلَّا اللهُ الْعَلِيُّ الْعَظِيمُ، سُبْحَانَ اللهِ رَبِّ الْعَرْشِ الْعَظِيمِ، وَالْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
      latin: "Lā ilāha illallāhul-ḥalīmul-karīm. Lā ilāha illallāhul-‘aliyyul-‘aẓīm. Subḥānallāhi rabbil-‘arsyil-‘aẓīm. Wal-ḥamdu lillāhi rabbil-‘ālamīn.",
      meaning: "Tiada Tuhan selain Allah Yang Maha Penyantun dan Maha Mulia. Tiada Tuhan selain Allah Yang Maha Tinggi dan Maha Agung. Mahasuci Allah, Tuhan Arasy yang agung. Segala puji bagi Allah, Tuhan seluruh alam."
    }, {
      title: "Doa hajat yang diriwayatkan dalam sunan at-Tirmidzi",
      arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ مُوجِبَاتِ رَحْمَتِكَ، وَعَزَائِمَ مَغْفِرَتِكَ، وَالْغَنِيمَةَ مِنْ كُلِّ بِرٍّ، وَالسَّلَامَةَ مِنْ كُلِّ إِثْمٍ، لَا تَدَعْ لِي ذَنْبًا إِلَّا غَفَرْتَهُ، وَلَا هَمًّا إِلَّا فَرَّجْتَهُ، وَلَا حَاجَةً هِيَ لَكَ رِضًا إِلَّا قَضَيْتَهَا يَا أَرْحَمَ الرَّاحِمِينَ",
      latin: "Allāhumma innī as’aluka mujibāti raḥmatika, wa ‘azā’ima maghfiratika, wal-ghanīmata min kulli birrin, was-salāmata min kulli ithmin. Lā tada‘ lī dhanban illā ghafartah, wa lā hamman illā farrajtah, wa lā ḥājatan hiya laka riḍan illā qaḍaitahā yā arḥamar-rāḥimīn.",
      meaning: "Ya Allah, aku memohon hal-hal yang mendatangkan rahmat-Mu dan keteguhan ampunan-Mu, kesempatan meraih kebaikan, serta perlindungan dari dosa. Ampunilah dosaku, lapangkan kegelisahanku, dan penuhi hajat yang Engkau ridai, wahai Yang Maha Penyayang."
    }],
    source: "NU Online · Tata Cara Shalat Hajat; Nihāyatuz Zain karya Syekh Nawawi Banten"
  },
  {
    number: "05", category: "Doa & amalan", title: "Ayat Seribu Dinar", tag: "QS AT-THALAQ: 2–3",
    description: "Potongan akhir ayat 2 dan ayat 3 Surah At-Thalaq tentang takwa, jalan keluar, rezeki, dan tawakal.",
    readings: [{
      title: "Bagian akhir QS At-Thalaq: 2",
      arabic: "وَمَنْ يَتَّقِ اللهَ يَجْعَلْ لَهُ مَخْرَجًا",
      latin: "Wa may yattaqillāha yaj‘al lahū makhrajā.",
      meaning: "Siapa yang bertakwa kepada Allah, niscaya Dia membukakan jalan keluar baginya."
    }, {
      title: "QS At-Thalaq: 3",
      arabic: "وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ وَمَنْ يَتَوَكَّلْ عَلَى اللهِ فَهُوَ حَسْبُهُ إِنَّ اللهَ بَالِغُ أَمْرِهِ قَدْ جَعَلَ اللهُ لِكُلِّ شَيْءٍ قَدْرًا",
      latin: "Wa yarzuqhu min ḥaitsu lā yaḥtasib. Wa may yatawakkal ‘alallāhi fa huwa ḥasbuh. Innallāha bālighu amrih. Qad ja‘alallāhu likulli syai’in qadrā.",
      meaning: "Allah memberinya rezeki dari arah yang tidak disangka. Siapa bertawakal kepada Allah, niscaya Allah mencukupinya. Allah menyelesaikan urusan-Nya dan menetapkan ukuran bagi segala sesuatu."
    }],
    note: "“Ayat Seribu Dinar” adalah sebutan populer. Ayat ini mengajarkan takwa dan tawakal; bukan janji mendapat jumlah uang tertentu. Baca bersama konteks lengkap Surah At-Thalaq.",
    source: "Al-Qur’an QS At-Thalaq: 2–3 · Terjemah dan transliterasi Quran NU Online"
  },
  {
    number: "06", category: "Doa & amalan", title: "Doa dan Amalan Nabi Sehari-hari", tag: "PAGI · SORE · MALAM",
    description: "Pilihan doa dan dzikir yang diriwayatkan dalam amalan Rasulullah ﷺ untuk pagi, sore, dan sebelum tidur.",
    steps: [
      "Awali pagi dan sore dengan mengingat Allah. Bacaan berikut memiliki riwayat; amalkan sesuai waktu dan jumlah yang disebutkan.",
      "Menjelang tidur, Nabi ﷺ membaca Al-Ikhlas, Al-Falaq, dan An-Nas, meniup telapak tangan, lalu mengusapkannya ke tubuh. Ulangi rangkaian ini tiga kali.",
      "Dzikir adalah amalan sunah. Bila belum hafal, pelajari sedikit demi sedikit dan pastikan bacaan Arab sesuai tuntunan guru."
    ],
    readings: [{
      title: "Doa pagi dan sore",
      arabic: "اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ",
      latin: "Allāhumma bika aṣbaḥnā wa bika amsainā, wa bika naḥyā wa bika namūtu wa ilaikan-nusyūr.",
      meaning: "Ya Allah, dengan pertolongan-Mu kami memasuki pagi dan sore, dengan-Mu kami hidup dan mati, dan kepada-Mu tempat kembali.",
      note: "Untuk doa pagi, sebagian redaksi menggunakan: wa ilaikal-maṣīr (dan kepada-Mu tempat kembali)."
    }, {
      title: "Perlindungan dari keburukan makhluk · 3 kali",
      arabic: "أَعُوذُ بِكَلِمَاتِ اللهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
      latin: "A‘ūdzu bi kalimātillāhit-tāmmāti min syarri mā khalaq.",
      meaning: "Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari keburukan makhluk yang Dia ciptakan."
    }, {
      title: "Doa menjelang tidur",
      arabic: "بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي وَبِكَ أَرْفَعُهُ، إِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ",
      latin: "Bismika rabbī waḍa‘tu janbī wa bika arfa‘uh. In amsakta nafsī farḥamhā, wa in arsaltahā faḥfaẓhā bimā taḥfaẓu bihī ‘ibādakaṣ-ṣāliḥīn.",
      meaning: "Dengan nama-Mu, Tuhanku, aku meletakkan sisi tubuhku dan dengan nama-Mu aku bangun. Jika Engkau menahan nyawaku, rahmatilah ia; jika Engkau melepaskannya, jagalah sebagaimana Engkau menjaga hamba-hamba-Mu yang saleh."
    }],
    source: "NU Online · Doa Pagi dan Sore Hari Rasulullah; Doa dan Sejumlah Amalan Rasulullah Jelang Tidur"
  },
  {
    number: "07", category: "Tahlil & istigasah", title: "Tahlil dan Doa Arwah", tag: "RANGKAIAN MAJLIS",
    description: "Susunan ringkas bacaan tahlil untuk majelis, ziarah, dan doa bagi keluarga yang telah wafat.",
    steps: [
      "Mulai dengan tawassul dan membaca Al-Fatihah sesuai tradisi majelis yang diikuti.",
      "Baca ayat atau surah Al-Qur’an, seperti Al-Ikhlas, Al-Falaq, An-Nas, Ayat Kursi, dan penutup Al-Baqarah. Surah dibaca utuh dari mushaf.",
      "Lanjutkan istigfar, tahlil, dan shalawat. Akhiri dengan doa untuk kaum muslimin, keluarga, dan orang yang telah wafat.",
      "Susunan, jumlah pengulangan, dan tawassul dapat berbeda antardaerah. Ikuti imam/pemimpin majelis dan jaga adab ketika membaca Al-Qur’an."
    ],
    readings: [{
      title: "Kalimat tahlil",
      arabic: "لَا إِلَهَ إِلَّا اللهُ",
      latin: "Lā ilāha illallāh.",
      meaning: "Tiada Tuhan selain Allah."
    }, {
      title: "Doa untuk kaum beriman · QS Al-Hasyr: 10",
      arabic: "رَبَّنَا اغْفِرْ لَنَا وَلِإِخْوَانِنَا الَّذِينَ سَبَقُونَا بِالْإِيمَانِ وَلَا تَجْعَلْ فِي قُلُوبِنَا غِلًّا لِلَّذِينَ آمَنُوا رَبَّنَا إِنَّكَ رَءُوفٌ رَحِيمٌ",
      latin: "Rabbanaghfir lanā wa li-ikhwāninalladzīna sabaqūnā bil-īmān, wa lā taj‘al fī qulūbinā ghillan lilladzīna āmanū. Rabbanā innaka ra’ūfur-raḥīm.",
      meaning: "Ya Tuhan kami, ampunilah kami dan saudara-saudara kami yang lebih dahulu beriman. Jangan biarkan kedengkian di hati kami terhadap orang beriman. Ya Tuhan kami, Engkau Maha Penyantun lagi Maha Penyayang."
    }],
    note: "Ini panduan susunan, bukan satu-satunya susunan yang sah. Untuk bacaan lengkap setiap surah, gunakan mushaf Al-Qur’an.",
    source: "Quran NU Online · Tahlil & Doa Arwah; NU Online · Istighotsah"
  },
  {
    number: "08", category: "Tahlil & istigasah", title: "Istigasah", tag: "BERDOA BERSAMA",
    description: "Memohon pertolongan Allah dengan dzikir, istigfar, ayat Al-Qur’an, shalawat, dan doa.",
    steps: [
      "Awali dengan niat berdoa, memuji Allah, dan bershalawat kepada Nabi ﷺ.",
      "Baca istigfar, tahlil, hauqalah, dan doa-doa yang dipimpin imam. Jeda untuk mengikuti bacaan bersama dengan tertib.",
      "Sampaikan permohonan yang baik kepada Allah. Tidak ada satu susunan istigasah yang wajib untuk semua keadaan; rangkaian majelis dapat mengikuti panduan ulama setempat."
    ],
    readings: [{
      title: "Doa Nabi Yunus ketika berada dalam kesulitan",
      arabic: "لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ",
      latin: "Lā ilāha illā anta, subḥānaka innī kuntu minaẓ-ẓālimīn.",
      meaning: "Tiada Tuhan selain Engkau. Mahasuci Engkau. Sungguh, aku termasuk orang-orang yang zalim."
    }, {
      title: "Hauqalah",
      arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ الْعَلِيِّ الْعَظِيمِ",
      latin: "Lā ḥaula wa lā quwwata illā billāhil-‘aliyyil-‘aẓīm.",
      meaning: "Tiada daya untuk menjauhi maksiat dan tiada kekuatan untuk taat kecuali dengan pertolongan Allah Yang Maha Tinggi lagi Maha Agung."
    }],
    source: "NU Online · Istighotsah; Al-Qur’an QS Al-Anbiya’: 87"
  },
  {
    number: "09", category: "Sholawat", title: "Sholawat Ibrahimiyah", tag: "BACAAN TASYAHUD",
    description: "Sholawat yang dibaca dalam tasyahud salat, dengan redaksi yang diriwayatkan dalam hadis.",
    readings: [{
      title: "Lafal Sholawat Ibrahimiyah",
      arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ فِي الْعَالَمِينَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
      latin: "Allāhumma ṣalli ‘alā Muḥammadin wa ‘alā āli Muḥammad, kamā ṣallaita ‘alā Ibrāhīma wa ‘alā āli Ibrāhīm. Wa bārik ‘alā Muḥammadin wa ‘alā āli Muḥammad, kamā bārakta ‘alā Ibrāhīma wa ‘alā āli Ibrāhīm, fil-‘ālamīna innaka ḥamīdun majīd.",
      meaning: "Ya Allah, limpahkan rahmat kepada Nabi Muhammad dan keluarganya sebagaimana Engkau limpahkan kepada Nabi Ibrahim dan keluarganya. Limpahkan berkah kepada Nabi Muhammad dan keluarganya sebagaimana Engkau limpahkan kepada Nabi Ibrahim dan keluarganya. Sungguh, Engkau Maha Terpuji lagi Maha Mulia."
    }],
    source: "NU Online · Lafal Shalawat Ibrahimiyah dan Keutamaannya; riwayat al-Bukhari dan Muslim"
  },
  {
    number: "10", category: "Sholawat", title: "Sholawat Nariyah", tag: "SHIGHAT ULAMA",
    description: "Salah satu redaksi sholawat yang masyhur dalam tradisi umat Islam.",
    readings: [{
      title: "Lafal Sholawat Nariyah",
      arabic: "اللَّهُمَّ صَلِّ صَلَاةً كَامِلَةً وَسَلِّمْ سَلَامًا تَامًّا عَلَى سَيِّدِنَا مُحَمَّدٍ الَّذِي تَنْحَلُّ بِهِ الْعُقَدُ وَتَنْفَرِجُ بِهِ الْكُرَبُ وَتُقْضَى بِهِ الْحَوَائِجُ وَتُنَالُ بِهِ الرَّغَائِبُ وَحُسْنُ الْخَوَاتِيمِ وَيُسْتَسْقَى الْغَمَامُ بِوَجْهِهِ الْكَرِيمِ وَعَلَى آلِهِ وَصَحْبِهِ فِي كُلِّ لَمْحَةٍ وَنَفَسٍ بِعَدَدِ كُلِّ مَعْلُومٍ لَكَ",
      latin: "Allāhumma ṣalli ṣalātan kāmilatan wa sallim salāman tāmmā ‘alā sayyidinā Muḥammadinilladzī tanḥallu bihil-‘uqadu wa tanfariju bihil-kurabu wa tuqḍā bihil-ḥawā’iju wa tunālu bihir-raghā’ibu wa ḥusnul-khawātīm, wa yustasqal-ghamāmu biwajhihil-karīm, wa ‘alā ālihī wa ṣaḥbihī fī kulli lamḥatin wa nafasin bi‘adadi kulli ma‘lūmin lak.",
      meaning: "Ya Allah, limpahkan sholawat yang sempurna dan salam sejahtera kepada junjungan kami Nabi Muhammad; kepada keluarga dan sahabat beliau; sebanyak yang Engkau ketahui, pada setiap saat dan hembusan napas.",
      note: "Redaksi ini merupakan shighat sholawat yang disusun ulama, bukan teks hadis yang secara khusus diajarkan Nabi ﷺ. Baca sebagai sholawat tanpa menganggap jumlah atau khasiat tertentu sebagai kepastian syariat."
    }],
    source: "NU Online · Bacaan Shalawat Nariyah: Arab, Latin, dan Terjemahnya"
  },
  {
    number: "11", category: "Sholawat", title: "Sholawat Thibbil Qulub", tag: "SHIGHAT ULAMA",
    description: "Redaksi sholawat yang dikenal dengan nama “obat hati”; dibaca sebagai ungkapan cinta dan doa kepada Nabi ﷺ.",
    readings: [{
      title: "Lafal Sholawat Thibbil Qulub",
      arabic: "اللَّهُمَّ صَلِّ عَلَى سَيِّدِنَا مُحَمَّدٍ طِبِّ الْقُلُوبِ وَدَوَائِهَا، وَعَافِيَةِ الْأَبْدَانِ وَشِفَائِهَا، وَنُورِ الْأَبْصَارِ وَضِيَائِهَا، وَعَلَى آلِهِ وَصَحْبِهِ وَسَلِّمْ",
      latin: "Allāhumma ṣalli ‘alā sayyidinā Muḥammadin ṭibbil-qulūbi wa dawā’ihā, wa ‘āfiyatil-abdāni wa syifā’ihā, wa nūril-abṣāri wa ḍiyā’ihā, wa ‘alā ālihī wa ṣaḥbihī wa sallim.",
      meaning: "Ya Allah, limpahkan rahmat kepada junjungan kami Nabi Muhammad, penenteram hati dan obatnya, kesehatan badan dan kesembuhannya, cahaya penglihatan dan sinarnya, serta kepada keluarga dan sahabat beliau."
    }],
    note: "Ini redaksi sholawat yang dikenal dalam tradisi ulama, bukan doa khusus yang diwajibkan atau klaim pengganti ikhtiar medis.",
    source: "NU Online · Bacaan Shalawat Tibbil Qulub dan Faedahnya"
  }
];


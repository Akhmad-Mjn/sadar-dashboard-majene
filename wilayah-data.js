// Master Referensi Wilayah Kerja 11 Puskesmas & 82 Desa/Kelurahan Kabupaten Majene
// Sinkron 100% dengan Matriks_Wilayah_Puskesmas_Majene_SADAR_2.xlsx

const DEFAULT_WILAYAH_MASTER = [
  // 1. Kec. Banggae (760501) -> PKM Banggae I & PKM Totoli
  { no: 1, kodeKec: "760501", kecamatan: "Banggae", puskesmas: "PKM Banggae I", kodeDesa: "7605011001", desa: "Banggae", alias: "Kel. Banggae, BANGGAE", targetRuta: 0, targetInd: 0 },
  { no: 2, kodeKec: "760501", kecamatan: "Banggae", puskesmas: "PKM Banggae I", kodeDesa: "7605011007", desa: "Pangali Ali", alias: "Kel. Pangali Ali, Pangali-Ali, PANGALI ALI, PANGALI-ALI", targetRuta: 0, targetInd: 0 },
  { no: 3, kodeKec: "760501", kecamatan: "Banggae", puskesmas: "PKM Banggae I", kodeDesa: "7605011013", desa: "Galung", alias: "Kel. Galung, GALUNG", targetRuta: 0, targetInd: 0 },
  { no: 4, kodeKec: "760501", kecamatan: "Banggae", puskesmas: "PKM Totoli", kodeDesa: "7605011003", desa: "Baru", alias: "Kel. Baru, BARU", targetRuta: 0, targetInd: 0 },
  { no: 5, kodeKec: "760501", kecamatan: "Banggae", puskesmas: "PKM Totoli", kodeDesa: "7605011009", desa: "Totoli", alias: "Kel. Totoli, TOTOLI", targetRuta: 0, targetInd: 0 },
  { no: 6, kodeKec: "760501", kecamatan: "Banggae", puskesmas: "PKM Totoli", kodeDesa: "7605011010", desa: "Rangas", alias: "Kel. Rangas, RANGAS", targetRuta: 0, targetInd: 0 },
  { no: 7, kodeKec: "760501", kecamatan: "Banggae", puskesmas: "PKM Totoli", kodeDesa: "7605012011", desa: "Palipi Soreang", alias: "Desa Palipi Soreang, SOREANG, PALIPI SOREANG", targetRuta: 0, targetInd: 0 },
  { no: 8, kodeKec: "760501", kecamatan: "Banggae", puskesmas: "PKM Totoli", kodeDesa: "7605012012", desa: "Pamboborang", alias: "Desa Pamboborang, PAMBOBORANG", targetRuta: 0, targetInd: 0 },

  // 2. Kec. Pamboang (760502) -> PKM Pamboang
  { no: 9, kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", kodeDesa: "7605021001", desa: "Lalampanua", alias: "Kel. Lalampanua, LALAMPANUA", targetRuta: 0, targetInd: 0 },
  { no: 10, kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", kodeDesa: "7605021002", desa: "Sirindu", alias: "Kel. Sirindu, SIRINDU", targetRuta: 0, targetInd: 0 },
  { no: 11, kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", kodeDesa: "7605022003", desa: "Adolang", alias: "Desa Adolang, ADOLANG", targetRuta: 0, targetInd: 0 },
  { no: 12, kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", kodeDesa: "7605022004", desa: "Bababulo", alias: "Desa Bababulo, BABABULO", targetRuta: 0, targetInd: 0 },
  { no: 13, kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", kodeDesa: "7605022005", desa: "Bonde", alias: "Desa Bonde, BONDE", targetRuta: 0, targetInd: 0 },
  { no: 14, kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", kodeDesa: "7605022006", desa: "Betteng", alias: "Desa Betteng, BETTENG", targetRuta: 0, targetInd: 0 },
  { no: 15, kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", kodeDesa: "7605022007", desa: "Simbang", alias: "Desa Simbang, SIMBANG", targetRuta: 0, targetInd: 0 },
  { no: 16, kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", kodeDesa: "7605022008", desa: "Bonde Utara", alias: "Desa Bonde Utara, BONDE UTARA", targetRuta: 0, targetInd: 0 },
  { no: 17, kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", kodeDesa: "7605022009", desa: "Bababulo Utara", alias: "Desa Bababulo Utara, BABABULO UTARA", targetRuta: 0, targetInd: 0 },
  { no: 18, kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", kodeDesa: "7605022010", desa: "Buttu Pamboang", alias: "Desa Buttu Pamboang, PAMBOANG, BUTTU PAMBOANG", targetRuta: 0, targetInd: 0 },
  { no: 19, kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", kodeDesa: "7605022011", desa: "Banua Adolang", alias: "Desa Banua Adolang, BANUA ADOLANG", targetRuta: 0, targetInd: 0 },
  { no: 20, kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", kodeDesa: "7605022012", desa: "Adolang Dhua", alias: "Desa Adolang Dhua, ADOLANG DHUA", targetRuta: 0, targetInd: 0 },
  { no: 21, kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", kodeDesa: "7605022013", desa: "Tinambung", alias: "Desa Tinambung, TINAMBUNG", targetRuta: 0, targetInd: 0 },
  { no: 22, kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", kodeDesa: "7605022014", desa: "Pesuloang", alias: "Desa Pesuloang, PESULOANG", targetRuta: 0, targetInd: 0 },
  { no: 23, kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", kodeDesa: "7605022015", desa: "Balombong", alias: "Desa Balombong, BALOMBONG", targetRuta: 0, targetInd: 0 },

  // 3. Kec. Sendana (760503) -> PKM Sendana I
  { no: 24, kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", kodeDesa: "7605031001", desa: "Mosso", alias: "Kel. Mosso, MOSSO", targetRuta: 0, targetInd: 0 },
  { no: 25, kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", kodeDesa: "7605031002", desa: "Mosso Dhua", alias: "Kel. Mosso Dhua, MOSSO DHUA", targetRuta: 0, targetInd: 0 },
  { no: 26, kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", kodeDesa: "7605032004", desa: "Totolisi Sendana", alias: "Desa Totolisi Sendana, TOTOLISI SENDANA, Totolisi", targetRuta: 0, targetInd: 0 },
  { no: 27, kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", kodeDesa: "7605032007", desa: "Tallubanua", alias: "Desa Tallubanua, TALLUBANUA", targetRuta: 0, targetInd: 0 },
  { no: 28, kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", kodeDesa: "7605032015", desa: "Lalatedzong", alias: "Desa Lalatedzong, LALATEDZONG", targetRuta: 0, targetInd: 0 },
  { no: 29, kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", kodeDesa: "7605032016", desa: "Binanga", alias: "Desa Binanga, BINANGA", targetRuta: 0, targetInd: 0 },
  { no: 30, kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", kodeDesa: "7605032017", desa: "Puttada", alias: "Desa Puttada, PUTTADA", targetRuta: 0, targetInd: 0 },
  { no: 31, kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", kodeDesa: "7605032018", desa: "Paminggalan", alias: "Desa Paminggalan, PAMINGGALAN", targetRuta: 0, targetInd: 0 },
  { no: 32, kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", kodeDesa: "7605032019", desa: "Leppangang", alias: "Desa Leppangang, LEPPANGANG", targetRuta: 0, targetInd: 0 },
  { no: 33, kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", kodeDesa: "7605032020", desa: "Pundau", alias: "Desa Pundau, PUNDAU", targetRuta: 0, targetInd: 0 },
  { no: 34, kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", kodeDesa: "7605032021", desa: "Sendana", alias: "Desa Sendana, SENDANA", targetRuta: 0, targetInd: 0 },
  { no: 35, kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", kodeDesa: "7605032022", desa: "Banua Sendana", alias: "Desa Banua Sendana, BANUA SENDANA", targetRuta: 0, targetInd: 0 },
  { no: 36, kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", kodeDesa: "7605032023", desa: "Tallubanua Utara", alias: "Desa Tallubanua Utara, TALLUBANUA UTARA", targetRuta: 0, targetInd: 0 },
  { no: 37, kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", kodeDesa: "7605032024", desa: "Limboro Rambu-Rambu", alias: "Desa Limboro Rambu-Rambu, Desa Limboro Rambu Rambu, RAMBU, Limboro Rambu Rambu, LIMBORO RAMBU-RAMBU", targetRuta: 0, targetInd: 0 },
  { no: 38, kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", kodeDesa: "7605032025", desa: "Limbua", alias: "Desa Limbua, LIMBUA", targetRuta: 0, targetInd: 0 },
  { no: 39, kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", kodeDesa: "7605032026", desa: "Bukit Samang", alias: "Desa Bukit Samang, SAMANG, BUKIT SAMANG", targetRuta: 0, targetInd: 0 },

  // 4. Kec. Malunda (760504) -> PKM Malunda
  { no: 40, kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", kodeDesa: "7605041001", desa: "Malunda", alias: "Kel. Malunda, MALUNDA", targetRuta: 0, targetInd: 0 },
  { no: 41, kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", kodeDesa: "7605041015", desa: "Lamungang Batu", alias: "Kel. Lamungang Batu, BATU, LAMUNGANG BATU", targetRuta: 0, targetInd: 0 },
  { no: 42, kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", kodeDesa: "7605042002", desa: "Bambangan", alias: "Desa Bambangan, BAMBANGAN", targetRuta: 0, targetInd: 0 },
  { no: 43, kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", kodeDesa: "7605042004", desa: "Lombang", alias: "Desa Lombang, LOMBANG", targetRuta: 0, targetInd: 0 },
  { no: 44, kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", kodeDesa: "7605042005", desa: "Lombong", alias: "Desa Lombong, LOMBONG", targetRuta: 0, targetInd: 0 },
  { no: 45, kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", kodeDesa: "7605042006", desa: "Mekkatta", alias: "Desa Mekkatta, MEKKATTA", targetRuta: 0, targetInd: 0 },
  { no: 46, kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", kodeDesa: "7605042010", desa: "Maliaya", alias: "Desa Maliaya, MALIAYA", targetRuta: 0, targetInd: 0 },
  { no: 47, kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", kodeDesa: "7605042011", desa: "Lombang Timur", alias: "Desa Lombang Timur, LOMBANG TIMUR", targetRuta: 0, targetInd: 0 },
  { no: 48, kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", kodeDesa: "7605042012", desa: "Salutahongan", alias: "Desa Salutahongan, SALUTAHONGAN, Saluttahongan", targetRuta: 0, targetInd: 0 },
  { no: 49, kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", kodeDesa: "7605042013", desa: "Lombong Timur", alias: "Desa Lombong Timur, LOMBONG TIMUR", targetRuta: 0, targetInd: 0 },
  { no: 50, kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", kodeDesa: "7605042014", desa: "Mekkatta Selatan", alias: "Desa Mekkatta Selatan, MEKKATTA SELATAN", targetRuta: 0, targetInd: 0 },
  { no: 51, kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", kodeDesa: "7605042016", desa: "Kayuangin", alias: "Desa Kayuangin, KAYUANGIN", targetRuta: 0, targetInd: 0 },

  // 5. Kec. Ulumanda (760505) -> PKM Ulumanda & PKM Salutambung
  { no: 52, kodeKec: "760505", kecamatan: "Ulumanda", puskesmas: "PKM Ulumanda", kodeDesa: "7605052001", desa: "Kabiraan", alias: "Desa Kabiraan, KABIRAAN", targetRuta: 0, targetInd: 0 },
  { no: 53, kodeKec: "760505", kecamatan: "Ulumanda", puskesmas: "PKM Ulumanda", kodeDesa: "7605052003", desa: "Tandeallo", alias: "Desa Tandeallo, TANDEALLO", targetRuta: 0, targetInd: 0 },
  { no: 54, kodeKec: "760505", kecamatan: "Ulumanda", puskesmas: "PKM Ulumanda", kodeDesa: "7605052004", desa: "Ulumanda", alias: "Desa Ulumanda, ULUMANDA", targetRuta: 0, targetInd: 0 },
  { no: 55, kodeKec: "760505", kecamatan: "Ulumanda", puskesmas: "PKM Ulumanda", kodeDesa: "7605052006", desa: "Popenga", alias: "Desa Popenga, POPENGA", targetRuta: 0, targetInd: 0 },
  { no: 56, kodeKec: "760505", kecamatan: "Ulumanda", puskesmas: "PKM Ulumanda", kodeDesa: "7605052008", desa: "Panggalo", alias: "Desa Panggalo, PANGGALO", targetRuta: 0, targetInd: 0 },
  { no: 57, kodeKec: "760505", kecamatan: "Ulumanda", puskesmas: "PKM Salutambung", kodeDesa: "7605052002", desa: "Sambabo", alias: "Desa Sambabo, SAMBABO", targetRuta: 0, targetInd: 0 },
  { no: 58, kodeKec: "760505", kecamatan: "Ulumanda", puskesmas: "PKM Salutambung", kodeDesa: "7605052005", desa: "Salutambung", alias: "Desa Salutambung, SALUTAMBUNG", targetRuta: 0, targetInd: 0 },
  { no: 59, kodeKec: "760505", kecamatan: "Ulumanda", puskesmas: "PKM Salutambung", kodeDesa: "7605052007", desa: "Sulai", alias: "Desa Sulai, SULAI, Sulaiman", targetRuta: 0, targetInd: 0 },

  // 6. Kec. Tammerodo Sendana (760506) -> PKM Tammerodo
  { no: 60, kodeKec: "760506", kecamatan: "Tammerodo Sendana", puskesmas: "PKM Tammerodo", kodeDesa: "7605062001", desa: "Seppong", alias: "Desa Seppong, SEPPONG", targetRuta: 0, targetInd: 0 },
  { no: 61, kodeKec: "760506", kecamatan: "Tammerodo Sendana", puskesmas: "PKM Tammerodo", kodeDesa: "7605062002", desa: "Tammerodo", alias: "Desa Tammerodo, TAMMERODO", targetRuta: 0, targetInd: 0 },
  { no: 62, kodeKec: "760506", kecamatan: "Tammerodo Sendana", puskesmas: "PKM Tammerodo", kodeDesa: "7605062003", desa: "Ulidang", alias: "Desa Ulidang, ULIDANG", targetRuta: 0, targetInd: 0 },
  { no: 63, kodeKec: "760506", kecamatan: "Tammerodo Sendana", puskesmas: "PKM Tammerodo", kodeDesa: "7605062004", desa: "Tallambalao", alias: "Desa Tallambalao, TALLAMBALAO", targetRuta: 0, targetInd: 0 },
  { no: 64, kodeKec: "760506", kecamatan: "Tammerodo Sendana", puskesmas: "PKM Tammerodo", kodeDesa: "7605062005", desa: "Tammerodo Utara", alias: "Desa Tammerodo Utara, TAMMERODO UTARA", targetRuta: 0, targetInd: 0 },
  { no: 65, kodeKec: "760506", kecamatan: "Tammerodo Sendana", puskesmas: "PKM Tammerodo", kodeDesa: "7605062006", desa: "Manyamba", alias: "Desa Manyamba, MANYAMBA", targetRuta: 0, targetInd: 0 },
  { no: 66, kodeKec: "760506", kecamatan: "Tammerodo Sendana", puskesmas: "PKM Tammerodo", kodeDesa: "7605062007", desa: "Awo", alias: "Desa Awo, AWO", targetRuta: 0, targetInd: 0 },

  // 7. Kec. Tubo Sendana (760507) -> PKM Sendana II
  { no: 67, kodeKec: "760507", kecamatan: "Tubo Sendana", puskesmas: "PKM Sendana II", kodeDesa: "7605072001", desa: "Onang", alias: "Desa Onang, ONANG", targetRuta: 0, targetInd: 0 },
  { no: 68, kodeKec: "760507", kecamatan: "Tubo Sendana", puskesmas: "PKM Sendana II", kodeDesa: "7605072002", desa: "Tubo", alias: "Desa Tubo, TUBO", targetRuta: 0, targetInd: 0 },
  { no: 69, kodeKec: "760507", kecamatan: "Tubo Sendana", puskesmas: "PKM Sendana II", kodeDesa: "7605072003", desa: "Onang Utara", alias: "Desa Onang Utara, ONANG UTARA", targetRuta: 0, targetInd: 0 },
  { no: 70, kodeKec: "760507", kecamatan: "Tubo Sendana", puskesmas: "PKM Sendana II", kodeDesa: "7605072004", desa: "Tubo Selatan", alias: "Desa Tubo Selatan, TUBO SELATAN", targetRuta: 0, targetInd: 0 },
  { no: 71, kodeKec: "760507", kecamatan: "Tubo Sendana", puskesmas: "PKM Sendana II", kodeDesa: "7605072005", desa: "Bonde bonde", alias: "Desa Bonde bonde, Bonde-Bonde, BONDE BONDE, BONDE-BONDE", targetRuta: 0, targetInd: 0 },
  { no: 72, kodeKec: "760507", kecamatan: "Tubo Sendana", puskesmas: "PKM Sendana II", kodeDesa: "7605072006", desa: "Tubo Tengah", alias: "Desa Tubo Tengah, TUBO TENGAH", targetRuta: 0, targetInd: 0 },
  { no: 73, kodeKec: "760507", kecamatan: "Tubo Sendana", puskesmas: "PKM Sendana II", kodeDesa: "7605072007", desa: "Tubo Poang", alias: "Desa Tubo Poang, POANG, TUBO POANG", targetRuta: 0, targetInd: 0 },

  // 8. Kec. Banggae Timur (760508) -> PKM Banggae II & PKM Lembang
  { no: 74, kodeKec: "760508", kecamatan: "Banggae Timur", puskesmas: "PKM Banggae II", kodeDesa: "7605081002", desa: "Baruga", alias: "Kel. Baruga, BARUGA", targetRuta: 0, targetInd: 0 },
  { no: 75, kodeKec: "760508", kecamatan: "Banggae Timur", puskesmas: "PKM Banggae II", kodeDesa: "7605081003", desa: "Baruga Dhua", alias: "Kel. Baruga Dhua, BARUGA DHUA", targetRuta: 0, targetInd: 0 },
  { no: 76, kodeKec: "760508", kecamatan: "Banggae Timur", puskesmas: "PKM Banggae II", kodeDesa: "7605081004", desa: "Labuang", alias: "Kel. Labuang, LABUANG", targetRuta: 0, targetInd: 0 },
  { no: 77, kodeKec: "760508", kecamatan: "Banggae Timur", puskesmas: "PKM Banggae II", kodeDesa: "7605081005", desa: "Tande", alias: "Kel. Tande, TANDE", targetRuta: 0, targetInd: 0 },
  { no: 78, kodeKec: "760508", kecamatan: "Banggae Timur", puskesmas: "PKM Banggae II", kodeDesa: "7605081008", desa: "Tande Timur", alias: "Kel. Tande Timur, TANDE TIMUR", targetRuta: 0, targetInd: 0 },
  { no: 79, kodeKec: "760508", kecamatan: "Banggae Timur", puskesmas: "PKM Banggae II", kodeDesa: "7605082009", desa: "Buttu Baruga", alias: "Desa Buttu Baruga, BUTTU BARUGA", targetRuta: 0, targetInd: 0 },
  { no: 80, kodeKec: "760508", kecamatan: "Banggae Timur", puskesmas: "PKM Lembang", kodeDesa: "7605081001", desa: "Baurung", alias: "Kel. Baurung, BAURUNG", targetRuta: 0, targetInd: 0 },
  { no: 81, kodeKec: "760508", kecamatan: "Banggae Timur", puskesmas: "PKM Lembang", kodeDesa: "7605081006", desa: "Lembang", alias: "Kel. Lembang, LEMBANG", targetRuta: 0, targetInd: 0 },
  { no: 82, kodeKec: "760508", kecamatan: "Banggae Timur", puskesmas: "PKM Lembang", kodeDesa: "7605081007", desa: "Labuang Utara", alias: "Kel. Labuang Utara, LABUANG UTARA", targetRuta: 0, targetInd: 0 }
];

const KEC_TO_DEFAULT_PKM = {
  "760501": "PKM Banggae I",   // Kec. Banggae (PKM Banggae I & PKM Totoli)
  "760502": "PKM Pamboang",    // Kec. Pamboang
  "760503": "PKM Sendana I",   // Kec. Sendana
  "760504": "PKM Malunda",     // Kec. Malunda
  "760505": "PKM Ulumanda",    // Kec. Ulumanda (PKM Ulumanda & PKM Salutambung)
  "760506": "PKM Tammerodo",   // Kec. Tammerodo Sendana
  "760507": "PKM Sendana II",  // Kec. Tubo Sendana
  "760508": "PKM Banggae II"   // Kec. Banggae Timur (PKM Banggae II & PKM Lembang)
};

const ALL_PUSKESMAS_LIST = [
  "PKM Banggae I",
  "PKM Totoli",
  "PKM Banggae II",
  "PKM Lembang",
  "PKM Pamboang",
  "PKM Sendana I",
  "PKM Tammerodo",
  "PKM Sendana II",
  "PKM Malunda",
  "PKM Ulumanda",
  "PKM Salutambung"
];

// Master Referensi Wilayah Kerja 11 Puskesmas & Desa/Kelurahan Kabupaten Majene
// Dapat diperbarui otomatis dengan mengimpor Matriks_Wilayah_Puskesmas_Majene_SADAR_2.xlsx

const DEFAULT_WILAYAH_MASTER = [
  // 1. Kec. Banggae (760501) -> PKM Banggae I & PKM Totoli
  { kodeKec: "760501", kecamatan: "Banggae", puskesmas: "PKM Totoli", desa: "Totoli", alias: "Kel. Totoli, Kelurahan Totoli, TOTOLI", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760501", kecamatan: "Banggae", puskesmas: "PKM Banggae I", desa: "Baru", alias: "Kel. Baru, Kelurahan Baru, BARU", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760501", kecamatan: "Banggae", puskesmas: "PKM Banggae I", desa: "Rangas", alias: "Kel. Rangas, Kelurahan Rangas, RANGAS", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760501", kecamatan: "Banggae", puskesmas: "PKM Banggae I", desa: "Pamboborang", alias: "Kel. Pamboborang, Kelurahan Pamboborang, PAMBOBORANG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760501", kecamatan: "Banggae", puskesmas: "PKM Banggae I", desa: "Palipi Soreang", alias: "Kel. Palipi Soreang, Kelurahan Palipi Soreang, PALIPI SOREANG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760501", kecamatan: "Banggae", puskesmas: "PKM Banggae I", desa: "Banggae", alias: "Kel. Banggae, Kelurahan Banggae, BANGGAE", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760501", kecamatan: "Banggae", puskesmas: "PKM Banggae I", desa: "Galung", alias: "Kel. Galung, Kelurahan Galung, GALUNG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760501", kecamatan: "Banggae", puskesmas: "PKM Banggae I", desa: "Pangali-Ali", alias: "Kel. Pangali-Ali, Kelurahan Pangali-Ali, PANGALI ALI, Pangali Ali, PANGALI-ALI", targetRuta: 0, targetInd: 0 },

  // 2. Kec. Banggae Timur (760508) -> PKM Banggae II & PKM Lembang
  { kodeKec: "760508", kecamatan: "Banggae Timur", puskesmas: "PKM Banggae II", desa: "Labuang", alias: "Kel. Labuang, Kelurahan Labuang, LABUANG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760508", kecamatan: "Banggae Timur", puskesmas: "PKM Banggae II", desa: "Labuang Utara", alias: "Kel. Labuang Utara, Kelurahan Labuang Utara, LABUANG UTARA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760508", kecamatan: "Banggae Timur", puskesmas: "PKM Banggae II", desa: "Tande", alias: "Kel. Tande, Kelurahan Tande, TANDE", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760508", kecamatan: "Banggae Timur", puskesmas: "PKM Banggae II", desa: "Tande Timur", alias: "Kel. Tande Timur, Kelurahan Tande Timur, TANDE TIMUR", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760508", kecamatan: "Banggae Timur", puskesmas: "PKM Banggae II", desa: "Baruga", alias: "Kel. Baruga, Kelurahan Baruga, BARUGA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760508", kecamatan: "Banggae Timur", puskesmas: "PKM Banggae II", desa: "Baruga Dhua", alias: "Kel. Baruga Dhua, Kelurahan Baruga Dhua, BARUGA DHUA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760508", kecamatan: "Banggae Timur", puskesmas: "PKM Banggae II", desa: "Buttu Baruga", alias: "Desa Buttu Baruga, BUTTU BARUGA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760508", kecamatan: "Banggae Timur", puskesmas: "PKM Lembang", desa: "Lembang", alias: "Kel. Lembang, Kelurahan Lembang, LEMBANG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760508", kecamatan: "Banggae Timur", puskesmas: "PKM Lembang", desa: "Baurung", alias: "Kel. Baurung, Kelurahan Baurung, BAURUNG", targetRuta: 0, targetInd: 0 },

  // 3. Kec. Pamboang (760502) -> PKM Pamboang
  { kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", desa: "Lalampanua", alias: "Kel. Lalampanua, Kelurahan Lalampanua, LALAMPANUA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", desa: "Sirindu", alias: "Kel. Sirindu, Kelurahan Sirindu, SIRINDU", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", desa: "Tinambung", alias: "Desa Tinambung, TINAMBUNG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", desa: "Adolang", alias: "Desa Adolang, ADOLANG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", desa: "Adolang Dhua", alias: "Desa Adolang Dhua, ADOLANG DHUA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", desa: "Bababulo", alias: "Desa Bababulo, BABABULO", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", desa: "Bababulo Utara", alias: "Desa Bababulo Utara, BABABULO UTARA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", desa: "Balombong", alias: "Desa Balombong, BALOMBONG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", desa: "Banua Adolang", alias: "Desa Banua Adolang, BANUA ADOLANG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", desa: "Betteng", alias: "Desa Betteng, BETTENG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", desa: "Bonde", alias: "Desa Bonde, BONDE", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", desa: "Bonde Utara", alias: "Desa Bonde Utara, BONDE UTARA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", desa: "Buttu Pamboang", alias: "Desa Buttu Pamboang, BUTTU PAMBOANG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", desa: "Pesuloang", alias: "Desa Pesuloang, PESULOANG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760502", kecamatan: "Pamboang", puskesmas: "PKM Pamboang", desa: "Simbang", alias: "Desa Simbang, SIMBANG", targetRuta: 0, targetInd: 0 },

  // 4. Kec. Sendana (760503) -> PKM Sendana I
  { kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", desa: "Mosso", alias: "Kel. Mosso, Kelurahan Mosso, MOSSO", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", desa: "Mosso Dhua", alias: "Kel. Mosso Dhua, Kelurahan Mosso Dhua, MOSSO DHUA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", desa: "Totolisi Sendana", alias: "Desa Totolisi Sendana, TOTOLISI SENDANA, Totolisi, TOTOLISI", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", desa: "Binanga", alias: "Desa Binanga, BINANGA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", desa: "Bukit Samang", alias: "Desa Bukit Samang, BUKIT SAMANG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", desa: "Lalatedzong", alias: "Desa Lalatedzong, LALATEDZONG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", desa: "Leppangang", alias: "Desa Leppangang, LEPPANGANG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", desa: "Limboro Rambu-Rambu", alias: "Desa Limboro Rambu-Rambu, LIMBORO RAMBU RAMBU, Limboro Rambu Rambu, LIMBORO RAMBU-RAMBU", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", desa: "Limbua", alias: "Desa Limbua, LIMBUA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", desa: "Paminggalan", alias: "Desa Paminggalan, PAMINGGALAN", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", desa: "Pundau", alias: "Desa Pundau, PUNDAU", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", desa: "Puttada", alias: "Desa Puttada, PUTTADA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", desa: "Sendana", alias: "Desa Sendana, SENDANA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", desa: "Tallubanua", alias: "Desa Tallubanua, TALLUBANUA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", desa: "Tallubanua Utara", alias: "Desa Tallubanua Utara, TALLUBANUA UTARA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760503", kecamatan: "Sendana", puskesmas: "PKM Sendana I", desa: "Banua Sendana", alias: "Desa Banua Sendana, BANUA SENDANA", targetRuta: 0, targetInd: 0 },

  // 5. Kec. Tammerodo Sendana (760505) -> PKM Tammerodo
  { kodeKec: "760505", kecamatan: "Tammerodo Sendana", puskesmas: "PKM Tammerodo", desa: "Tammerodo", alias: "Desa Tammerodo, TAMMERODO", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760505", kecamatan: "Tammerodo Sendana", puskesmas: "PKM Tammerodo", desa: "Tammerodo Utara", alias: "Desa Tammerodo Utara, TAMMERODO UTARA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760505", kecamatan: "Tammerodo Sendana", puskesmas: "PKM Tammerodo", desa: "Awo", alias: "Desa Awo, AWO", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760505", kecamatan: "Tammerodo Sendana", puskesmas: "PKM Tammerodo", desa: "Manyamba", alias: "Desa Manyamba, MANYAMBA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760505", kecamatan: "Tammerodo Sendana", puskesmas: "PKM Tammerodo", desa: "Seppong", alias: "Desa Seppong, SEPPONG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760505", kecamatan: "Tammerodo Sendana", puskesmas: "PKM Tammerodo", desa: "Tallambalao", alias: "Desa Tallambalao, TALLAMBALAO", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760505", kecamatan: "Tammerodo Sendana", puskesmas: "PKM Tammerodo", desa: "Ulidang", alias: "Desa Ulidang, ULIDANG", targetRuta: 0, targetInd: 0 },

  // 6. Kec. Tubo Sendana (760507) -> PKM Sendana II
  { kodeKec: "760507", kecamatan: "Tubo Sendana", puskesmas: "PKM Sendana II", desa: "Onang", alias: "Desa Onang, ONANG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760507", kecamatan: "Tubo Sendana", puskesmas: "PKM Sendana II", desa: "Onang Utara", alias: "Desa Onang Utara, ONANG UTARA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760507", kecamatan: "Tubo Sendana", puskesmas: "PKM Sendana II", desa: "Tubo", alias: "Desa Tubo, TUBO", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760507", kecamatan: "Tubo Sendana", puskesmas: "PKM Sendana II", desa: "Tubo Tengah", alias: "Desa Tubo Tengah, TUBO TENGAH", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760507", kecamatan: "Tubo Sendana", puskesmas: "PKM Sendana II", desa: "Tubo Selatan", alias: "Desa Tubo Selatan, TUBO SELATAN", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760507", kecamatan: "Tubo Sendana", puskesmas: "PKM Sendana II", desa: "Tubo Poang", alias: "Desa Tubo Poang, TUBO POANG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760507", kecamatan: "Tubo Sendana", puskesmas: "PKM Sendana II", desa: "Bonde Bonde", alias: "Desa Bonde Bonde, BONDE BONDE, Bonde-Bonde, BONDE-BONDE", targetRuta: 0, targetInd: 0 },

  // 7. Kec. Malunda (760504) -> PKM Malunda
  { kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", desa: "Malunda", alias: "Kel. Malunda, Kelurahan Malunda, MALUNDA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", desa: "Lamungang Batu", alias: "Kel. Lamungang Batu, Kelurahan Lamungang Batu, LAMUNGANG BATU", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", desa: "Bambangan", alias: "Desa Bambangan, BAMBANGAN", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", desa: "Kayuangin", alias: "Desa Kayuangin, KAYUANGIN", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", desa: "Lombong", alias: "Desa Lombong, LOMBONG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", desa: "Lombong Timur", alias: "Desa Lombong Timur, LOMBONG TIMUR", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", desa: "Lombangan", alias: "Desa Lombangan, LOMBANGAN", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", desa: "Maliaya", alias: "Desa Maliaya, MALIAYA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", desa: "Mekkatta", alias: "Desa Mekkatta, MEKKATTA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", desa: "Mekkatta Selatan", alias: "Desa Mekkatta Selatan, MEKKATTA SELATAN", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", desa: "Saluttahongan", alias: "Desa Saluttahongan, SALUTTAHONGAN", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760504", kecamatan: "Malunda", puskesmas: "PKM Malunda", desa: "Sumberjo", alias: "Desa Sumberjo, SUMBERJO", targetRuta: 0, targetInd: 0 },

  // 8. Kec. Ulumanda (760506) -> PKM Ulumanda & PKM Salutambung
  { kodeKec: "760506", kecamatan: "Ulumanda", puskesmas: "PKM Ulumanda", desa: "Kabiraan", alias: "Desa Kabiraan, KABIRAAN", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760506", kecamatan: "Ulumanda", puskesmas: "PKM Ulumanda", desa: "Popenga", alias: "Desa Popenga, POPENGA", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760506", kecamatan: "Ulumanda", puskesmas: "PKM Ulumanda", desa: "Sambabo", alias: "Desa Sambabo, SAMBABO", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760506", kecamatan: "Ulumanda", puskesmas: "PKM Ulumanda", desa: "Sulaiman", alias: "Desa Sulaiman, SULAIMAN", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760506", kecamatan: "Ulumanda", puskesmas: "PKM Ulumanda", desa: "Tandeallo", alias: "Desa Tandeallo, TANDEALLO", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760506", kecamatan: "Ulumanda", puskesmas: "PKM Salutambung", desa: "Salutambung", alias: "Desa Salutambung, SALUTAMBUNG", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760506", kecamatan: "Ulumanda", puskesmas: "PKM Salutambung", desa: "Panggalo", alias: "Desa Panggalo, PANGGALO", targetRuta: 0, targetInd: 0 },
  { kodeKec: "760506", kecamatan: "Ulumanda", puskesmas: "PKM Salutambung", desa: "Ulumanda", alias: "Desa Ulumanda, ULUMANDA", targetRuta: 0, targetInd: 0 }
];

const KEC_TO_DEFAULT_PKM = {
  "760501": "PKM Banggae I",
  "760508": "PKM Banggae II",
  "760502": "PKM Pamboang",
  "760503": "PKM Sendana I",
  "760505": "PKM Tammerodo",
  "760507": "PKM Sendana II",
  "760504": "PKM Malunda",
  "760506": "PKM Ulumanda"
};

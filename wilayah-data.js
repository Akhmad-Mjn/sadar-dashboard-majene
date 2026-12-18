// Master Wilayah Kerja 11 Puskesmas, 82 Desa/Kelurahan, dan 344 Lingkungan/Dusun Kabupaten Majene
// Sinkron dengan Matriks_Wilayah_Puskesmas_Majene_SADAR_Rev_2.xlsx (deduplikasi Maliaya & penyamaan ejaan Lalatedzong/Leppangang)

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

const DEFAULT_WILAYAH_MASTER = [
  {
    "no": 1,
    "kodeKec": "760501",
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "kodeDesa": "7605011001",
    "desa": "Banggae",
    "alias": "Kel. Banggae, BANGGAE",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 2,
    "kodeKec": "760501",
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "kodeDesa": "7605011007",
    "desa": "Pangali Ali",
    "alias": "Kel. Pangali Ali, PANGALI ALI",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 3,
    "kodeKec": "760501",
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "kodeDesa": "7605011013",
    "desa": "Galung",
    "alias": "Kel. Galung, GALUNG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 4,
    "kodeKec": "760501",
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "kodeDesa": "7605011003",
    "desa": "Baru",
    "alias": "Kel. Baru, BARU",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 5,
    "kodeKec": "760501",
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "kodeDesa": "7605011009",
    "desa": "Totoli",
    "alias": "Kel. Totoli, TOTOLI",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 6,
    "kodeKec": "760501",
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "kodeDesa": "7605011010",
    "desa": "Rangas",
    "alias": "Kel. Rangas, RANGAS",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 7,
    "kodeKec": "760501",
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "kodeDesa": "7605012011",
    "desa": "Palipi Soreang",
    "alias": "Desa Palipi Soreang, SOREANG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 8,
    "kodeKec": "760501",
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "kodeDesa": "7605012012",
    "desa": "Pamboborang",
    "alias": "Desa Pamboborang, PAMBOBORANG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 9,
    "kodeKec": "760502",
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "kodeDesa": "7605021001",
    "desa": "Lalampanua",
    "alias": "Kel. Lalampanua, LALAMPANUA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 10,
    "kodeKec": "760502",
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "kodeDesa": "7605021002",
    "desa": "Sirindu",
    "alias": "Kel.  Sirindu, SIRINDU",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 11,
    "kodeKec": "760502",
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "kodeDesa": "7605022003",
    "desa": "Adolang",
    "alias": "Desa Adolang, ADOLANG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 12,
    "kodeKec": "760502",
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "kodeDesa": "7605022004",
    "desa": "Bababulo",
    "alias": "Desa Bababulo, BABABULO",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 13,
    "kodeKec": "760502",
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "kodeDesa": "7605022005",
    "desa": "Bonde",
    "alias": "Desa Bonde, BONDE",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 14,
    "kodeKec": "760502",
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "kodeDesa": "7605022006",
    "desa": "Betteng",
    "alias": "Desa Betteng, BETTENG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 15,
    "kodeKec": "760502",
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "kodeDesa": "7605022007",
    "desa": "Simbang",
    "alias": "Desa Simbang, SIMBANG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 16,
    "kodeKec": "760502",
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "kodeDesa": "7605022008",
    "desa": "Bonde Utara",
    "alias": "Desa Bonde Utara, UTARA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 17,
    "kodeKec": "760502",
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "kodeDesa": "7605022009",
    "desa": "Bababulo Utara",
    "alias": "Desa Bababulo Utara, UTARA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 18,
    "kodeKec": "760502",
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "kodeDesa": "7605022010",
    "desa": "Buttu Pamboang",
    "alias": "Desa Buttu Pamboang, PAMBOANG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 19,
    "kodeKec": "760502",
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "kodeDesa": "7605022011",
    "desa": "Banua Adolang",
    "alias": "Desa Banua Adolang, BANUA ADOLANG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 20,
    "kodeKec": "760502",
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "kodeDesa": "7605022012",
    "desa": "Adolang Dhua",
    "alias": "Desa Adolang Dhua, DHUA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 21,
    "kodeKec": "760502",
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "kodeDesa": "7605022013",
    "desa": "Tinambung",
    "alias": "Desa Tinambung, TINAMBUNG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 22,
    "kodeKec": "760502",
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "kodeDesa": "7605022014",
    "desa": "Pesuloang",
    "alias": "Desa Pesuloang, PESULOANG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 23,
    "kodeKec": "760502",
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "kodeDesa": "7605022015",
    "desa": "Balombong",
    "alias": "Desa Balombong, BALOMBONG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 24,
    "kodeKec": "760503",
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "kodeDesa": "7605031001",
    "desa": "Mosso",
    "alias": "Kel. Mosso, MOSSO",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 25,
    "kodeKec": "760503",
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "kodeDesa": "7605031002",
    "desa": "Mosso Dhua",
    "alias": "Kel. Mosso Dhua, DHUA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 26,
    "kodeKec": "760503",
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "kodeDesa": "7605032004",
    "desa": "Totolisi Sendana",
    "alias": "Desa Totolisi Sendana, SENDANA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 27,
    "kodeKec": "760503",
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "kodeDesa": "7605032007",
    "desa": "Tallubanua",
    "alias": "Desa Tallubanua, TALLUBANUA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 28,
    "kodeKec": "760503",
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "kodeDesa": "7605032015",
    "desa": "Lalatedzong",
    "alias": "Desa Lalatedzong, LALATEDZONG, Lalatedong, Desa Lalatedong, LALATEDONG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 29,
    "kodeKec": "760503",
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "kodeDesa": "7605032016",
    "desa": "Binanga",
    "alias": "Desa Binanga, BINANGA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 30,
    "kodeKec": "760503",
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "kodeDesa": "7605032017",
    "desa": "Puttada",
    "alias": "Desa Puttada, PUTTADA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 31,
    "kodeKec": "760503",
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "kodeDesa": "7605032018",
    "desa": "Paminggalan",
    "alias": "Desa Paminggalan, PAMINGGALAN",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 32,
    "kodeKec": "760503",
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "kodeDesa": "7605032019",
    "desa": "Leppangang",
    "alias": "Desa Leppangang, LEPPANGANG, Leppangan, Desa Leppangan, LEPPANGAN",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 33,
    "kodeKec": "760503",
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "kodeDesa": "7605032020",
    "desa": "Pundau",
    "alias": "Desa Pundau, PUNDAU",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 34,
    "kodeKec": "760503",
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "kodeDesa": "7605032021",
    "desa": "Sendana",
    "alias": "Desa Sendana, SENDANA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 35,
    "kodeKec": "760503",
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "kodeDesa": "7605032022",
    "desa": "Banua Sendana",
    "alias": "Desa Banua Sendana, SENDANA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 36,
    "kodeKec": "760503",
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "kodeDesa": "7605032023",
    "desa": "Tallubanua Utara",
    "alias": "Desa Tallubanua Utara, UTARA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 37,
    "kodeKec": "760503",
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "kodeDesa": "7605032024",
    "desa": "Limboro Rambu-Rambu",
    "alias": "Desa Limboro Rambu Rambu, RAMBU",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 38,
    "kodeKec": "760503",
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "kodeDesa": "7605032025",
    "desa": "Limbua",
    "alias": "Desa Limbua, LIMBUA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 39,
    "kodeKec": "760503",
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "kodeDesa": "7605032026",
    "desa": "Bukit Samang",
    "alias": "Desa Bukit Samang, SAMANG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 40,
    "kodeKec": "760504",
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "kodeDesa": "7605041001",
    "desa": "Malunda",
    "alias": "Kel. Malunda, MALUNDA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 41,
    "kodeKec": "760504",
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "kodeDesa": "7605041015",
    "desa": "Lamungang Batu",
    "alias": "Kel. Lamungang Batu, BATU",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 42,
    "kodeKec": "760504",
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "kodeDesa": "7605042002",
    "desa": "Bambangan",
    "alias": "Desa Bambangan, BAMBANGAN",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 43,
    "kodeKec": "760504",
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "kodeDesa": "7605042004",
    "desa": "Lombang",
    "alias": "Desa Lombang, LOMBANG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 44,
    "kodeKec": "760504",
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "kodeDesa": "7605042005",
    "desa": "Lombong",
    "alias": "Desa Lombong, LOMBONG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 45,
    "kodeKec": "760504",
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "kodeDesa": "7605042006",
    "desa": "Mekkatta",
    "alias": "Desa Mekkatta, MEKKATTA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 46,
    "kodeKec": "760504",
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "kodeDesa": "7605042010",
    "desa": "Maliaya",
    "alias": "Desa Maliaya, MALIAYA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 47,
    "kodeKec": "760504",
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "kodeDesa": "7605042011",
    "desa": "Lombang Timur",
    "alias": "Desa Lombang Timur, TIMUR",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 48,
    "kodeKec": "760504",
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "kodeDesa": "7605042012",
    "desa": "Salutahongan",
    "alias": "Desa Salutahongan, SALUTAHONGAN",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 49,
    "kodeKec": "760504",
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "kodeDesa": "7605042013",
    "desa": "Lombong Timur",
    "alias": "Desa Lombong Timur, TIMUR",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 50,
    "kodeKec": "760504",
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "kodeDesa": "7605042014",
    "desa": "Mekkatta Selatan",
    "alias": "Desa Mekkatta Selatan, SELATAN",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 51,
    "kodeKec": "760504",
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "kodeDesa": "7605042016",
    "desa": "Kayuangin",
    "alias": "Desa Kayuangin, KAYUANGIN",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 52,
    "kodeKec": "760505",
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "kodeDesa": "7605052001",
    "desa": "Kabiraan",
    "alias": "Desa Kabiraan, KABIRAAN",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 53,
    "kodeKec": "760505",
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "kodeDesa": "7605052003",
    "desa": "Tandeallo",
    "alias": "Desa Tandeallo, TANDEALLO",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 54,
    "kodeKec": "760505",
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "kodeDesa": "7605052004",
    "desa": "Ulumanda",
    "alias": "Desa Ulumanda, ULUMANDA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 55,
    "kodeKec": "760505",
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "kodeDesa": "7605052006",
    "desa": "Popenga",
    "alias": "Desa Popenga, POPENGA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 56,
    "kodeKec": "760505",
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "kodeDesa": "7605052008",
    "desa": "Panggalo",
    "alias": "Desa Panggalo, PANGGALO",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 57,
    "kodeKec": "760505",
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Salutambung",
    "kodeDesa": "7605052002",
    "desa": "Sambabo",
    "alias": "Desa Sambabo, SAMBABO",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 58,
    "kodeKec": "760505",
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Salutambung",
    "kodeDesa": "7605052005",
    "desa": "Salutambung",
    "alias": "Desa Salutambung, SALUTAMBUNG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 59,
    "kodeKec": "760505",
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Salutambung",
    "kodeDesa": "7605052007",
    "desa": "Sulai",
    "alias": "Desa Sulai, SULAI",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 60,
    "kodeKec": "760506",
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "kodeDesa": "7605062001",
    "desa": "Seppong",
    "alias": "Desa Seppong, SEPPONG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 61,
    "kodeKec": "760506",
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "kodeDesa": "7605062002",
    "desa": "Tammerodo",
    "alias": "Desa Tammerodo, TAMMERODO",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 62,
    "kodeKec": "760506",
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "kodeDesa": "7605062003",
    "desa": "Ulidang",
    "alias": "Desa Ulidang, ULIDANG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 63,
    "kodeKec": "760506",
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "kodeDesa": "7605062004",
    "desa": "Tallambalao",
    "alias": "Desa Tallambalao, TALLAMBALAO",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 64,
    "kodeKec": "760506",
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "kodeDesa": "7605062005",
    "desa": "Tammerodo Utara",
    "alias": "Desa Tammerodo Utara, UTARA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 65,
    "kodeKec": "760506",
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "kodeDesa": "7605062006",
    "desa": "Manyamba",
    "alias": "Desa Manyamba, MANYAMBA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 66,
    "kodeKec": "760506",
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "kodeDesa": "7605062007",
    "desa": "Awo",
    "alias": "Desa Awo, AWO",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 67,
    "kodeKec": "760507",
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "kodeDesa": "7605072001",
    "desa": "Onang",
    "alias": "Desa Onang, ONANG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 68,
    "kodeKec": "760507",
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "kodeDesa": "7605072002",
    "desa": "Tubo",
    "alias": "Desa Tubo, TUBO",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 69,
    "kodeKec": "760507",
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "kodeDesa": "7605072003",
    "desa": "Onang Utara",
    "alias": "Desa Onang Utara, UTARA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 70,
    "kodeKec": "760507",
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "kodeDesa": "7605072004",
    "desa": "Tubo Selatan",
    "alias": "Desa Tubo Selatan, SELATAN",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 71,
    "kodeKec": "760507",
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "kodeDesa": "7605072005",
    "desa": "Bonde bonde",
    "alias": "Desa Bonde bonde, BONDE",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 72,
    "kodeKec": "760507",
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "kodeDesa": "7605072006",
    "desa": "Tubo Tengah",
    "alias": "Desa Tubo Tengah, TENGAH",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 73,
    "kodeKec": "760507",
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "kodeDesa": "7605072007",
    "desa": "Tubo Poang",
    "alias": "Desa Tubo Poang, POANG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 74,
    "kodeKec": "760508",
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "kodeDesa": "7605081002",
    "desa": "Baruga",
    "alias": "Kel. Baruga, BARUGA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 75,
    "kodeKec": "760508",
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "kodeDesa": "7605081003",
    "desa": "Baruga Dhua",
    "alias": "Kel. Baruga Dhua, DHUA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 76,
    "kodeKec": "760508",
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "kodeDesa": "7605081004",
    "desa": "Labuang",
    "alias": "Kel. Labuang, LABUANG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 77,
    "kodeKec": "760508",
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "kodeDesa": "7605081005",
    "desa": "Tande",
    "alias": "Kel. Tande, TANDE",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 78,
    "kodeKec": "760508",
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "kodeDesa": "7605082009",
    "desa": "Buttu Baruga",
    "alias": "Desa Buttu Baruga, BARUGA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 79,
    "kodeKec": "760508",
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "kodeDesa": "7605081001",
    "desa": "Baurung",
    "alias": "Kel. Baurung, BAURUNG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 80,
    "kodeKec": "760508",
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "kodeDesa": "7605081006",
    "desa": "Lembang",
    "alias": "Kel. Lembang, LEMBANG",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 81,
    "kodeKec": "760508",
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "kodeDesa": "7605081007",
    "desa": "Labuang Utara",
    "alias": "Kel. Labuang Utara, UTARA",
    "targetRuta": 0,
    "targetInd": 0
  },
  {
    "no": 82,
    "kodeKec": "760508",
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "kodeDesa": "7605081008",
    "desa": "Tande Timur",
    "alias": "Kel. Tande Timur, TIMUR",
    "targetRuta": 0,
    "targetInd": 0
  }
];

// Referensi lengkap Lingkungan/Dusun -> array Desa/Kelurahan yang sah (mendukung nama dusun yang dipakai di >1 desa)
const DUSUN_WILAYAH_REF = {
  "DETENG-DETENG": [
    {
      "desa": "Totoli",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "MANGGE": [
    {
      "desa": "Totoli",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "MOLOKU": [
    {
      "desa": "Totoli",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "KALASA": [
    {
      "desa": "Totoli",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "PASSARANG": [
    {
      "desa": "Totoli",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "PASSARANG SELATAN": [
    {
      "desa": "Totoli",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "RANGAS BARAT": [
    {
      "desa": "Rangas",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "RANGAS PA'BESOANG": [
    {
      "desa": "Rangas",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "RANGAS TAMMALASSU": [
    {
      "desa": "Rangas",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "RANGAS TIMUR": [
    {
      "desa": "Rangas",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "CAMBA": [
    {
      "desa": "Baru",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "GARO'GO": [
    {
      "desa": "Baru",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "TEPPO": [
    {
      "desa": "Baru",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "GARO'GO SELATAN": [
    {
      "desa": "Baru",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "TEPPO BARAT": [
    {
      "desa": "Baru",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "CAMBA UTARA": [
    {
      "desa": "Baru",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "BATTAYANG": [
    {
      "desa": "Banggae",
      "puskesmas": "PKM Banggae I",
      "kecamatan": "Banggae"
    }
  ],
  "SALEPPA": [
    {
      "desa": "Banggae",
      "puskesmas": "PKM Banggae I",
      "kecamatan": "Banggae"
    },
    {
      "desa": "Bababulo Utara",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "PAKKOLA": [
    {
      "desa": "Banggae",
      "puskesmas": "PKM Banggae I",
      "kecamatan": "Banggae"
    }
  ],
  "COPALA": [
    {
      "desa": "Banggae",
      "puskesmas": "PKM Banggae I",
      "kecamatan": "Banggae"
    }
  ],
  "GALUNG SELATAN": [
    {
      "desa": "Galung",
      "puskesmas": "PKM Banggae I",
      "kecamatan": "Banggae"
    }
  ],
  "GALUNG TENGAH": [
    {
      "desa": "Galung",
      "puskesmas": "PKM Banggae I",
      "kecamatan": "Banggae"
    }
  ],
  "GALUNG UTARA": [
    {
      "desa": "Galung",
      "puskesmas": "PKM Banggae I",
      "kecamatan": "Banggae"
    }
  ],
  "GALUNG BARAT": [
    {
      "desa": "Galung",
      "puskesmas": "PKM Banggae I",
      "kecamatan": "Banggae"
    }
  ],
  "PANGALI-ALI": [
    {
      "desa": "Pangali Ali",
      "puskesmas": "PKM Banggae I",
      "kecamatan": "Banggae"
    }
  ],
  "CILALLANG": [
    {
      "desa": "Pangali Ali",
      "puskesmas": "PKM Banggae I",
      "kecamatan": "Banggae"
    }
  ],
  "TIMBO-TIMBO": [
    {
      "desa": "Pangali Ali",
      "puskesmas": "PKM Banggae I",
      "kecamatan": "Banggae"
    }
  ],
  "SALABOSE": [
    {
      "desa": "Pangali Ali",
      "puskesmas": "PKM Banggae I",
      "kecamatan": "Banggae"
    }
  ],
  "RUSUNG": [
    {
      "desa": "Pangali Ali",
      "puskesmas": "PKM Banggae I",
      "kecamatan": "Banggae"
    }
  ],
  "PA'LEO": [
    {
      "desa": "Pangali Ali",
      "puskesmas": "PKM Banggae I",
      "kecamatan": "Banggae"
    }
  ],
  "PA'LEO TOBANDAK": [
    {
      "desa": "Pangali Ali",
      "puskesmas": "PKM Banggae I",
      "kecamatan": "Banggae"
    }
  ],
  "PANGALLO": [
    {
      "desa": "Pangali Ali",
      "puskesmas": "PKM Banggae I",
      "kecamatan": "Banggae"
    }
  ],
  "TANANGAN": [
    {
      "desa": "Pangali Ali",
      "puskesmas": "PKM Banggae I",
      "kecamatan": "Banggae"
    }
  ],
  "TANANGAN BARAT": [
    {
      "desa": "Pangali Ali",
      "puskesmas": "PKM Banggae I",
      "kecamatan": "Banggae"
    }
  ],
  "PALIPI LAMBE": [
    {
      "desa": "Palipi Soreang",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "PALIPI KANAPPE": [
    {
      "desa": "Palipi Soreang",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "LABU-LABUANG": [
    {
      "desa": "Palipi Soreang",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "ALINDUANG": [
    {
      "desa": "Palipi Soreang",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "BATU-BATU": [
    {
      "desa": "Palipi Soreang",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "PAMBO'BORANG": [
    {
      "desa": "Pamboborang",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "PAMBO'BORANG SELATAN": [
    {
      "desa": "Pamboborang",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "KONJA": [
    {
      "desa": "Pamboborang",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "GALUNG PA'ARA": [
    {
      "desa": "Pamboborang",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "GALUNG PA'ARA SELATAN": [
    {
      "desa": "Pamboborang",
      "puskesmas": "PKM Totoli",
      "kecamatan": "Banggae"
    }
  ],
  "BAURUNG": [
    {
      "desa": "Baurung",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    }
  ],
  "TAMO": [
    {
      "desa": "Baurung",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    }
  ],
  "PANGALE": [
    {
      "desa": "Baurung",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    }
  ],
  "LEPPE": [
    {
      "desa": "Baurung",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    }
  ],
  "TAMO DHUA": [
    {
      "desa": "Baurung",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    }
  ],
  "BARANE DHUA": [
    {
      "desa": "Baurung",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    }
  ],
  "LEPPE BARAT": [
    {
      "desa": "Lembang",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    }
  ],
  "LEMBANG": [
    {
      "desa": "Lembang",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    },
    {
      "desa": "Baruga Dhua",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    },
    {
      "desa": "Limbua",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "LEMBANG DHUA": [
    {
      "desa": "Lembang",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    }
  ],
  "BARANE": [
    {
      "desa": "Lembang",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    }
  ],
  "LABUANG": [
    {
      "desa": "Labuang",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    },
    {
      "desa": "Mosso",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    },
    {
      "desa": "Ulidang",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "BINANGA": [
    {
      "desa": "Labuang",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    },
    {
      "desa": "Binanga",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "TANJUNG BATU BARAT": [
    {
      "desa": "Labuang",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    }
  ],
  "TANJUNG BATU TIMUR": [
    {
      "desa": "Labuang",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    }
  ],
  "TANGNGA-TANGNGA": [
    {
      "desa": "Labuang",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    }
  ],
  "PARAPPE": [
    {
      "desa": "Labuang",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    },
    {
      "desa": "Sirindu",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "PAPPOTA": [
    {
      "desa": "Labuang Utara",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    }
  ],
  "TULU INDUK": [
    {
      "desa": "Labuang Utara",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    }
  ],
  "LIPU": [
    {
      "desa": "Labuang Utara",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    }
  ],
  "TUNDA": [
    {
      "desa": "Labuang Utara",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    }
  ],
  "LAYONGA": [
    {
      "desa": "Labuang Utara",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    }
  ],
  "KAMP. BARU": [
    {
      "desa": "Labuang Utara",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    },
    {
      "desa": "Lombang Timur",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    },
    {
      "desa": "Kabiraan",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "PURRAU": [
    {
      "desa": "Tande",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    }
  ],
  "AYULITA": [
    {
      "desa": "Tande",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    }
  ],
  "BUTTU": [
    {
      "desa": "Tande",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    }
  ],
  "LIMBORO TIMUR": [
    {
      "desa": "Tande",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    }
  ],
  "LIMBORO BARAT": [
    {
      "desa": "Tande",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    }
  ],
  "BUTTU SAMANG": [
    {
      "desa": "Tande Timur",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    }
  ],
  "KALOLI": [
    {
      "desa": "Tande Timur",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    }
  ],
  "SALABULO": [
    {
      "desa": "Tande Timur",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    }
  ],
  "LUTANG": [
    {
      "desa": "Tande Timur",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    }
  ],
  "TALUMUNG": [
    {
      "desa": "Tande Timur",
      "puskesmas": "PKM Lembang",
      "kecamatan": "Banggae Timur"
    }
  ],
  "BARUGA": [
    {
      "desa": "Baruga",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    }
  ],
  "SIMULU": [
    {
      "desa": "Baruga",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    }
  ],
  "TANETE": [
    {
      "desa": "Baruga",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    },
    {
      "desa": "Popenga",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "BARUGA BARAT": [
    {
      "desa": "Baruga",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    }
  ],
  "SEGERI": [
    {
      "desa": "Baruga Dhua",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    }
  ],
  "PUAWANG": [
    {
      "desa": "Baruga Dhua",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    }
  ],
  "SONDONG": [
    {
      "desa": "Baruga Dhua",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    }
  ],
  "TADHALO": [
    {
      "desa": "Buttu Baruga",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    }
  ],
  "BUNGA": [
    {
      "desa": "Buttu Baruga",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    }
  ],
  "BUTTU LEMO": [
    {
      "desa": "Buttu Baruga",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    }
  ],
  "SIBUNOANG": [
    {
      "desa": "Buttu Baruga",
      "puskesmas": "PKM Banggae II",
      "kecamatan": "Banggae Timur"
    }
  ],
  "TADUANG": [
    {
      "desa": "Lalampanua",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "GALUNG-GALUNG": [
    {
      "desa": "Lalampanua",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "BULU TUPANG": [
    {
      "desa": "Lalampanua",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "SALEWANG": [
    {
      "desa": "Sirindu",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "SIRINDU": [
    {
      "desa": "Sirindu",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "AMBAWE": [
    {
      "desa": "Sirindu",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "UDZUANG": [
    {
      "desa": "Sirindu",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "PESSAPOANG TENGAH": [
    {
      "desa": "Adolang",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "PESSAPOANG TIMUR": [
    {
      "desa": "Adolang",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "RAWANG": [
    {
      "desa": "Adolang",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    },
    {
      "desa": "Bababulo",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "PESAPOANG BARAT": [
    {
      "desa": "Adolang Dhua",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "SIIYANG": [
    {
      "desa": "Adolang Dhua",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "PANAWAR": [
    {
      "desa": "Adolang Dhua",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "BABABULO": [
    {
      "desa": "Bababulo",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "BONDE TALAWANG": [
    {
      "desa": "Bababulo",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "PORENDEANG": [
    {
      "desa": "Bababulo",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "BUYUNG": [
    {
      "desa": "Bababulo Utara",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "KAWERO": [
    {
      "desa": "Bababulo Utara",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "KP. BARU": [
    {
      "desa": "Bababulo Utara",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    },
    {
      "desa": "Bonde Utara",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    },
    {
      "desa": "Paminggalan",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "LUAOR": [
    {
      "desa": "Bonde",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "SOPPENG JAWA": [
    {
      "desa": "Bonde",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "TAPPA BANUA": [
    {
      "desa": "Bonde",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "REA-REA": [
    {
      "desa": "Bonde Utara",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "BONDE-BONDE": [
    {
      "desa": "Bonde Utara",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    },
    {
      "desa": "Bonde bonde",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "BUTUNGAN": [
    {
      "desa": "Bonde Utara",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "TIMBO GADING": [
    {
      "desa": "Betteng",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "TIMBO GADING UTARA": [
    {
      "desa": "Betteng",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "GALUNG": [
    {
      "desa": "Betteng",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "RATTE": [
    {
      "desa": "Banua Adolang",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    },
    {
      "desa": "Sendana",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "ADOLANG": [
    {
      "desa": "Banua Adolang",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "BELIA": [
    {
      "desa": "Banua Adolang",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "SIMBANG": [
    {
      "desa": "Simbang",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "LAMARU": [
    {
      "desa": "Simbang",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "PALLARANGAN": [
    {
      "desa": "Simbang",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "PU'ARE": [
    {
      "desa": "Buttu Pamboang",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "PARALLITANG": [
    {
      "desa": "Buttu Pamboang",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "PU'ARE TIMUR": [
    {
      "desa": "Buttu Pamboang",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "RATTE APAS": [
    {
      "desa": "Buttu Pamboang",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "LEBA": [
    {
      "desa": "Pesuloang",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "PESULOANG": [
    {
      "desa": "Pesuloang",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "ULU BALOMBONG": [
    {
      "desa": "Balombong",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "BALOMBONG UTARA": [
    {
      "desa": "Balombong",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "BALOMBONG SELATAN": [
    {
      "desa": "Balombong",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "TINAMBUNG": [
    {
      "desa": "Tinambung",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "SAPPU": [
    {
      "desa": "Tinambung",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "LATTIGI": [
    {
      "desa": "Tinambung",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "KAIDA": [
    {
      "desa": "Tinambung",
      "puskesmas": "PKM Pamboang",
      "kecamatan": "Pamboang"
    }
  ],
  "SOMBA SELATAN": [
    {
      "desa": "Mosso",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "SOMBA UTARA": [
    {
      "desa": "Mosso",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "SOMBA TIMUR": [
    {
      "desa": "Mosso",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "SOMBA TENGGARA": [
    {
      "desa": "Mosso",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "MOSSO": [
    {
      "desa": "Mosso Dhua",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    },
    {
      "desa": "Lombong Timur",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "PUMBALLAR": [
    {
      "desa": "Mosso Dhua",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "APOLEANG SELATAN": [
    {
      "desa": "Mosso Dhua",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "APOLEANG UTARA": [
    {
      "desa": "Mosso Dhua",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "MALAYU": [
    {
      "desa": "Mosso Dhua",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "TAMMALUPU": [
    {
      "desa": "Mosso Dhua",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "MANDALLE": [
    {
      "desa": "Mosso Dhua",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "KAMPUNG LELE": [
    {
      "desa": "Mosso Dhua",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "PALIPI": [
    {
      "desa": "Sendana",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "PALIPI UTARA": [
    {
      "desa": "Sendana",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "PALIPI SELATAN": [
    {
      "desa": "Sendana",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "PODANG": [
    {
      "desa": "Banua Sendana",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "PODANG SELATAN": [
    {
      "desa": "Banua Sendana",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "BANUA UTARA": [
    {
      "desa": "Banua Sendana",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "BANUA SELATAN": [
    {
      "desa": "Banua Sendana",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "TOTOLISI UTARA": [
    {
      "desa": "Totolisi Sendana",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "TOTOLISI TENGAH": [
    {
      "desa": "Totolisi Sendana",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "TOTOLISI SELATAN": [
    {
      "desa": "Totolisi Sendana",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "TOTOLISI": [
    {
      "desa": "Totolisi Sendana",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "PUTTADA": [
    {
      "desa": "Puttada",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "PUTTADA SELATAN": [
    {
      "desa": "Puttada",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "PUTTADA UTARA": [
    {
      "desa": "Puttada",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "SENDANA": [
    {
      "desa": "Puttada",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "PAMINGGALAN": [
    {
      "desa": "Paminggalan",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "BANUA": [
    {
      "desa": "Paminggalan",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    },
    {
      "desa": "Malunda",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "PAMINGGALAN UTARA": [
    {
      "desa": "Paminggalan",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "LALATTEDONG": [
    {
      "desa": "Lalatedzong",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "TAPPA GALUNG": [
    {
      "desa": "Lalatedzong",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "TOSALAMA": [
    {
      "desa": "Lalatedzong",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "UDZUM": [
    {
      "desa": "Lalatedzong",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "HAUKKALUKU": [
    {
      "desa": "Lalatedzong",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "PUNDAU": [
    {
      "desa": "Pundau",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "PUNDAU UTARA": [
    {
      "desa": "Pundau",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "KA'NEI": [
    {
      "desa": "Pundau",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "BUTUNGANG": [
    {
      "desa": "Binanga",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "NAUNG LUYO": [
    {
      "desa": "Binanga",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "BO'DI": [
    {
      "desa": "Binanga",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "LEPPANGAN": [
    {
      "desa": "Leppangang",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "TOMARESE": [
    {
      "desa": "Leppangang",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "LEPPANGAN TIMUR": [
    {
      "desa": "Leppangang",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "TAMME'AMBE": [
    {
      "desa": "Leppangang",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "TULLU BULANG": [
    {
      "desa": "Tallubanua Utara",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "PALLA-PALLANG": [
    {
      "desa": "Tallubanua Utara",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "PARRASSANGAN": [
    {
      "desa": "Tallubanua Utara",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "LIMBORO": [
    {
      "desa": "Limboro Rambu-Rambu",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "LIMBORO UTARA": [
    {
      "desa": "Limboro Rambu-Rambu",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "PULLO'BE": [
    {
      "desa": "Limboro Rambu-Rambu",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "MAKULA": [
    {
      "desa": "Limboro Rambu-Rambu",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    },
    {
      "desa": "Ulumanda",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "LAKKA'DING": [
    {
      "desa": "Limbua",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "TINGGAS": [
    {
      "desa": "Limbua",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "TINGGAS TIMUR": [
    {
      "desa": "Limbua",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "APOANG": [
    {
      "desa": "Bukit Samang",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "PASSAU": [
    {
      "desa": "Bukit Samang",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "APOANG SELATAN": [
    {
      "desa": "Bukit Samang",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "PASSAU TIMUR": [
    {
      "desa": "Bukit Samang",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "CAMBA-CAMBA": [
    {
      "desa": "Tallubanua",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "PONIANG": [
    {
      "desa": "Tallubanua",
      "puskesmas": "PKM Sendana I",
      "kecamatan": "Sendana"
    }
  ],
  "LEBA-LEBA": [
    {
      "desa": "Tammerodo Utara",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "TAMMERODO": [
    {
      "desa": "Tammerodo Utara",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "LOMBONGAN": [
    {
      "desa": "Tammerodo Utara",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "PANDENG-PANDENG": [
    {
      "desa": "Tammerodo Utara",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "MANYAMBA": [
    {
      "desa": "Manyamba",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "MANYAMBA TENGAH": [
    {
      "desa": "Manyamba",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "MANYAMBA TIMUR": [
    {
      "desa": "Manyamba",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "BUSSU": [
    {
      "desa": "Manyamba",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "KARONDONGANG": [
    {
      "desa": "Tammerodo",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "KAREMA": [
    {
      "desa": "Tammerodo",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "PELLATTOANG": [
    {
      "desa": "Tammerodo",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "PELLATTOANG UTARA": [
    {
      "desa": "Tammerodo",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "AWO'": [
    {
      "desa": "Awo",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "TIPPULU": [
    {
      "desa": "Awo",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "RATTE PADZANG": [
    {
      "desa": "Awo",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "BATU SURE": [
    {
      "desa": "Awo",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "ULIDANG": [
    {
      "desa": "Ulidang",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "WAIGAMO": [
    {
      "desa": "Ulidang",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "PETUDANG": [
    {
      "desa": "Ulidang",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "SEPPONG": [
    {
      "desa": "Seppong",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    },
    {
      "desa": "Ulumanda",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "PUNAGA": [
    {
      "desa": "Seppong",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "TALONGGA": [
    {
      "desa": "Seppong",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "PANGALEROANG": [
    {
      "desa": "Tallambalao",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "RATTE BILA": [
    {
      "desa": "Tallambalao",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "BATU SAMBUA": [
    {
      "desa": "Tallambalao",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "PA'DANGANG": [
    {
      "desa": "Tallambalao",
      "puskesmas": "PKM Tammerodo",
      "kecamatan": "Tammerodo Sendana"
    }
  ],
  "BELALANG": [
    {
      "desa": "Onang Utara",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "ONANG": [
    {
      "desa": "Onang Utara",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "RAWANG-RAWANG": [
    {
      "desa": "Bonde bonde",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "SUMAKUYU": [
    {
      "desa": "Onang",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "BATU TAKU": [
    {
      "desa": "Onang",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "PARA'BAYA": [
    {
      "desa": "Onang",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "BATANGLOPI": [
    {
      "desa": "Onang",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "KULASI": [
    {
      "desa": "Tubo",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "TARAWEKI": [
    {
      "desa": "Tubo",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "SALUBULO": [
    {
      "desa": "Tubo",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "TARUPA": [
    {
      "desa": "Tubo",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "TUBO": [
    {
      "desa": "Tubo Poang",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "TUBO DALAM": [
    {
      "desa": "Tubo Poang",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "TUBO MASIGI": [
    {
      "desa": "Tubo Poang",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "TUBO MASIGI DHUA": [
    {
      "desa": "Tubo Poang",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "BATURORO": [
    {
      "desa": "Tubo Selatan",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "PATTALASANG": [
    {
      "desa": "Tubo Selatan",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "TANGGA-TANGGA": [
    {
      "desa": "Tubo Selatan",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "LEMBANG BATURORO": [
    {
      "desa": "Tubo Selatan",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "TATAKKO": [
    {
      "desa": "Tubo Tengah",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "LOMBO'NA": [
    {
      "desa": "Tubo Tengah",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "LOMBO'NA SELATAN": [
    {
      "desa": "Tubo Tengah",
      "puskesmas": "PKM Sendana II",
      "kecamatan": "Tubo Sendana"
    }
  ],
  "MALUNDA": [
    {
      "desa": "Malunda",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "SASENDE": [
    {
      "desa": "Malunda",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "PAO-PAO": [
    {
      "desa": "Lamungang Batu",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "KAYU COLO": [
    {
      "desa": "Lamungang Batu",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "KALORANG": [
    {
      "desa": "Lamungang Batu",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "TABULANG-BULANG": [
    {
      "desa": "Lamungang Batu",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "TAMMAENDE": [
    {
      "desa": "Lamungang Batu",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "ULULOMBANG": [
    {
      "desa": "Lombang Timur",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "PASSORONGANG": [
    {
      "desa": "Lombang Timur",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "SALUTAKKANG": [
    {
      "desa": "Lombang Timur",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "PEBULAHANGANG": [
    {
      "desa": "Lombang Timur",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "SEPANG SOSIAL": [
    {
      "desa": "Lombang Timur",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "PANAPPO": [
    {
      "desa": "Lombang Timur",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "LOMBANG": [
    {
      "desa": "Lombang",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "BEROANGING": [
    {
      "desa": "Lombang",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "TAKAPA": [
    {
      "desa": "Lombang",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "LOMBONG": [
    {
      "desa": "Lombong",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "DEKING": [
    {
      "desa": "Lombong",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "TOPPO": [
    {
      "desa": "Lombong",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "MOSSO BARAT": [
    {
      "desa": "Lombong Timur",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "KARA'LEMBANG": [
    {
      "desa": "Lombong Timur",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "KARA'LEMBANG BARAT": [
    {
      "desa": "Lombong Timur",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "BAMBANGAN": [
    {
      "desa": "Bambangan",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "LEMO": [
    {
      "desa": "Bambangan",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "RATTEPUNAGA": [
    {
      "desa": "Bambangan",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "TABOLO": [
    {
      "desa": "Bambangan",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "BATUSUSUN": [
    {
      "desa": "Bambangan",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "SALTAHONGAN": [
    {
      "desa": "Salutahongan",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "RATTELIMBONG": [
    {
      "desa": "Salutahongan",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "SALURINDU": [
    {
      "desa": "Salutahongan",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "SALUBIRU": [
    {
      "desa": "Salutahongan",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "TANISI": [
    {
      "desa": "Mekkatta Selatan",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "TANISI SELATAN": [
    {
      "desa": "Mekkatta Selatan",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "PAGA'": [
    {
      "desa": "Mekkatta Selatan",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "MALATEWA": [
    {
      "desa": "Mekkatta Selatan",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "MEKATTA": [
    {
      "desa": "Mekkatta",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "AHOLEANG": [
    {
      "desa": "Mekkatta",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "SAMALIO": [
    {
      "desa": "Mekkatta",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "SAMALIO UTARA": [
    {
      "desa": "Mekkatta",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "BAWAPPU": [
    {
      "desa": "Mekkatta",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "ALLE-ALLE": [
    {
      "desa": "Mekkatta",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "TAMAINDUNG": [
    {
      "desa": "Mekkatta",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "MALIAYA": [
    {
      "desa": "Maliaya",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "JOLENG MEA": [
    {
      "desa": "Maliaya",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "KAYU ANGIN": [
    {
      "desa": "Kayuangin",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "PETTABEANG": [
    {
      "desa": "Kayuangin",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "PETTABEANG TIMUR": [
    {
      "desa": "Kayuangin",
      "puskesmas": "PKM Malunda",
      "kecamatan": "Malunda"
    }
  ],
  "LEMO-LEMO": [
    {
      "desa": "Ulumanda",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "KALAUSU": [
    {
      "desa": "Ulumanda",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "TAMMAJANNANG": [
    {
      "desa": "Ulumanda",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "KALO'BANG": [
    {
      "desa": "Ulumanda",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "SAMBABO": [
    {
      "desa": "Sambabo",
      "puskesmas": "PKM Salutambung",
      "kecamatan": "Ulumanda"
    }
  ],
  "RURA": [
    {
      "desa": "Sambabo",
      "puskesmas": "PKM Salutambung",
      "kecamatan": "Ulumanda"
    }
  ],
  "SAMBABO UTARA": [
    {
      "desa": "Sambabo",
      "puskesmas": "PKM Salutambung",
      "kecamatan": "Ulumanda"
    }
  ],
  "KATUMBANGAN": [
    {
      "desa": "Sambabo",
      "puskesmas": "PKM Salutambung",
      "kecamatan": "Ulumanda"
    }
  ],
  "SALUTAMBUNG": [
    {
      "desa": "Salutambung",
      "puskesmas": "PKM Salutambung",
      "kecamatan": "Ulumanda"
    }
  ],
  "LIBA'": [
    {
      "desa": "Salutambung",
      "puskesmas": "PKM Salutambung",
      "kecamatan": "Ulumanda"
    }
  ],
  "MASIGI": [
    {
      "desa": "Salutambung",
      "puskesmas": "PKM Salutambung",
      "kecamatan": "Ulumanda"
    }
  ],
  "TATIBAJO": [
    {
      "desa": "Salutambung",
      "puskesmas": "PKM Salutambung",
      "kecamatan": "Ulumanda"
    }
  ],
  "SAMBALAGIA": [
    {
      "desa": "Salutambung",
      "puskesmas": "PKM Salutambung",
      "kecamatan": "Ulumanda"
    }
  ],
  "SULAI": [
    {
      "desa": "Sulai",
      "puskesmas": "PKM Salutambung",
      "kecamatan": "Ulumanda"
    }
  ],
  "SULAI SELATAN": [
    {
      "desa": "Sulai",
      "puskesmas": "PKM Salutambung",
      "kecamatan": "Ulumanda"
    }
  ],
  "BATULOLONG": [
    {
      "desa": "Sulai",
      "puskesmas": "PKM Salutambung",
      "kecamatan": "Ulumanda"
    }
  ],
  "PARIHUANG": [
    {
      "desa": "Sulai",
      "puskesmas": "PKM Salutambung",
      "kecamatan": "Ulumanda"
    }
  ],
  "KABIRAAN": [
    {
      "desa": "Kabiraan",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "TAMALONANG": [
    {
      "desa": "Kabiraan",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "TAMMERIMBI": [
    {
      "desa": "Kabiraan",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "SALOPAONDO": [
    {
      "desa": "Kabiraan",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "POPENGA": [
    {
      "desa": "Popenga",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "PEBARUGAAN": [
    {
      "desa": "Popenga",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "BATANNATO": [
    {
      "desa": "Popenga",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "UREKANG": [
    {
      "desa": "Popenga",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "PULLAO": [
    {
      "desa": "Popenga",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "BA'BALOMBI": [
    {
      "desa": "Popenga",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "KOLEHALANG": [
    {
      "desa": "Panggalo",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "TASAMBULANG": [
    {
      "desa": "Panggalo",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "UDUNG LEMO": [
    {
      "desa": "Panggalo",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "PANGGALO": [
    {
      "desa": "Panggalo",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "PAKU": [
    {
      "desa": "Tandeallo",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "TAUKANG": [
    {
      "desa": "Tandeallo",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "LOMBE": [
    {
      "desa": "Tandeallo",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ],
  "SALULEMO": [
    {
      "desa": "Tandeallo",
      "puskesmas": "PKM Ulumanda",
      "kecamatan": "Ulumanda"
    }
  ]
};

// Tabel lengkap 344 Lingkungan/Dusun unik untuk kebutuhan dropdown / autocomplete / rekap
const DEFAULT_DUSUN_MASTER = [
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Totoli",
    "dusun": "Deteng-Deteng",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Totoli",
    "dusun": "Mangge",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Totoli",
    "dusun": "Moloku",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Totoli",
    "dusun": "Kalasa",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Totoli",
    "dusun": "Passarang",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Totoli",
    "dusun": "Passarang Selatan",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Rangas",
    "dusun": "Rangas Barat",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Rangas",
    "dusun": "Rangas Pa'besoang",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Rangas",
    "dusun": "Rangas Tammalassu",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Rangas",
    "dusun": "Rangas Timur",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Baru",
    "dusun": "Camba",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Baru",
    "dusun": "Garo'go",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Baru",
    "dusun": "Teppo",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Baru",
    "dusun": "Garo'go Selatan",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Baru",
    "dusun": "Teppo Barat",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Baru",
    "dusun": "Camba Utara",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "desa": "Banggae",
    "dusun": "Battayang",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "desa": "Banggae",
    "dusun": "Saleppa",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "desa": "Banggae",
    "dusun": "Pakkola",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "desa": "Banggae",
    "dusun": "Copala",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "desa": "Galung",
    "dusun": "Galung Selatan",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "desa": "Galung",
    "dusun": "Galung Tengah",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "desa": "Galung",
    "dusun": "Galung Utara",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "desa": "Galung",
    "dusun": "Galung Barat",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "desa": "Pangali Ali",
    "dusun": "Pangali-Ali",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "desa": "Pangali Ali",
    "dusun": "Cilallang",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "desa": "Pangali Ali",
    "dusun": "Timbo-Timbo",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "desa": "Pangali Ali",
    "dusun": "Salabose",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "desa": "Pangali Ali",
    "dusun": "Rusung",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "desa": "Pangali Ali",
    "dusun": "Pa'leo",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "desa": "Pangali Ali",
    "dusun": "Pa'leo Tobandak",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "desa": "Pangali Ali",
    "dusun": "Pangallo",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "desa": "Pangali Ali",
    "dusun": "Tanangan",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Banggae I",
    "desa": "Pangali Ali",
    "dusun": "Tanangan Barat",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Palipi Soreang",
    "dusun": "Palipi Lambe",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Palipi Soreang",
    "dusun": "Palipi Kanappe",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Palipi Soreang",
    "dusun": "Labu-Labuang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Palipi Soreang",
    "dusun": "Alinduang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Palipi Soreang",
    "dusun": "Batu-Batu",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Pamboborang",
    "dusun": "Pambo'borang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Pamboborang",
    "dusun": "Pambo'borang Selatan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Pamboborang",
    "dusun": "Konja",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Pamboborang",
    "dusun": "Galung Pa'ara",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Banggae",
    "puskesmas": "PKM Totoli",
    "desa": "Pamboborang",
    "dusun": "Galung Pa'ara Selatan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Baurung",
    "dusun": "Baurung",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Baurung",
    "dusun": "Tamo",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Baurung",
    "dusun": "Pangale",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Baurung",
    "dusun": "Leppe",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Baurung",
    "dusun": "Tamo Dhua",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Baurung",
    "dusun": "Barane Dhua",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Lembang",
    "dusun": "Leppe Barat",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Lembang",
    "dusun": "Lembang",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Lembang",
    "dusun": "Lembang Dhua",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Lembang",
    "dusun": "Barane",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Labuang",
    "dusun": "Labuang",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Labuang",
    "dusun": "Binanga",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Labuang",
    "dusun": "Tanjung Batu Barat",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Labuang",
    "dusun": "Tanjung Batu Timur",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Labuang",
    "dusun": "Tangnga-Tangnga",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Labuang",
    "dusun": "Parappe",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Labuang Utara",
    "dusun": "Pappota",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Labuang Utara",
    "dusun": "Tulu Induk",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Labuang Utara",
    "dusun": "Lipu",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Labuang Utara",
    "dusun": "Tunda",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Labuang Utara",
    "dusun": "Layonga",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Labuang Utara",
    "dusun": "Kamp. Baru",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Tande",
    "dusun": "Purrau",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Tande",
    "dusun": "Ayulita",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Tande",
    "dusun": "Buttu",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Tande",
    "dusun": "Limboro Timur",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Tande",
    "dusun": "Limboro Barat",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Tande Timur",
    "dusun": "Buttu Samang",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Tande Timur",
    "dusun": "Kaloli",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Tande Timur",
    "dusun": "Salabulo",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Tande Timur",
    "dusun": "Lutang",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Lembang",
    "desa": "Tande Timur",
    "dusun": "Talumung",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Baruga",
    "dusun": "Baruga",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Baruga",
    "dusun": "Simulu",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Baruga",
    "dusun": "Tanete",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Baruga",
    "dusun": "Baruga Barat",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Baruga Dhua",
    "dusun": "Segeri",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Baruga Dhua",
    "dusun": "Puawang",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Baruga Dhua",
    "dusun": "Sondong",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Baruga Dhua",
    "dusun": "Lembang",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Buttu Baruga",
    "dusun": "Tadhalo",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Buttu Baruga",
    "dusun": "Bunga",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Buttu Baruga",
    "dusun": "Buttu Lemo",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Banggae Timur",
    "puskesmas": "PKM Banggae II",
    "desa": "Buttu Baruga",
    "dusun": "Sibunoang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Lalampanua",
    "dusun": "Taduang",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Lalampanua",
    "dusun": "Galung-Galung",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Lalampanua",
    "dusun": "Bulu Tupang",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Sirindu",
    "dusun": "Salewang",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Sirindu",
    "dusun": "Sirindu",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Sirindu",
    "dusun": "Ambawe",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Sirindu",
    "dusun": "Parappe",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Sirindu",
    "dusun": "Udzuang",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Adolang",
    "dusun": "Pessapoang Tengah",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Adolang",
    "dusun": "Pessapoang Timur",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Adolang",
    "dusun": "Rawang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Adolang Dhua",
    "dusun": "Pesapoang Barat",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Adolang Dhua",
    "dusun": "Siiyang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Adolang Dhua",
    "dusun": "Panawar",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Bababulo",
    "dusun": "Rawang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Bababulo",
    "dusun": "Bababulo",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Bababulo",
    "dusun": "Bonde Talawang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Bababulo",
    "dusun": "Porendeang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Bababulo Utara",
    "dusun": "Buyung",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Bababulo Utara",
    "dusun": "Saleppa",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Bababulo Utara",
    "dusun": "Kawero",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Bababulo Utara",
    "dusun": "Kp. Baru",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Bonde",
    "dusun": "Luaor",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Bonde",
    "dusun": "Soppeng Jawa",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Bonde",
    "dusun": "Tappa Banua",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Bonde Utara",
    "dusun": "Kp. Baru",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Bonde Utara",
    "dusun": "Rea-Rea",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Bonde Utara",
    "dusun": "Bonde-Bonde",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Bonde Utara",
    "dusun": "Butungan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Betteng",
    "dusun": "Timbo Gading",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Betteng",
    "dusun": "Timbo Gading Utara",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Betteng",
    "dusun": "Galung",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Banua Adolang",
    "dusun": "Ratte",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Banua Adolang",
    "dusun": "Adolang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Banua Adolang",
    "dusun": "Belia",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Simbang",
    "dusun": "Simbang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Simbang",
    "dusun": "Lamaru",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Simbang",
    "dusun": "Pallarangan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Buttu Pamboang",
    "dusun": "Pu'are",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Buttu Pamboang",
    "dusun": "Parallitang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Buttu Pamboang",
    "dusun": "Pu'are Timur",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Buttu Pamboang",
    "dusun": "Ratte Apas",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Pesuloang",
    "dusun": "Leba",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Pesuloang",
    "dusun": "Pesuloang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Balombong",
    "dusun": "Ulu Balombong",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Balombong",
    "dusun": "Balombong Utara",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Balombong",
    "dusun": "Balombong Selatan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Tinambung",
    "dusun": "Tinambung",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Tinambung",
    "dusun": "Sappu",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Tinambung",
    "dusun": "Lattigi",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Pamboang",
    "puskesmas": "PKM Pamboang",
    "desa": "Tinambung",
    "dusun": "Kaida",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Mosso",
    "dusun": "Somba Selatan",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Mosso",
    "dusun": "Labuang",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Mosso",
    "dusun": "Somba Utara",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Mosso",
    "dusun": "Somba Timur",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Mosso",
    "dusun": "Somba Tenggara",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Mosso Dhua",
    "dusun": "Mosso",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Mosso Dhua",
    "dusun": "Pumballar",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Mosso Dhua",
    "dusun": "Apoleang Selatan",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Mosso Dhua",
    "dusun": "Apoleang Utara",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Mosso Dhua",
    "dusun": "Malayu",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Mosso Dhua",
    "dusun": "Tammalupu",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Mosso Dhua",
    "dusun": "Mandalle",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Mosso Dhua",
    "dusun": "Kampung Lele",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Sendana",
    "dusun": "Palipi",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Sendana",
    "dusun": "Palipi Utara",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Sendana",
    "dusun": "Palipi Selatan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Sendana",
    "dusun": "Ratte",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Banua Sendana",
    "dusun": "Podang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Banua Sendana",
    "dusun": "Podang Selatan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Banua Sendana",
    "dusun": "Banua Utara",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Banua Sendana",
    "dusun": "Banua Selatan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Totolisi Sendana",
    "dusun": "Totolisi Utara",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Totolisi Sendana",
    "dusun": "Totolisi Tengah",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Totolisi Sendana",
    "dusun": "Totolisi Selatan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Totolisi Sendana",
    "dusun": "Totolisi",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Puttada",
    "dusun": "Puttada",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Puttada",
    "dusun": "Puttada Selatan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Puttada",
    "dusun": "Puttada Utara",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Puttada",
    "dusun": "Sendana",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Paminggalan",
    "dusun": "Paminggalan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Paminggalan",
    "dusun": "Kp. Baru",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Paminggalan",
    "dusun": "Banua",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Paminggalan",
    "dusun": "Paminggalan Utara",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Lalatedzong",
    "dusun": "Lalattedong",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Lalatedzong",
    "dusun": "Tappa Galung",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Lalatedzong",
    "dusun": "Tosalama",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Lalatedzong",
    "dusun": "Udzum",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Lalatedzong",
    "dusun": "Haukkaluku",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Pundau",
    "dusun": "Pundau",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Pundau",
    "dusun": "Pundau Utara",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Pundau",
    "dusun": "Ka'nei",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Binanga",
    "dusun": "Binanga",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Binanga",
    "dusun": "Butungang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Binanga",
    "dusun": "Naung Luyo",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Binanga",
    "dusun": "Bo'di",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Leppangang",
    "dusun": "Leppangan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Leppangang",
    "dusun": "Tomarese",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Leppangang",
    "dusun": "Leppangan Timur",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Leppangang",
    "dusun": "Tamme'ambe",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Tallubanua Utara",
    "dusun": "Tullu Bulang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Tallubanua Utara",
    "dusun": "Palla-pallang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Tallubanua Utara",
    "dusun": "Parrassangan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Limboro Rambu-Rambu",
    "dusun": "Limboro",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Limboro Rambu-Rambu",
    "dusun": "Limboro Utara",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Limboro Rambu-Rambu",
    "dusun": "Pullo'be",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Limboro Rambu-Rambu",
    "dusun": "Makula",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Limbua",
    "dusun": "Lakka'ding",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Limbua",
    "dusun": "Tinggas",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Limbua",
    "dusun": "Lembang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Limbua",
    "dusun": "Tinggas Timur",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Bukit Samang",
    "dusun": "Apoang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Bukit Samang",
    "dusun": "Passau",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Bukit Samang",
    "dusun": "Apoang Selatan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Bukit Samang",
    "dusun": "Passau Timur",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Tallubanua",
    "dusun": "Camba-Camba",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Sendana",
    "puskesmas": "PKM Sendana I",
    "desa": "Tallubanua",
    "dusun": "Poniang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Tammerodo Utara",
    "dusun": "Leba-leba",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Tammerodo Utara",
    "dusun": "Tammerodo",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Tammerodo Utara",
    "dusun": "Lombongan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Tammerodo Utara",
    "dusun": "Pandeng-Pandeng",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Manyamba",
    "dusun": "Manyamba",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Manyamba",
    "dusun": "Manyamba Tengah",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Manyamba",
    "dusun": "Manyamba Timur",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Manyamba",
    "dusun": "Bussu",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Tammerodo",
    "dusun": "Karondongang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Tammerodo",
    "dusun": "Karema",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Tammerodo",
    "dusun": "Pellattoang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Tammerodo",
    "dusun": "Pellattoang Utara",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Awo",
    "dusun": "Awo'",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Awo",
    "dusun": "Tippulu",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Awo",
    "dusun": "Ratte Padzang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Awo",
    "dusun": "Batu Sure",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Ulidang",
    "dusun": "Ulidang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Ulidang",
    "dusun": "Waigamo",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Ulidang",
    "dusun": "Labuang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Ulidang",
    "dusun": "Petudang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Seppong",
    "dusun": "Seppong",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Seppong",
    "dusun": "Punaga",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Seppong",
    "dusun": "Talongga",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Tallambalao",
    "dusun": "Pangaleroang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Tallambalao",
    "dusun": "Ratte Bila",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Tallambalao",
    "dusun": "Batu Sambua",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tammerodo Sendana",
    "puskesmas": "PKM Tammerodo",
    "desa": "Tallambalao",
    "dusun": "Pa'dangang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Onang Utara",
    "dusun": "Belalang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Onang Utara",
    "dusun": "Onang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Bonde bonde",
    "dusun": "Bonde-Bonde",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Bonde bonde",
    "dusun": "Rawang-Rawang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Onang",
    "dusun": "Sumakuyu",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Onang",
    "dusun": "Batu Taku",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Onang",
    "dusun": "Para'baya",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Onang",
    "dusun": "Batanglopi",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Tubo",
    "dusun": "Kulasi",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Tubo",
    "dusun": "Taraweki",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Tubo",
    "dusun": "Salubulo",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Tubo",
    "dusun": "Tarupa",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Tubo Poang",
    "dusun": "Tubo",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Tubo Poang",
    "dusun": "Tubo Dalam",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Tubo Poang",
    "dusun": "Tubo Masigi",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Tubo Poang",
    "dusun": "Tubo Masigi Dhua",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Tubo Selatan",
    "dusun": "Baturoro",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Tubo Selatan",
    "dusun": "Pattalasang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Tubo Selatan",
    "dusun": "Tangga-Tangga",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Tubo Selatan",
    "dusun": "Lembang Baturoro",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Tubo Tengah",
    "dusun": "Tatakko",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Tubo Tengah",
    "dusun": "Lombo'na",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Tubo Sendana",
    "puskesmas": "PKM Sendana II",
    "desa": "Tubo Tengah",
    "dusun": "Lombo'na Selatan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Malunda",
    "dusun": "Malunda",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Malunda",
    "dusun": "Sasende",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Malunda",
    "dusun": "Banua",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lamungang Batu",
    "dusun": "Pao-Pao",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lamungang Batu",
    "dusun": "Kayu Colo",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lamungang Batu",
    "dusun": "Kalorang",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lamungang Batu",
    "dusun": "Tabulang-Bulang",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lamungang Batu",
    "dusun": "Tammaende",
    "tipe": "Lingkungan"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lombang Timur",
    "dusun": "Ululombang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lombang Timur",
    "dusun": "Passorongang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lombang Timur",
    "dusun": "Salutakkang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lombang Timur",
    "dusun": "Kamp. Baru",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lombang Timur",
    "dusun": "Pebulahangang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lombang Timur",
    "dusun": "Sepang Sosial",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lombang Timur",
    "dusun": "Panappo",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lombang",
    "dusun": "Lombang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lombang",
    "dusun": "Beroanging",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lombang",
    "dusun": "Takapa",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lombong",
    "dusun": "Lombong",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lombong",
    "dusun": "Deking",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lombong",
    "dusun": "Toppo",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lombong Timur",
    "dusun": "Mosso",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lombong Timur",
    "dusun": "Mosso Barat",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lombong Timur",
    "dusun": "Kara'lembang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Lombong Timur",
    "dusun": "Kara'lembang Barat",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Bambangan",
    "dusun": "Bambangan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Bambangan",
    "dusun": "Lemo",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Bambangan",
    "dusun": "Rattepunaga",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Bambangan",
    "dusun": "Tabolo",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Bambangan",
    "dusun": "Batususun",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Salutahongan",
    "dusun": "Saltahongan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Salutahongan",
    "dusun": "Rattelimbong",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Salutahongan",
    "dusun": "Salurindu",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Salutahongan",
    "dusun": "Salubiru",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Mekkatta Selatan",
    "dusun": "Tanisi",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Mekkatta Selatan",
    "dusun": "Tanisi Selatan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Mekkatta Selatan",
    "dusun": "Paga'",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Mekkatta Selatan",
    "dusun": "Malatewa",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Mekkatta",
    "dusun": "Mekatta",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Mekkatta",
    "dusun": "Aholeang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Mekkatta",
    "dusun": "Samalio",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Mekkatta",
    "dusun": "Samalio Utara",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Mekkatta",
    "dusun": "Bawappu",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Mekkatta",
    "dusun": "Alle-Alle",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Mekkatta",
    "dusun": "Tamaindung",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Maliaya",
    "dusun": "Maliaya",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Maliaya",
    "dusun": "Joleng Mea",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Kayuangin",
    "dusun": "Kayu Angin",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Kayuangin",
    "dusun": "Pettabeang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Malunda",
    "puskesmas": "PKM Malunda",
    "desa": "Kayuangin",
    "dusun": "Pettabeang Timur",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Ulumanda",
    "dusun": "Seppong",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Ulumanda",
    "dusun": "Lemo-Lemo",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Ulumanda",
    "dusun": "Kalausu",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Ulumanda",
    "dusun": "Tammajannang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Ulumanda",
    "dusun": "Makula",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Ulumanda",
    "dusun": "Kalo'bang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Salutambung",
    "desa": "Sambabo",
    "dusun": "Sambabo",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Salutambung",
    "desa": "Sambabo",
    "dusun": "Rura",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Salutambung",
    "desa": "Sambabo",
    "dusun": "Sambabo Utara",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Salutambung",
    "desa": "Sambabo",
    "dusun": "Katumbangan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Salutambung",
    "desa": "Salutambung",
    "dusun": "Salutambung",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Salutambung",
    "desa": "Salutambung",
    "dusun": "Liba'",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Salutambung",
    "desa": "Salutambung",
    "dusun": "Masigi",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Salutambung",
    "desa": "Salutambung",
    "dusun": "Tatibajo",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Salutambung",
    "desa": "Salutambung",
    "dusun": "Sambalagia",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Salutambung",
    "desa": "Sulai",
    "dusun": "Sulai",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Salutambung",
    "desa": "Sulai",
    "dusun": "Sulai Selatan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Salutambung",
    "desa": "Sulai",
    "dusun": "Batulolong",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Salutambung",
    "desa": "Sulai",
    "dusun": "Parihuang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Kabiraan",
    "dusun": "Kabiraan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Kabiraan",
    "dusun": "Tamalonang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Kabiraan",
    "dusun": "Tammerimbi",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Kabiraan",
    "dusun": "Kamp. Baru",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Kabiraan",
    "dusun": "Salopaondo",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Popenga",
    "dusun": "Popenga",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Popenga",
    "dusun": "Tanete",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Popenga",
    "dusun": "Pebarugaan",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Popenga",
    "dusun": "Batannato",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Popenga",
    "dusun": "Urekang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Popenga",
    "dusun": "Pullao",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Popenga",
    "dusun": "Ba'balombi",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Panggalo",
    "dusun": "Kolehalang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Panggalo",
    "dusun": "Tasambulang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Panggalo",
    "dusun": "Udung Lemo",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Panggalo",
    "dusun": "Panggalo",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Tandeallo",
    "dusun": "Paku",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Tandeallo",
    "dusun": "Taukang",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Tandeallo",
    "dusun": "Lombe",
    "tipe": "Dusun"
  },
  {
    "kecamatan": "Ulumanda",
    "puskesmas": "PKM Ulumanda",
    "desa": "Tandeallo",
    "dusun": "Salulemo",
    "tipe": "Dusun"
  }
];

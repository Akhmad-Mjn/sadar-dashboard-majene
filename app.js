// Aplikasi Utama Dashboard Agregasi & Audit SADAR Pro Kabupaten Majene

const DB_NAME = "SADAR_MAJENE_DASHBOARD_DB";
const DB_VERSION = 1;
const STORE_STATE = "app_state";

let state = {
  wilayahMaster: JSON.parse(JSON.stringify(DEFAULT_WILAYAH_MASTER)),
  rutaRecords: [],
  indRecords: [],
  auditLogs: []
};

let chartVolInstance = null;
let chartIndInstance = null;

// ============================================================================
// 1. INDEXEDDB PERSISTENCE
// ============================================================================
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = e => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_STATE)) {
        db.createObjectStore(STORE_STATE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveStateToDB() {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_STATE, "readwrite");
    tx.objectStore(STORE_STATE).put({
      wilayahMaster: state.wilayahMaster,
      rutaRecords: state.rutaRecords,
      indRecords: state.indRecords,
      updatedAt: new Date().toISOString()
    }, "main");
    return new Promise(res => { tx.oncomplete = () => res(true); });
  } catch (err) {
    console.error("IndexedDB save error:", err);
  }
}

async function loadStateFromDB() {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_STATE, "readonly");
    const req = tx.objectStore(STORE_STATE).get("main");
    return new Promise(res => {
      req.onsuccess = () => {
        if (req.result) {
          if (Array.isArray(req.result.wilayahMaster) && req.result.wilayahMaster.length > 0) {
            state.wilayahMaster = req.result.wilayahMaster;
          }
          state.rutaRecords = req.result.rutaRecords || [];
          state.indRecords = req.result.indRecords || [];
        }
        res(true);
      };
      req.onerror = () => res(false);
    });
  } catch (err) {
    console.error("IndexedDB load error:", err);
  }
}

// ============================================================================
// 2. FILE PARSER (.sadar JSON/CSV & .csv RUTA/Individu)
// ============================================================================
// Peta cadangan (fallback) kode pertanyaan Q1..Q35 (RUTA) & Q1..Q102 (Individu)
// apabila file .sadar JSON tidak menyertakan blok `schema`
const RUTA_Q_FALLBACK = {
  Q1: "P_Pendata", Q2: "ID_Ruta", Q3: "Kecamatan", Q4: "Desa_Kel", Q5: "Dusun_Ling",
  Q6: "KK_Nama", Q7: "Jml_ART", Q8: "B1", Q9: "B2", Q10: "B3", Q11: "B4", Q12: "B5",
  Q13: "B6", Q14: "B7", Q15: "B8", Q16: "B9", Q17: "B10", Q18: "B11", Q19: "B12",
  Q20: "B13", Q21: "B14", Q22: "B15", Q23: "B16", Q24: "B17", Q25: "B17_Ket",
  Q26: "PHBS_1", Q27: "PHBS_2", Q28: "PHBS_3", Q29: "PHBS_4", Q30: "PHBS_5",
  Q31: "PHBS_6", Q32: "PHBS_7", Q33: "PHBS_8", Q34: "PHBS_9", Q35: "PHBS_10"
};

const IND_Q_FALLBACK = {
  Q1: "P_Pendata", Q2: "ID_Ruta", Q3: "ART_Nama", Q4: "ART_Hubungan", Q5: "ART_StatusKawin",
  Q6: "ART_UsiaKawin1", Q7: "ART_JK", Q8: "ART_Usia", Q9: "ART_Pekerjaan", Q10: "ART_Pendidikan",
  Q11: "ART_Agama", Q12: "ART_JKN", Q13: "ART_Faskes", Q14: "Modul_Kategori",
  Q15: "C1", Q16: "C2", Q17: "C3", Q18: "C4", Q19: "C5", Q20: "C6",
  Q21: "D1", Q22: "D2", Q23: "D3", Q24: "D4", Q25: "D5_L", Q26: "D5_P", Q27: "D6_L", Q28: "D6_P",
  Q29: "D7", Q30: "D8", Q31: "D9", Q32: "D10", Q33: "D11", Q34: "D12", Q35: "D13", Q36: "D14",
  Q37: "D15", Q38: "D16", Q39: "D17", Q40: "D18", Q41: "D19", Q42: "D20", Q43: "D21", Q44: "D22",
  Q45: "E0_UsiaBulan", Q46: "E1", Q47: "E2", Q48: "E4", Q49: "E3", Q50: "E6", Q51: "E6_Alasan",
  Q52: "E13", Q53: "E5", Q54: "E7", Q55: "E8", Q56: "E9", Q57: "E10", Q58: "E11_Status",
  Q59: "E11_Ket", Q60: "E12", Q61: "E14", Q62: "E15", Q63: "E16",
  Q64: "F1_TB", Q65: "F1_BB", Q66: "F2_Makan", Q67: "F3_SayurBuah", Q68: "F4_JunkFood",
  Q69: "F5_Aktivitas", Q70: "F6_Gejala", Q71: "F7_NyeriHaid", Q72: "F8_Tidur", Q73: "F9_Cemas",
  Q74: "F10_Minat", Q75: "F11_Curhat", Q76: "F11_Ket", Q77: "F12_RokokVape", Q78: "F13_Napza",
  Q79: "F14_Medsos", Q80: "F15_InfoKespro", Q81: "F16_SumberKespro",
  Q82: "G1_HubLansia", Q83: "G3_PekerjaanLansia", Q84: "G4_PendidikanLansia",
  Q85: "G6_JKNLansia", Q86: "G7_FaskesLansia", Q87: "H1_Hipertensi", Q88: "H2_Diabetes",
  Q89: "H3_ODGJ", Q90: "H4_KronisLain", Q91: "H4_Sebutkan", Q92: "H4_Status", Q93: "H5_Mandiri",
  Q94: "H6_Penglihatan", Q95: "H7_Pendengaran", Q96: "H8_Jatuh", Q97: "H9_BuahSayur",
  Q98: "H10_Batuk", Q99: "H11_Edukasi", Q100: "H12_Rujukan", Q101: "H13_InfoKeluarga",
  Q102: "H14_SumberInfo"
};

// Bangun kamus { Q1: "varName", ... } dari blok `schema` pada objek .sadar
function buildSchemaMap(schemaArr) {
  const map = {};
  if (!Array.isArray(schemaArr)) return map;
  schemaArr.forEach(item => {
    if (item && typeof item === "object" && item.id && item.varName) {
      map[String(item.id).trim().toUpperCase()] = String(item.varName).trim();
    }
  });
  return map;
}

// Deteksi apakah baris menggunakan format kode Q1..Qn dari .sadar mentah
function inferQFallbackMap(rawObj, hintTitle = "") {
  const keys = Object.keys(rawObj || {}).map(k => k.toUpperCase());
  const hasQKeys = keys.includes("Q1") && keys.includes("Q2");
  if (!hasQKeys) return {};

  const titleLower = String(hintTitle || "").toLowerCase();
  if (/individu|art|anggota/i.test(titleLower)) return IND_Q_FALLBACK;
  if (/ruta|rumah tangga|keluarga/i.test(titleLower)) return RUTA_Q_FALLBACK;

  // Deteksi berdasarkan jumlah kolom Q (Individu memiliki > 40 pertanyaan, RUTA <= 40)
  const maxQ = keys.reduce((mx, k) => {
    const m = /^Q(\d+)$/.exec(k);
    return m ? Math.max(mx, parseInt(m[1], 10)) : mx;
  }, 0);
  return maxQ > 40 ? IND_Q_FALLBACK : RUTA_Q_FALLBACK;
}

function normalizeRecordKeys(rawObj, schemaMap = {}, hintTitle = "") {
  if (!rawObj || typeof rawObj !== "object") return rawObj;

  // Gabungkan fallback Q-map dengan schemaMap eksplisit (schemaMap dari file selalu diprioritaskan)
  const effectiveQMap = { ...inferQFallbackMap(rawObj, hintTitle), ...schemaMap };

  const keyMap = {
    id_responden: "ID_Responden",
    id_ruta: "ID_Ruta",
    no_kk: "ID_Ruta",
    kk_nama: "KK_Nama",
    nama_kk: "KK_Nama",
    kecamatan: "Kecamatan",
    desa_kel: "Desa_Kel",
    desa: "Desa_Kel",
    kelurahan: "Desa_Kel",
    dusun_ling: "Dusun_Ling",
    dusun: "Dusun_Ling",
    p_pendata: "P_Pendata",
    petugas: "P_Pendata",
    kader: "P_Pendata",
    jml_art: "Jml_ART",
    jumlah_art: "Jml_ART",
    modul_kategori: "Modul_Kategori",
    kategori_modul: "Modul_Kategori",
    art_nama: "ART_Nama",
    nama_art: "ART_Nama",
    nama: "ART_Nama",
    art_usia: "ART_Usia",
    usia: "ART_Usia",
    umur: "ART_Usia",
    art_jkn: "ART_JKN",
    jkn: "ART_JKN",
    art_jk: "ART_JK",
    jenis_kelamin: "ART_JK",
    art_hubungan: "ART_Hubungan",
    art_statuskawin: "ART_StatusKawin",
    status_kawin: "ART_StatusKawin",
    f12_rokokvape: "F12_RokokVape",
    h1_hipertensi: "H1_Hipertensi",
    phbs_1: "PHBS_1", phbs_2: "PHBS_2", phbs_3: "PHBS_3", phbs_4: "PHBS_4", phbs_5: "PHBS_5",
    phbs_6: "PHBS_6", phbs_7: "PHBS_7", phbs_8: "PHBS_8", phbs_9: "PHBS_9", phbs_10: "PHBS_10"
  };

  const normalized = {};
  for (const [k, v] of Object.entries(rawObj)) {
    const trimmedKey = k.trim();
    const upperKey = trimmedKey.toUpperCase();

    // 1. Terjemahkan Q1..Q102 ke varName jika tersedia di schemaMap / fallback
    if (effectiveQMap[upperKey]) {
      const targetVar = effectiveQMap[upperKey];
      normalized[targetVar] = v;
      continue;
    }

    // 2. Pertahankan key asli dan petakan alias standar
    normalized[trimmedKey] = v;
    const lower = trimmedKey.toLowerCase();
    if (keyMap[lower] && normalized[keyMap[lower]] === undefined) {
      normalized[keyMap[lower]] = v;
    }
    // Standarisasi kode pertanyaan B1..B12, C1..H10 jika huruf kecil (misal b5 -> B5)
    if (/^[b-h]\d+$/i.test(lower)) {
      const upperCode = lower.toUpperCase();
      if (normalized[upperCode] === undefined) normalized[upperCode] = v;
    }
  }
  return normalized;
}

function detectTableType(rowObj) {
  if (!rowObj || typeof rowObj !== "object") return "UNKNOWN";
  const keysLower = Object.keys(rowObj).map(k => k.toLowerCase());

  const isIndividu = keysLower.some(k =>
    ["modul_kategori", "kategori_modul", "art_nama", "nama_art", "art_usia", "art_jkn", "e3", "c3"].includes(k)
  );
  if (isIndividu) return "INDIVIDU";

  const isRuta = keysLower.some(k =>
    ["kk_nama", "nama_kk", "phbs_1", "desa_kel", "jml_art", "jumlah_art", "b5", "b12"].includes(k)
  );
  if (isRuta) return "RUTA";

  return "UNKNOWN";
}

// Telusuri seluruh lapisan JSON (.sadar) secara rekursif untuk menemukan array data beserta schema-nya
function extractArraysFromJson(
  node,
  parentKey = "",
  collected = { rRows: [], iRows: [], foundKeys: [] },
  inheritedSchemaMap = {},
  inheritedTitle = ""
) {
  if (!node) return collected;

  // Jika ada string JSON di dalam properti (double-encoded JSON)
  if (typeof node === "string") {
    const s = node.trim();
    if (s.startsWith("{") || s.startsWith("[")) {
      try {
        extractArraysFromJson(JSON.parse(s), parentKey, collected, inheritedSchemaMap, inheritedTitle);
      } catch (_) {}
    }
    return collected;
  }

  if (Array.isArray(node)) {
    if (node.length > 0 && typeof node[0] === "object" && node[0] !== null) {
      // Abaikan array `schema` itu sendiri agar tidak diproses sebagai baris responden
      if (parentKey.toLowerCase() === "schema") return collected;

      const normItems = node.map(item => normalizeRecordKeys(item, inheritedSchemaMap, inheritedTitle));
      const sample = normItems[0];
      const t = detectTableType(sample);

      if (t === "RUTA" || (/ruta|keluarga|kk|household/i.test(parentKey) && t !== "INDIVIDU")) {
        collected.rRows.push(...normItems);
      } else if (t === "INDIVIDU" || (/ind|anggota|art|member|person/i.test(parentKey) && t !== "RUTA")) {
        collected.iRows.push(...normItems);
      } else {
        // Cek per item jika array berisi campuran RUTA & Individu
        normItems.forEach(item => {
          const itemType = detectTableType(item);
          if (itemType === "RUTA") collected.rRows.push(item);
          else if (itemType === "INDIVIDU") collected.iRows.push(item);
        });
      }
    }
    return collected;
  }

  if (typeof node === "object") {
    // Ekstrak `schema` dan `title` pada level objek saat ini (misal root file .sadar)
    const localSchemaMap = Array.isArray(node.schema)
      ? { ...inheritedSchemaMap, ...buildSchemaMap(node.schema) }
      : inheritedSchemaMap;
    const localTitle = typeof node.title === "string" && node.title.trim()
      ? node.title.trim()
      : inheritedTitle;

    for (const [k, v] of Object.entries(node)) {
      collected.foundKeys.push(k);
      if (k.toLowerCase() === "schema") continue;
      extractArraysFromJson(v, k, collected, localSchemaMap, localTitle);
    }
  }
  return collected;
}

function parseSingleFile(file) {
  const lowerName = (file.name || "").toLowerCase();

  // 1. Parse langsung file Excel (.xlsx / .xls) — mendukung 1 sheet maupun 2+ sheet (RUTA & Individu sekaligus)
  if (lowerName.endsWith(".xlsx") || lowerName.endsWith(".xls")) {
    return new Promise((resolve) => {
      if (typeof XLSX === "undefined") {
        resolve({
          fileName: file.name,
          format: "Error: SheetJS (XLSX) belum dimuat",
          rRows: [],
          iRows: []
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const buffer = new Uint8Array(e.target.result);
          const wb = XLSX.read(buffer, {
            type: "array",
            cellDates: false,
            raw: false // Jaga No. KK 16 digit sebagai teks agar tidak menjadi notasi ilmiah (7.605E+15)
          });

          const rRows = [];
          const iRows = [];
          const sheetSummary = [];
          const debugKeysSet = new Set();

          (wb.SheetNames || []).forEach(sheetName => {
            const ws = wb.Sheets[sheetName];
            const rawJson = XLSX.utils.sheet_to_json(ws, { defval: "", raw: true });
            if (!rawJson || rawJson.length === 0) return;

            const normRows = rawJson.map(row => {
              const cleaned = {};
              Object.keys(row).forEach(k => {
                const key = String(k).trim();
                const val = row[k];
                if (val === null || val === undefined) {
                  cleaned[key] = "";
                } else if (typeof val === "number") {
                  // Cegah angka panjang (No. KK 16 digit) menjadi notasi ilmiah (7.60502E+15)
                  cleaned[key] = Math.abs(val) >= 1e10
                    ? val.toLocaleString("fullwide", { useGrouping: false })
                    : String(val).trim();
                } else {
                  cleaned[key] = String(val).trim();
                }
              });
              return normalizeRecordKeys(cleaned, {}, `${file.name} - ${sheetName}`);
            });

            const sample = normRows[0] || {};
            Object.keys(sample).slice(0, 8).forEach(k => debugKeysSet.add(k));

            const t = detectTableType(sample);
            const snLower = sheetName.toLowerCase();

            if (t === "RUTA" || (t === "UNKNOWN" && /ruta|kk|keluarga|rumah\s*tangga/i.test(snLower))) {
              rRows.push(...normRows);
              sheetSummary.push(`${sheetName}: ${normRows.length} RUTA`);
            } else if (t === "INDIVIDU" || (t === "UNKNOWN" && /ind|art|anggota|jiwa/i.test(snLower))) {
              iRows.push(...normRows);
              sheetSummary.push(`${sheetName}: ${normRows.length} Ind`);
            }
          });

          const labelFormat = wb.SheetNames.length > 1
            ? `Excel Multi-Sheet (${wb.SheetNames.length} sheet)`
            : `Excel (${wb.SheetNames[0] || ""})`;

          resolve({
            fileName: file.name,
            format: labelFormat + (sheetSummary.length ? ` [${sheetSummary.join(", ")}]` : ""),
            rRows,
            iRows,
            debugKeys: [...debugKeysSet].slice(0, 10).join(", ")
          });
        } catch (err) {
          console.error(`Gagal membaca Excel ${file.name}:`, err);
          resolve({
            fileName: file.name,
            format: "Error Baca Excel",
            rRows: [],
            iRows: [],
            debugKeys: err.message
          });
        }
      };
      reader.readAsArrayBuffer(file);
    });
  }

  // 2. Parse file .sadar (JSON/CSV) & .csv
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      // Hilangkan BOM (Byte Order Mark) jika file disimpan dari Windows/Android
      const content = (e.target.result || "").replace(/^\uFEFF/, "");
      const trimmed = content.trim();

      // 2a. Cek apakah format JSON (.sadar / .json)
      if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
        try {
          const parsed = JSON.parse(trimmed);
          const { rRows, iRows, foundKeys } = extractArraysFromJson(parsed);
          resolve({
            fileName: file.name,
            format: "JSON (.sadar)",
            rRows,
            iRows,
            debugKeys: [...new Set(foundKeys)].slice(0, 10).join(", ")
          });
          return;
        } catch (jsonErr) {
          console.warn(`Gagal parse JSON pada ${file.name}, mencoba fallback ke CSV:`, jsonErr);
        }
      }

      // 2b. Parse sebagai CSV (termasuk file .sadar yang berisi teks CSV)
      Papa.parse(content, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const rows = (results.data || []).map(row => normalizeRecordKeys(row, {}, file.name));
          const sample = rows[0] || {};
          const t = detectTableType(sample);
          if (t === "RUTA") {
            resolve({ fileName: file.name, format: "CSV RUTA", rRows: rows, iRows: [] });
          } else if (t === "INDIVIDU") {
            resolve({ fileName: file.name, format: "CSV Individu", rRows: [], iRows: rows });
          } else {
            resolve({
              fileName: file.name,
              format: "Tidak Dikenali",
              rRows: [],
              iRows: [],
              debugKeys: Object.keys(sample).slice(0, 8).join(", ")
            });
          }
        }
      });
    };
    reader.readAsText(file, "UTF-8");
  });
}

async function handleFilesUpload(fileList) {
  const files = Array.from(fileList);
  if (!files.length) return;

  const logBox = document.getElementById("uploadLog");
  const overridePkm = document.getElementById("uploadPkmOverride").value;

  let addedRuta = 0;
  let skippedRuta = 0;
  let addedInd = 0;
  let skippedInd = 0;

  const existingRutaSigs = new Set(
    state.rutaRecords.map(r => `${cleanText(r.ID_Responden)}|${cleanText(r.ID_Ruta)}|${normalizeKey(r.KK_Nama)}`)
  );
  const existingIndSigs = new Set(
    state.indRecords.map(i => `${cleanText(i.ID_Responden)}|${cleanText(i.ID_Ruta)}|${normalizeKey(i.ART_Nama)}|${cleanText(i.ART_Usia)}`)
  );

  for (const f of files) {
    const res = await parseSingleFile(f);
    if (res.rRows.length === 0 && res.iRows.length === 0) {
      const infoKey = res.debugKeys ? ` (Key terdeteksi: <code>${res.debugKeys}</code>)` : "";
      logBox.innerHTML += `<div class="log-item warn">&#9888; <strong>${f.name}</strong>: Struktur kolom tidak dikenali sebagai tabel RUTA maupun Individu.${infoKey}</div>`;
      continue;
    }

    res.rRows.forEach(raw => {
      const sig = `${cleanText(raw.ID_Responden)}|${cleanText(raw.ID_Ruta)}|${normalizeKey(raw.KK_Nama)}`;
      if (existingRutaSigs.has(sig)) {
        skippedRuta++;
        return;
      }
      existingRutaSigs.add(sig);
      const geo = resolveWilayah(raw.Desa_Kel, raw.ID_Ruta, state.wilayahMaster, overridePkm, raw.Dusun_Ling);
      raw._AutoCorrectedDesaFrom = geo.autoCorrectedFrom || "";
      raw._Puskesmas = geo.puskesmas;
      raw._DesaBaku = geo.desaBaku;
      raw._DusunBaku = standardizeDusun(raw.Dusun_Ling);
      raw._KaderBaku = standardizePetugas(raw.P_Pendata);
      raw._OverridePkm = overridePkm !== "AUTO" ? overridePkm : "";
      raw._SourceFile = f.name;
      state.rutaRecords.push(raw);
      addedRuta++;
    });

    res.iRows.forEach(raw => {
      const sig = `${cleanText(raw.ID_Responden)}|${cleanText(raw.ID_Ruta)}|${normalizeKey(raw.ART_Nama)}|${cleanText(raw.ART_Usia)}`;
      if (existingIndSigs.has(sig)) {
        skippedInd++;
        return;
      }
      existingIndSigs.add(sig);
      raw._KaderBaku = standardizePetugas(raw.P_Pendata);
      raw._OverridePkm = overridePkm !== "AUTO" ? overridePkm : "";
      raw._SourceFile = f.name;
      state.indRecords.push(raw);
      addedInd++;
    });

    logBox.innerHTML += `<div class="log-item ok">&#10004; <strong>${f.name}</strong> (${res.format}): +${res.rRows.length} baris RUTA, +${res.iRows.length} baris Individu diproses.</div>`;
  }

  if (skippedRuta > 0 || skippedInd > 0) {
    logBox.innerHTML += `<div class="log-item warn">&#8505; Deduplikasi otomatis saat penggabungan: ${skippedRuta} baris RUTA identik &amp; ${skippedInd} baris Individu identik dilewati.</div>`;
  }

  relinkAndRefreshAll();
  await saveStateToDB();
}
// ============================================================================
// 3. RE-MAPPING & DASHBOARD COMPUTATION
// ============================================================================
function inferPkmFromFilename(fileName, pkmList) {
  const fn = cleanText(fileName).toLowerCase().replace(/[^a-z0-9]+/g, " ");
  if (!fn) return "";
  // Urutkan nama PKM terpanjang lebih dulu agar "banggae ii" dicek sebelum "banggae i", "sendana ii" sebelum "sendana i"
  const sorted = [...pkmList].sort((a, b) => b.length - a.length);
  for (const pkm of sorted) {
    const shortName = pkm.toLowerCase().replace(/^pkm\s+/, "").trim();
    const regex = new RegExp(`(^|\\s)${shortName.replace(/\s+/g, "\\s+")}(\\s|$)`, "i");
    if (regex.test(fn)) return pkm;
  }
  return "";
}

function getDominantPkm(countMap) {
  let bestPkm = "";
  let bestCnt = 0;
  for (const [pkm, cnt] of countMap.entries()) {
    if (pkm && pkm !== "Belum Terpetakan" && cnt > bestCnt) {
      bestPkm = pkm;
      bestCnt = cnt;
    }
  }
  return bestPkm;
}

function relinkAndRefreshAll() {
  // Petakan ulang seluruh RUTA berdasarkan wilayahMaster terkini
  const rutaMap = new Map();
  const filePkmCounts = new Map();
  const kaderPkmCounts = new Map();

  state.rutaRecords.forEach(r => {
    const geo = resolveWilayah(r.Desa_Kel, r.ID_Ruta, state.wilayahMaster, r._OverridePkm || "AUTO", r.Dusun_Ling);
    r._AutoCorrectedDesaFrom = geo.autoCorrectedFrom || "";
    r._Puskesmas = geo.puskesmas;
    r._DesaBaku = geo.desaBaku;
    r._DusunBaku = standardizeDusun(r.Dusun_Ling);
    r._KaderBaku = standardizePetugas(r.P_Pendata);

    const idR = cleanText(r.ID_Ruta);
    if (idR && !rutaMap.has(idR)) rutaMap.set(idR, r);

    if (r._SourceFile) {
      if (!filePkmCounts.has(r._SourceFile)) filePkmCounts.set(r._SourceFile, new Map());
      const fm = filePkmCounts.get(r._SourceFile);
      fm.set(r._Puskesmas, (fm.get(r._Puskesmas) || 0) + 1);
    }
    if (r._KaderBaku && r._KaderBaku !== "(TANPA NAMA)") {
      if (!kaderPkmCounts.has(r._KaderBaku)) kaderPkmCounts.set(r._KaderBaku, new Map());
      const km = kaderPkmCounts.get(r._KaderBaku);
      km.set(r._Puskesmas, (km.get(r._Puskesmas) || 0) + 1);
    }
  });

  const allPkmNames = getUniquePkmNames();

  // Hubungkan setiap Individu ke Puskesmas & Desa RUTA induknya
  state.indRecords.forEach(ind => {
    ind._KaderBaku = standardizePetugas(ind.P_Pendata);
    const idR = cleanText(ind.ID_Ruta);
    const parent = rutaMap.get(idR);

    if (parent) {
      ind._Puskesmas = parent._Puskesmas;
      ind._DesaBaku = parent._DesaBaku;
      ind._DusunBaku = parent._DusunBaku;
      ind._IsOrphan = false;
    } else {
      const kode6 = idR.replace(/[^0-9]/g, "").slice(0, 6);
      const fromFileRutas = ind._SourceFile && filePkmCounts.has(ind._SourceFile)
        ? getDominantPkm(filePkmCounts.get(ind._SourceFile))
        : "";
      const fromKader = ind._KaderBaku && kaderPkmCounts.has(ind._KaderBaku)
        ? getDominantPkm(kaderPkmCounts.get(ind._KaderBaku))
        : "";
      const fromFilename = inferPkmFromFilename(ind._SourceFile, allPkmNames);

      ind._Puskesmas =
        ind._OverridePkm ||
        fromFileRutas ||
        fromKader ||
        fromFilename ||
        KEC_TO_DEFAULT_PKM[kode6] ||
        "Belum Terpetakan";
      ind._DesaBaku = "(Tanpa Induk RUTA / Orphan)";
      ind._DusunBaku = "(ORPHAN)";
      ind._IsOrphan = true;
    }
  });

  // Jalankan Audit Engine
  state.auditLogs = runDataAudit(state.rutaRecords, state.indRecords);

  populateFilterDropdowns();
  renderDashboard();
}

function getUniquePkmNames() {
  const set = new Set(state.wilayahMaster.map(w => w.puskesmas).filter(Boolean));
  state.rutaRecords.forEach(r => { if (r._Puskesmas) set.add(r._Puskesmas); });
  return Array.from(set);
}

function populateFilterDropdowns() {
  const pkmSelect = document.getElementById("filterPkm");
  const uploadSelect = document.getElementById("uploadPkmOverride");
  const curPkm = pkmSelect.value;

  const pkms = getUniquePkmNames();
  pkmSelect.innerHTML = `<option value="ALL">Semua Puskesmas (Kabupaten Majene — ${pkms.length} PKM)</option>`;
  uploadSelect.innerHTML = `<option value="AUTO">Deteksi Otomatis dari Nama Desa / Kode KK (Disarankan)</option>`;

  pkms.forEach(p => {
    pkmSelect.innerHTML += `<option value="${p}">${p}</option>`;
    uploadSelect.innerHTML += `<option value="${p}">${p}</option>`;
  });

  if (pkms.includes(curPkm)) pkmSelect.value = curPkm;
  updateDesaDropdown();
}

function updateDesaDropdown() {
  const pkmVal = document.getElementById("filterPkm").value;
  const desaSelect = document.getElementById("filterDesa");
  const curDesa = desaSelect.value;

  const desaSet = new Set();
  state.wilayahMaster.forEach(w => {
    if (pkmVal === "ALL" || w.puskesmas === pkmVal) desaSet.add(w.desa);
  });
  state.rutaRecords.forEach(r => {
    if ((pkmVal === "ALL" || r._Puskesmas === pkmVal) && r._DesaBaku) desaSet.add(r._DesaBaku);
  });

  desaSelect.innerHTML = `<option value="ALL">Semua Desa / Kelurahan (${desaSet.size})</option>`;
  Array.from(desaSet).sort().forEach(d => {
    desaSelect.innerHTML += `<option value="${d}">${d}</option>`;
  });
  if (desaSet.has(curDesa)) desaSelect.value = curDesa;
}

function getFilteredData() {
  const pkmVal = document.getElementById("filterPkm").value;
  const desaVal = document.getElementById("filterDesa").value;
  const cleanMode = document.getElementById("filterCleanMode").value;

  let rutas = state.rutaRecords.filter(r => {
    if (pkmVal !== "ALL" && r._Puskesmas !== pkmVal) return false;
    if (desaVal !== "ALL" && r._DesaBaku !== desaVal) return false;
    return true;
  });

  if (cleanMode === "CLEAN_ONLY") {
    const seen = new Set();
    rutas = rutas.filter(r => {
      const id = cleanText(r.ID_Ruta);
      if (!id) return true;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }

  let inds = state.indRecords.filter(i => {
    if (pkmVal !== "ALL" && i._Puskesmas !== pkmVal) return false;
    if (desaVal !== "ALL" && i._DesaBaku !== desaVal) return false;
    return true;
  });

  let audits = state.auditLogs.filter(a => {
    if (pkmVal !== "ALL" && a.puskesmas !== pkmVal) return false;
    return true;
  });

  return { rutas, inds, audits, pkmVal, desaVal };
}

function fmtNum(n) {
  return Number(n || 0).toLocaleString("id-ID");
}

function fmtPct(num, den) {
  if (!den || den <= 0) return "0,0%";
  return ((num / den) * 100).toFixed(1).replace(".", ",") + "%";
}

function renderDashboard() {
  const hasData = state.rutaRecords.length > 0 || state.indRecords.length > 0;
  document.getElementById("emptyStateBox").classList.toggle("hidden", hasData);
  document.getElementById("dbStatusText").textContent = hasData
    ? `${fmtNum(state.rutaRecords.length)} RUTA & ${fmtNum(state.indRecords.length)} Individu tersimpan lokal`
    : "Database kosong — siap unggah data";

  const { rutas, inds, audits, pkmVal } = getFilteredData();
  document.getElementById("badgeAuditCount").textContent = audits.length;

  // Hitung KPI
  const uniqueRutaIds = new Set(rutas.map(r => cleanText(r.ID_Ruta)).filter(Boolean));
  const totalArtForm = rutas.reduce((acc, r) => {
    const v = parseInt(r.Jml_ART, 10);
    return acc + (!isNaN(v) && v > 0 && v <= 25 ? v : 0);
  }, 0);

  // Target sasaran dari master wilayah
  const relevantWilayah = state.wilayahMaster.filter(w => pkmVal === "ALL" || w.puskesmas === pkmVal);
  const sumTargetRuta = relevantWilayah.reduce((acc, w) => acc + (Number(w.targetRuta) || 0), 0);

  const jknYes = inds.filter(i => cleanText(i.ART_JKN) && !cleanText(i.ART_JKN).startsWith("4=")).length;
  const rokokBebas = rutas.filter(r => cleanText(r.B5).startsWith("3=")).length;
  const ctpsAda = rutas.filter(r => cleanText(r.B12).startsWith("1=")).length;
  const orphanCount = inds.filter(i => i._IsOrphan).length;
  const dupRutaCount = rutas.length - uniqueRutaIds.size;

  document.getElementById("kpiTotalRuta").textContent = fmtNum(rutas.length);
  document.getElementById("kpiSubRuta").textContent = sumTargetRuta > 0
    ? `${fmtNum(uniqueRutaIds.size)} unik • Target: ${fmtNum(sumTargetRuta)} (${fmtPct(uniqueRutaIds.size, sumTargetRuta)})`
    : `${fmtNum(uniqueRutaIds.size)} ID RUTA unik • Target belum diisi`;

  document.getElementById("kpiTotalInd").textContent = fmtNum(inds.length);
  document.getElementById("kpiSubInd").textContent = `${fmtNum(totalArtForm)} ART tercatat di Form Blok B`;

  document.getElementById("kpiJknPct").textContent = fmtPct(jknYes, inds.length);
  document.getElementById("kpiJknSub").textContent = `${fmtNum(jknYes)} dari ${fmtNum(inds.length)} jiwa ber-JKN`;

  document.getElementById("kpiRokokPct").textContent = fmtPct(rokokBebas, rutas.length);
  document.getElementById("kpiRokokSub").textContent = `${fmtNum(rokokBebas)} dari ${fmtNum(rutas.length)} RUTA bebas asap rokok`;

  document.getElementById("kpiCtpsPct").textContent = fmtPct(ctpsAda, rutas.length);
  document.getElementById("kpiCtpsSub").textContent = `${fmtNum(ctpsAda)} dari ${fmtNum(rutas.length)} RUTA tersedia CTPS`;

  document.getElementById("kpiAuditTotal").textContent = fmtNum(audits.length);
  document.getElementById("kpiAuditSub").textContent = `${fmtNum(orphanCount)} orphan • ${fmtNum(dupRutaCount)} selisih duplikat RUTA`;

  renderTab1TablesAndCharts(rutas, inds, audits, pkmVal);
  renderTab2Indikator(rutas, inds);
  renderTab3DusunKader(rutas, inds, audits);
  renderTab4Audit(audits);
  renderTab5MasterWilayah();
  if (typeof renderTabDeskripsi === 'function') renderTabDeskripsi();
}

function renderTab1TablesAndCharts(rutas, inds, audits, pkmVal) {
  const tbody = document.querySelector("#tblRekapPkm tbody");
  tbody.innerHTML = "";

  const pkmList = getUniquePkmNames();
  const summaryRows = pkmList.map(pName => {
    const pRutas = state.rutaRecords.filter(r => r._Puskesmas === pName);
    const pInds = state.indRecords.filter(i => i._Puskesmas === pName);
    const pAudits = state.auditLogs.filter(a => a.puskesmas === pName);
    const wItems = state.wilayahMaster.filter(w => w.puskesmas === pName);

    const uniq = new Set(pRutas.map(r => cleanText(r.ID_Ruta)).filter(Boolean)).size;
    const tRuta = wItems.reduce((s, w) => s + (Number(w.targetRuta) || 0), 0);
    const artForm = pRutas.reduce((s, r) => {
      const v = parseInt(r.Jml_ART, 10);
      return s + (!isNaN(v) && v > 0 && v <= 25 ? v : 0);
    }, 0);
    const orphan = pInds.filter(i => i._IsOrphan).length;
    const jkn = pInds.filter(i => cleanText(i.ART_JKN) && !cleanText(i.ART_JKN).startsWith("4=")).length;
    const rokok = pRutas.filter(r => cleanText(r.B5).startsWith("3=")).length;
    const ctps = pRutas.filter(r => cleanText(r.B12).startsWith("1=")).length;
    const kec = wItems[0]?.kecamatan || "-";

    return {
      pName, kec, ruta: pRutas.length, uniq, tRuta,
      pctTarget: tRuta > 0 ? ((uniq / tRuta) * 100).toFixed(1) + "%" : "-",
      artForm, ind: pInds.length, orphan,
      pctJkn: pInds.length > 0 ? ((jkn / pInds.length) * 100).toFixed(1) + "%" : "-",
      pctRokok: pRutas.length > 0 ? ((rokok / pRutas.length) * 100).toFixed(1) + "%" : "-",
      pctCtps: pRutas.length > 0 ? ((ctps / pRutas.length) * 100).toFixed(1) + "%" : "-",
      audit: pAudits.length
    };
  });

  summaryRows.forEach((row, idx) => {
    tbody.innerHTML += `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${row.pName}</strong></td>
        <td>${row.kec}</td>
        <td class="num">${fmtNum(row.ruta)}</td>
        <td class="num">${fmtNum(row.uniq)}</td>
        <td class="num">${row.tRuta > 0 ? fmtNum(row.tRuta) : "-"}</td>
        <td class="num">${row.pctTarget}</td>
        <td class="num">${fmtNum(row.artForm)}</td>
        <td class="num">${fmtNum(row.ind)}</td>
        <td class="num" style="color:${row.orphan > 0 ? 'var(--red)' : 'inherit'};font-weight:${row.orphan > 0 ? '700' : '400'}">${fmtNum(row.orphan)}</td>
        <td class="num">${row.pctJkn}</td>
        <td class="num">${row.pctRokok}</td>
        <td class="num">${row.pctCtps}</td>
        <td class="num"><span class="pill ${row.audit > 0 ? 'pill-high' : 'pill-ok'}">${fmtNum(row.audit)}</span></td>
      </tr>
    `;
  });

  // Update Chart 1: Volume RUTA & Individu
  const activeRows = pkmVal === "ALL"
    ? summaryRows.filter(r => r.ruta > 0 || r.ind > 0 || summaryRows.every(x => x.ruta === 0))
    : summaryRows.filter(r => r.pName === pkmVal);

  const labels = activeRows.map(r => r.pName.replace("PKM ", ""));
  const dataRuta = activeRows.map(r => r.ruta);
  const dataInd = activeRows.map(r => r.ind);

  if (chartVolInstance) chartVolInstance.destroy();
  chartVolInstance = new Chart(document.getElementById("chartVolumeWilayah"), {
    type: "bar",
    data: {
      labels,
      datasets: [
        { label: "RUTA Terinput", data: dataRuta, backgroundColor: "#1e3a5f", borderRadius: 4 },
        { label: "Individu Terinput", data: dataInd, backgroundColor: "#0d9488", borderRadius: 4 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "top" } },
      scales: { y: { beginAtZero: true } }
    }
  });

  // Update Chart 2: Indikator Utama (%)
  const nR = rutas.length || 1;
  const nI = inds.length || 1;
  const pctJkn = (inds.filter(i => cleanText(i.ART_JKN) && !cleanText(i.ART_JKN).startsWith("4=")).length / nI) * 100;
  const pctAir = (rutas.filter(r => cleanText(r.B10).startsWith("2=")).length / nR) * 100;
  const pctJamban = (rutas.filter(r => cleanText(r.B11).startsWith("2=")).length / nR) * 100;
  const pctBuah = (rutas.filter(r => cleanText(r.B7).startsWith("2=") || cleanText(r.B7).startsWith("3=")).length / nR) * 100;
  const pctRokok = (rutas.filter(r => cleanText(r.B5).startsWith("3=")).length / nR) * 100;
  const pctCtps = (rutas.filter(r => cleanText(r.B12).startsWith("1=")).length / nR) * 100;

  if (chartIndInstance) chartIndInstance.destroy();
  chartIndInstance = new Chart(document.getElementById("chartIndikatorUtama"), {
    type: "bar",
    data: {
      labels: ["Kepesertaan JKN", "Air Bersih Layak", "Jamban Sehat", "Konsumsi Buah/Sayur", "Bebas Asap Rokok", "Sarana CTPS"],
      datasets: [{
        label: "Capaian (%)",
        data: [pctJkn, pctAir, pctJamban, pctBuah, pctRokok, pctCtps].map(v => rutas.length || inds.length ? Number(v.toFixed(1)) : 0),
        backgroundColor: ["#059669", "#0d9488", "#0284c7", "#2563eb", "#d97706", "#dc2626"],
        borderRadius: 5
      }]
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { x: { beginAtZero: true, max: 100 } }
    }
  });
}

const PHBS_DEFS = [
  { code: "PHBS_1", q: "Q26", label: "Persalinan ditolong oleh tenaga kesehatan (di faskes / nakes terlatih)", hasNA: true },
  { code: "PHBS_2", q: "Q27", label: "Pemberian ASI Eksklusif (Bayi 0–6 bulan hanya diberi ASI)", hasNA: true },
  { code: "PHBS_3", q: "Q28", label: "Menimbang balita setiap bulan secara rutin di Posyandu / Faskes", hasNA: true },
  { code: "PHBS_4", q: "Q29", label: "Menggunakan air bersih untuk kebutuhan minum, memasak, mandi, mencuci", hasNA: false },
  { code: "PHBS_5", q: "Q30", label: "Mencuci tangan dengan air mengalir dan sabun", hasNA: false },
  { code: "PHBS_6", q: "Q31", label: "Menggunakan jamban sehat (leher angsa dengan tangki septik)", hasNA: false },
  { code: "PHBS_7", q: "Q32", label: "Memberantas jentik nyamuk di rumah secara rutin seminggu sekali (3M Plus)", hasNA: false },
  { code: "PHBS_8", q: "Q33", label: "Makan buah dan sayur setiap hari (minimal 3 porsi)", hasNA: false },
  { code: "PHBS_9", q: "Q34", label: "Melakukan aktivitas fisik / olahraga setiap hari (minimal 30 menit)", hasNA: false },
  { code: "PHBS_10", q: "Q35", label: "Tidak merokok di dalam rumah (tidak ada anggota/tamu merokok di dalam)", hasNA: false }
];

function classifyPhbsValue(rawVal) {
  const v = cleanText(rawVal);
  if (!v) return "EMPTY";
  if (v.startsWith("1=") || /^ya$/i.test(v)) return "YA";
  if (v.startsWith("2=") || /^tidak$/i.test(v)) return "TIDAK";
  if (v.startsWith("3=") || /n\/a|tidak ada|not applicable/i.test(v)) return "NA";
  return "OTHER";
}

function computePhbsSummary(rutas) {
  const indStats = PHBS_DEFS.map(d => ({ ...d, yaCount: 0, tidakCount: 0, naCount: 0, validN: 0 }));
  let totalEvaluated = 0;
  let berPhbsCount = 0;
  let belumPhbsCount = 0;
  let sumRatio = 0;
  const rutaDetails = [];

  rutas.forEach(r => {
    let applicable = 0;
    let met = 0;
    let notMetList = [];

    PHBS_DEFS.forEach((def, i) => {
      const val = r[def.code] !== undefined ? r[def.code] : r[def.q];
      const status = classifyPhbsValue(val);

      if (status === "YA") {
        indStats[i].yaCount++;
        applicable++;
        met++;
      } else if (status === "TIDAK") {
        indStats[i].tidakCount++;
        applicable++;
        notMetList.push(def.code);
      } else if (status === "NA" && def.hasNA) {
        indStats[i].naCount++;
      } else if (!def.hasNA && status !== "EMPTY") {
        applicable++;
        notMetList.push(def.code);
      }
    });

    let klasifikasi = "Data PHBS Kosong";
    if (applicable > 0) {
      totalEvaluated++;
      sumRatio += met / applicable;
      if (met === applicable) {
        berPhbsCount++;
        klasifikasi = "Ber-PHBS";
      } else {
        belumPhbsCount++;
        klasifikasi = "Belum Ber-PHBS";
      }
    }

    rutaDetails.push({
      Puskesmas: r._Puskesmas || "-",
      Desa_Kel: r._DesaBaku || r.Desa_Kel || "-",
      Dusun_Ling: r._DusunBaku || r.Dusun_Ling || "-",
      ID_Responden: r.ID_Responden || "-",
      ID_RUTA_No_KK: r.ID_Ruta || "-",
      Nama_KK: r.KK_Nama || "-",
      Petugas_Pendata: r._KaderBaku || r.P_Pendata || "-",
      Indikator_Berlaku: applicable,
      Indikator_Terpenuhi: met,
      Klasifikasi_PHBS: klasifikasi,
      Indikator_Belum_Terpenuhi: notMetList.length > 0 ? notMetList.join(", ") : "-"
    });
  });

  indStats.forEach(s => { s.validN = s.yaCount + s.tidakCount; });
  const avgCompliancePct = totalEvaluated > 0
    ? ((sumRatio / totalEvaluated) * 100).toFixed(1).replace(".", ",") + "%"
    : "0,0%";

  return {
    indicators: indStats,
    totalEvaluated,
    berPhbsCount,
    belumPhbsCount,
    avgCompliancePct,
    rutaDetails
  };
}

function renderTab2Indikator(rutas, inds) {
  const nR = rutas.length;
  const tbR = document.querySelector("#tblIndikatorRuta tbody");
  tbR.innerHTML = "";

  const rIndicators = [
    {
      domain: "Perilaku & PHBS",
      name: "Rumah Tangga Bebas Asap Rokok",
      n: nR,
      c: rutas.filter(r => cleanText(r.B5).startsWith("3=")).length,
      note: `Dalam rumah: ${rutas.filter(r => cleanText(r.B5).startsWith("1=")).length} RUTA • Luar rumah: ${rutas.filter(r => cleanText(r.B5).startsWith("2=")).length} RUTA`
    },
    {
      domain: "Sanitasi & PHBS",
      name: "Ketersediaan Sarana CTPS",
      n: nR,
      c: rutas.filter(r => cleanText(r.B12).startsWith("1=")).length,
      note: `Belum tersedia CTPS memadai: ${rutas.filter(r => !cleanText(r.B12).startsWith("1=")).length} RUTA`
    },
    {
      domain: "Sanitasi Dasar",
      name: "Akses Air Bersih Layak & Cukup",
      n: nR,
      c: rutas.filter(r => cleanText(r.B10).startsWith("2=")).length,
      note: `Tidak layak/kurang: ${rutas.filter(r => cleanText(r.B10).startsWith("1=")).length} RUTA`
    },
    {
      domain: "Sanitasi Dasar",
      name: "Rumah Tangga Bebas BABS (Jamban Sehat)",
      n: nR,
      c: rutas.filter(r => cleanText(r.B11).startsWith("2=")).length,
      note: `Masih BABS / numpang tidak layak: ${rutas.filter(r => cleanText(r.B11).startsWith("1=")).length} RUTA`
    },
    {
      domain: "Gizi Keluarga",
      name: "Konsumsi Buah & Sayur Cukup/Rutin",
      n: nR,
      c: rutas.filter(r => cleanText(r.B7).startsWith("2=") || cleanText(r.B7).startsWith("3=")).length,
      note: `Rutin (>=3 porsi): ${rutas.filter(r => cleanText(r.B7).startsWith("3=")).length} • Cukup: ${rutas.filter(r => cleanText(r.B7).startsWith("2=")).length}`
    },
    {
      domain: "PTM Keluarga",
      name: "RUTA dengan Anggota Hipertensi Terdiagnosis",
      n: nR,
      c: rutas.filter(r => cleanText(r.B1).startsWith("1=") || cleanText(r.B1).startsWith("2=")).length,
      note: `Rutin berobat: ${rutas.filter(r => cleanText(r.B1).startsWith("1=")).length} • Tidak rutin: ${rutas.filter(r => cleanText(r.B1).startsWith("2=")).length}`
    },
    {
      domain: "Penyakit Menular",
      name: "RUTA dengan Gejala Batuk >= 2 Minggu (Suspek TB)",
      n: nR,
      c: rutas.filter(r => cleanText(r.B8).startsWith("1=") || cleanText(r.B8).startsWith("2=")).length,
      note: `Sudah berobat: ${rutas.filter(r => cleanText(r.B8).startsWith("1=")).length} • Belum berobat: ${rutas.filter(r => cleanText(r.B8).startsWith("2=")).length}`
    }
  ];

  rIndicators.forEach((item, idx) => {
    tbR.innerHTML += `
      <tr>
        <td>${idx + 1}</td>
        <td>${item.domain}</td>
        <td><strong>${item.name}</strong></td>
        <td class="num">${fmtNum(item.n)}</td>
        <td class="num">${fmtNum(item.c)}</td>
        <td class="num"><strong>${fmtPct(item.c, item.n)}</strong></td>
        <td>${item.note}</td>
      </tr>
    `;
  });


  // Tabel 10 Indikator PHBS Tatanan Rumah Tangga (PHBS_1 s.d. PHBS_10) & Klasifikasi Permenkes 2269/2011
  let tbPhbs = document.querySelector("#tblIndikatorPhbs tbody");
  if (!tbPhbs) {
    const tab2 = document.getElementById("tab-indikator");
    if (tab2) {
      const cardDiv = document.createElement("div");
      cardDiv.className = "card mt-20";
      cardDiv.id = "cardIndikatorPhbs";
      cardDiv.innerHTML = `
        <div class="card-header">
          <div>
            <h3>B. Rekapitulasi 10 Indikator PHBS Tatanan Rumah Tangga (Permenkes No. 2269/Menkes/Per/XI/2011)</h3>
            <span class="card-hint">Sasaran valid (N) pada PHBS 1–3 mengecualikan N/A. RUTA dikategorikan <strong>Ber-PHBS</strong> jika memenuhi 100% indikator yang berlaku pada RUTA tersebut.</span>
          </div>
          <button id="btnDownloadPhbs" class="btn btn-primary btn-sm">&#11015; Unduh Rekap PHBS (.xlsx)</button>
        </div>
        <div id="phbsSummaryBanner" class="kpi-grid" style="margin-bottom: 14px; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));"></div>
        <div class="table-responsive">
          <table class="data-table" id="tblIndikatorPhbs">
            <thead>
              <tr>
                <th>No.</th>
                <th>Kode</th>
                <th>10 Indikator PHBS Rumah Tangga</th>
                <th class="num">Sasaran Valid (N)</th>
                <th class="num">Memenuhi / Ya (n)</th>
                <th class="num">Tidak Memenuhi</th>
                <th class="num">N/A (Tidak Berlaku)</th>
                <th class="num">Persentase (%)</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
      `;
      const firstCard = tab2.querySelector(".card");
      if (firstCard && firstCard.nextSibling) {
        tab2.insertBefore(cardDiv, firstCard.nextSibling);
      } else {
        tab2.appendChild(cardDiv);
      }
      tbPhbs = cardDiv.querySelector("tbody");
      const dynBtn = cardDiv.querySelector("#btnDownloadPhbs");
      if (dynBtn) dynBtn.addEventListener("click", exportPhbsExcel);
    }
  }

  // Hitung status Ber-PHBS vs Belum Ber-PHBS per RUTA sesuai Permenkes 2269/2011
  const phbsSummary = computePhbsSummary(rutas);
  const bannerEl = document.getElementById("phbsSummaryBanner");
  if (bannerEl) {
    bannerEl.innerHTML = `
      <div class="kpi-card accent-navy" style="padding: 12px 14px;">
        <span class="kpi-label">Total RUTA Dinilai PHBS</span>
        <div class="kpi-value" style="font-size: 22px;">${fmtNum(phbsSummary.totalEvaluated)}</div>
        <span class="kpi-sub">Dari ${fmtNum(rutas.length)} RUTA cakupan aktif</span>
      </div>
      <div class="kpi-card accent-emerald" style="padding: 12px 14px; background: #ecfdf5;">
        <span class="kpi-label" style="color: #065f46;">Rumah Tangga Ber-PHBS</span>
        <div class="kpi-value" style="font-size: 22px; color: #059669;">${fmtNum(phbsSummary.berPhbsCount)} <small style="font-size: 14px;">(${fmtPct(phbsSummary.berPhbsCount, phbsSummary.totalEvaluated)})</small></div>
        <span class="kpi-sub" style="color: #047857;">Memenuhi 100% indikator PHBS yang berlaku</span>
      </div>
      <div class="kpi-card accent-red" style="padding: 12px 14px; background: #fef2f2;">
        <span class="kpi-label" style="color: #991b1b;">Rumah Tangga Belum Ber-PHBS</span>
        <div class="kpi-value" style="font-size: 22px; color: #dc2626;">${fmtNum(phbsSummary.belumPhbsCount)} <small style="font-size: 14px;">(${fmtPct(phbsSummary.belumPhbsCount, phbsSummary.totalEvaluated)})</small></div>
        <span class="kpi-sub" style="color: #b91c1c;">Masih ada &ge;1 indikator berlaku belum terpenuhi</span>
      </div>
      <div class="kpi-card accent-teal" style="padding: 12px 14px;">
        <span class="kpi-label">Rata-rata Pemenuhan Indikator</span>
        <div class="kpi-value" style="font-size: 22px;">${phbsSummary.avgCompliancePct}</div>
        <span class="kpi-sub">Rata-rata proporsi indikator terpenuhi per RUTA</span>
      </div>
    `;
  }

  if (tbPhbs) {
    tbPhbs.innerHTML = "";
    phbsSummary.indicators.forEach((p, idx) => {
      tbPhbs.innerHTML += `
        <tr>
          <td>${idx + 1}</td>
          <td><code>${p.code}</code></td>
          <td><strong>${p.label}</strong></td>
          <td class="num">${fmtNum(p.validN)}</td>
          <td class="num">${fmtNum(p.yaCount)}</td>
          <td class="num">${fmtNum(p.tidakCount)}</td>
          <td class="num">${p.hasNA ? fmtNum(p.naCount) : "-"}</td>
          <td class="num"><strong>${fmtPct(p.yaCount, p.validN)}</strong></td>
        </tr>
      `;
    });
  }

  // Tabel Siklus Hidup
  const tbS = document.querySelector("#tblIndikatorSiklus tbody");
  tbS.innerHTML = "";

  const wusList = inds.filter(i => cleanText(i.Modul_Kategori).startsWith("2="));
  const pusTidakHamil = wusList.filter(i => cleanText(i.ART_StatusKawin).startsWith("2=") && !cleanText(i.C3).startsWith("1="));
  const kbAktif = pusTidakHamil.filter(i => cleanText(i.C4).startsWith("1="));
  const bumilList = wusList.filter(i => cleanText(i.C3).startsWith("1="));

  const balitaList = inds.filter(i => cleanText(i.Modul_Kategori).startsWith("3="));
  const idlLengkap = balitaList.filter(i => cleanText(i.E3).startsWith("1="));
  const asiEks = balitaList.filter(i => cleanText(i.E5).startsWith("1="));

  const remajaList = inds.filter(i => cleanText(i.Modul_Kategori).startsWith("4="));
  const remajaBebasRokok = remajaList.filter(i => cleanText(i.F12_RokokVape).startsWith("1="));

  const lansiaList = inds.filter(i => cleanText(i.Modul_Kategori).startsWith("5="));
  const lansiaHt = lansiaList.filter(i => cleanText(i.H1_Hipertensi).startsWith("1=") || cleanText(i.H1_Hipertensi).startsWith("2="));
  const lansiaHtRutin = lansiaList.filter(i => cleanText(i.H1_Hipertensi).startsWith("1="));

  const sIndicators = [
    { grp: "WUS / PUS (Modul C-D)", name: "Peserta KB Aktif (PUS Tidak Hamil)", n: pusTidakHamil.length, c: kbAktif.length, note: `Total WUS terdata: ${wusList.length} • Ibu Hamil terdeteksi: ${bumilList.length}` },
    { grp: "Balita 0–5 Thn (Modul E)", name: "Imunisasi Dasar Lengkap (IDL)", n: balitaList.length, c: idlLengkap.length, note: `Belum lengkap: ${balitaList.filter(i => cleanText(i.E3).startsWith("2=")).length} • Belum sama sekali: ${balitaList.filter(i => cleanText(i.E3).startsWith("3=")).length}` },
    { grp: "Balita 0–5 Thn (Modul E)", name: "Riwayat ASI Eksklusif", n: balitaList.length, c: asiEks.length, note: `Memiliki Buku KIA: ${balitaList.filter(i => cleanText(i.E1).startsWith("1=")).length} balita` },
    { grp: "Remaja 10–19 Thn (Modul F)", name: "Remaja Bebas Rokok / Vape", n: remajaList.length, c: remajaBebasRokok.length, note: `Pernah coba: ${remajaList.filter(i => cleanText(i.F12_RokokVape).startsWith("2=")).length} • Aktif merokok/vape: ${remajaList.filter(i => cleanText(i.F12_RokokVape).startsWith("3=")).length}` },
    { grp: "Lansia 60+ Thn (Modul G-H)", name: "Lansia Hipertensi Berobat Rutin", n: lansiaHt.length, c: lansiaHtRutin.length, note: `Total Lansia: ${lansiaList.length} • Hipertensi tidak rutin berobat: ${lansiaHt.length - lansiaHtRutin.length}` }
  ];

  sIndicators.forEach((item, idx) => {
    tbS.innerHTML += `
      <tr>
        <td>${idx + 1}</td>
        <td>${item.grp}</td>
        <td><strong>${item.name}</strong></td>
        <td class="num">${fmtNum(item.n)}</td>
        <td class="num">${fmtNum(item.c)}</td>
        <td class="num"><strong>${fmtPct(item.c, item.n)}</strong></td>
        <td>${item.note}</td>
      </tr>
    `;
  });
}

function renderTab3DusunKader(rutas, inds, audits) {
  // Tabel Dusun
  const dusunMap = new Map();
  rutas.forEach(r => {
    const key = `${r._Puskesmas}|${r._DesaBaku}|${r._DusunBaku}`;
    if (!dusunMap.has(key)) {
      dusunMap.set(key, { pkm: r._Puskesmas, desa: r._DesaBaku, dusun: r._DusunBaku, ruta: 0, art: 0, ind: 0 });
    }
    const obj = dusunMap.get(key);
    obj.ruta++;
    const v = parseInt(r.Jml_ART, 10);
    if (!isNaN(v) && v > 0 && v <= 25) obj.art += v;
  });

  inds.forEach(i => {
    const key = `${i._Puskesmas}|${i._DesaBaku}|${i._DusunBaku}`;
    if (!dusunMap.has(key)) {
      dusunMap.set(key, { pkm: i._Puskesmas, desa: i._DesaBaku, dusun: i._DusunBaku, ruta: 0, art: 0, ind: 0 });
    }
    dusunMap.get(key).ind++;
  });

  const tbD = document.querySelector("#tblDusun tbody");
  tbD.innerHTML = "";
  Array.from(dusunMap.values())
    .sort((a, b) => b.ruta - a.ruta || b.ind - a.ind)
    .forEach(d => {
      tbD.innerHTML += `
        <tr>
          <td>${d.pkm}</td>
          <td>${d.desa}</td>
          <td><strong>${d.dusun}</strong></td>
          <td class="num">${fmtNum(d.ruta)}</td>
          <td class="num">${fmtNum(d.art)}</td>
          <td class="num">${fmtNum(d.ind)}</td>
        </tr>
      `;
    });

  // Tabel Kader
  const kaderMap = new Map();
  rutas.forEach(r => {
    const key = `${r._Puskesmas}|${r._KaderBaku}`;
    if (!kaderMap.has(key)) kaderMap.set(key, { pkm: r._Puskesmas, kader: r._KaderBaku, ruta: 0, ind: 0, audit: 0 });
    kaderMap.get(key).ruta++;
  });
  inds.forEach(i => {
    const key = `${i._Puskesmas}|${i._KaderBaku}`;
    if (!kaderMap.has(key)) kaderMap.set(key, { pkm: i._Puskesmas, kader: i._KaderBaku, ruta: 0, ind: 0, audit: 0 });
    kaderMap.get(key).ind++;
  });
  audits.forEach(a => {
    const key = `${a.puskesmas}|${a.kader}`;
    if (kaderMap.has(key)) kaderMap.get(key).audit++;
  });

  const tbK = document.querySelector("#tblKader tbody");
  tbK.innerHTML = "";
  Array.from(kaderMap.values())
    .sort((a, b) => b.ruta - a.ruta || b.ind - a.ind)
    .forEach(k => {
      const ratio = k.ruta > 0 ? (k.ind / k.ruta).toFixed(2) : "-";
      tbK.innerHTML += `
        <tr>
          <td><strong>${k.kader}</strong></td>
          <td>${k.pkm}</td>
          <td class="num">${fmtNum(k.ruta)}</td>
          <td class="num">${fmtNum(k.ind)}</td>
          <td class="num">${ratio}</td>
          <td class="num"><span class="pill ${k.audit > 0 ? 'pill-med' : 'pill-ok'}">${fmtNum(k.audit)}</span></td>
        </tr>
      `;
    });
}

function renderTab4Audit(audits) {
  const strip = document.getElementById("auditSummaryStrip");
  const typeSelect = document.getElementById("filterAuditType");
  const curType = typeSelect.value;

  const counts = {};
  audits.forEach(a => { counts[a.kategori] = (counts[a.kategori] || 0) + 1; });

  strip.innerHTML = "";
  typeSelect.innerHTML = `<option value="ALL">Semua Kategori Anomali (${audits.length})</option>`;
  Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .forEach(([kat, cnt]) => {
      const isHigh = /Orphan|Duplikasi|Salah Modul|Nama Ibu|Banyak KK/.test(kat);
      strip.innerHTML += `
        <div class="audit-box ${isHigh ? 'high' : ''}">
          <div class="a-count">${fmtNum(cnt)}</div>
          <div class="a-title">${kat}</div>
        </div>
      `;
      typeSelect.innerHTML += `<option value="${kat}">${kat} (${cnt})</option>`;
    });

  if (counts[curType]) typeSelect.value = curType;
  filterAndRenderAuditRows(audits);
}

function filterAndRenderAuditRows(audits) {
  const typeVal = document.getElementById("filterAuditType").value;
  const q = document.getElementById("searchAuditInput").value.trim().toLowerCase();

  const filtered = audits.filter(a => {
    if (typeVal !== "ALL" && a.kategori !== typeVal) return false;
    if (q) {
      const hay = `${a.idRuta} ${a.nama} ${a.idResponden} ${a.kader} ${a.puskesmas} ${a.keterangan}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const tbA = document.querySelector("#tblAuditLog tbody");
  tbA.innerHTML = "";
  filtered.slice(0, 500).forEach((a, idx) => {
    tbA.innerHTML += `
      <tr>
        <td>${idx + 1}</td>
        <td><span class="pill ${a.prioritas === 'Tinggi' ? 'pill-high' : 'pill-med'}">${a.prioritas}</span></td>
        <td><strong>${a.kategori}</strong></td>
        <td>${a.puskesmas}</td>
        <td>${a.tabel}</td>
        <td><code>${a.idResponden}</code></td>
        <td><code>${a.idRuta}</code></td>
        <td>${a.nama}</td>
        <td>${a.kader}</td>
        <td>${a.keterangan}</td>
      </tr>
    `;
  });
}

// ============================================================================
// 4. MASTER WILAYAH & IMPOR MATRIKS EXCEL (.xlsx)
// ============================================================================
function renderTab5MasterWilayah() {
  const tb = document.querySelector("#tblMasterWilayah tbody");
  tb.innerHTML = "";
  const pkmOptions = [
    "PKM Banggae I", "PKM Totoli", "PKM Banggae II", "PKM Lembang",
    "PKM Pamboang", "PKM Sendana I", "PKM Tammerodo", "PKM Sendana II",
    "PKM Malunda", "PKM Ulumanda", "PKM Salutambung"
  ];

  state.wilayahMaster.forEach((w, idx) => {
    const opts = pkmOptions.map(p => `<option value="${p}" ${w.puskesmas === p ? "selected" : ""}>${p}</option>`).join("");
    tb.innerHTML += `
      <tr>
        <td>${idx + 1}</td>
        <td><input class="tbl-input" data-idx="${idx}" data-field="kodeKec" value="${w.kodeKec || ""}" /></td>
        <td><input class="tbl-input" data-idx="${idx}" data-field="kecamatan" value="${w.kecamatan || ""}" /></td>
        <td>
          <select class="tbl-input" data-idx="${idx}" data-field="puskesmas">
            ${opts}
          </select>
        </td>
        <td><input class="tbl-input" data-idx="${idx}" data-field="desa" value="${w.desa || ""}" /></td>
        <td><input class="tbl-input" data-idx="${idx}" data-field="alias" value="${w.alias || ""}" /></td>
        <td><input type="number" class="tbl-input-num" data-idx="${idx}" data-field="targetRuta" value="${w.targetRuta || 0}" /></td>
        <td><input type="number" class="tbl-input-num" data-idx="${idx}" data-field="targetInd" value="${w.targetInd || 0}" /></td>
        <td><button class="btn btn-outline btn-sm" onclick="deleteWilayahRow(${idx})">Hapus</button></td>
      </tr>
    `;
  });

  tb.querySelectorAll("input, select").forEach(el => {
    el.addEventListener("change", async (e) => {
      const idx = Number(e.target.dataset.idx);
      const field = e.target.dataset.field;
      const val = e.target.type === "number" ? Number(e.target.value) : e.target.value;
      state.wilayahMaster[idx][field] = val;
      relinkAndRefreshAll();
      await saveStateToDB();
    });
  });
}

window.deleteWilayahRow = async function(idx) {
  state.wilayahMaster.splice(idx, 1);
  relinkAndRefreshAll();
  await saveStateToDB();
};

function handleImportMasterExcel(file) {
  const reader = new FileReader();
  reader.onload = async (e) => {
    const data = new Uint8Array(e.target.result);
    const wb = XLSX.read(data, { type: "array" });
    const sheetName = wb.SheetNames[0];
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1 });

    // Cari baris header (yang memuat "Nama Puskesmas")
    let headerIdx = rows.findIndex(r => Array.isArray(r) && r.some(c => String(c || "").toLowerCase().includes("nama puskesmas")));
    if (headerIdx === -1) headerIdx = 5;

    const newMaster = [];
    for (let i = headerIdx + 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r || r.length < 6) continue;
      const pkm = cleanText(r[3]);
      const desa = cleanText(r[5]);
      if (!pkm || !desa || desa.startsWith("[Isi") || pkm.toUpperCase().includes("TOTAL")) continue;

      newMaster.push({
        kodeKec: cleanText(r[1]),
        kecamatan: cleanText(r[2]),
        puskesmas: pkm,
        desa: desa,
        alias: cleanText(r[6]),
        targetRuta: Number(r[7]) || 0,
        targetInd: Number(r[8]) || 0
      });
    }

    if (newMaster.length > 0) {
      state.wilayahMaster = newMaster;
      relinkAndRefreshAll();
      await saveStateToDB();
      alert(`Berhasil mengimpor ${newMaster.length} baris pemetaan Desa/Kelurahan ke Puskesmas dari file Excel!`);
    } else {
      alert("Tidak ditemukan baris wilayah valid pada file Excel tersebut. Pastikan format kolom sesuai template.");
    }
  };
  reader.readAsArrayBuffer(file);
}

// ============================================================================
// 5. EXPORT FUNCTIONS (.xlsx, .csv, .sadar)
// ============================================================================
function exportFullExcel(auditOnly = false) {
  const wb = XLSX.utils.book_new();
  const { rutas, inds, audits, pkmVal } = getFilteredData();
  const prefix = pkmVal === "ALL" ? "Kab_Majene" : pkmVal.replace(/\s+/g, "_");

  if (!auditOnly) {
    // Sheet 1: Rekap per Puskesmas
    const pkmRows = Array.from(document.querySelectorAll("#tblRekapPkm tbody tr")).map(tr => {
      const tds = Array.from(tr.querySelectorAll("td")).map(td => td.innerText.trim());
      return {
        No: tds[0], Puskesmas: tds[1], Kecamatan: tds[2],
        RUTA: tds[3], RUTA_Unik: tds[4], Target_RUTA: tds[5], Cap_Target: tds[6],
        ART_Form: tds[7], Individu: tds[8], Orphan: tds[9],
        JKN_Pct: tds[10], Bebas_Rokok_Pct: tds[11], CTPS_Pct: tds[12], Temuan_Audit: tds[13]
      };
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(pkmRows), "1_Rekap_Puskesmas");

    // Sheet 2: Data RUTA Terpetakan
    const cleanRutas = rutas.map(({ _SourceFile, ...rest }) => rest);
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(cleanRutas), "2_Data_RUTA");

    // Sheet 3: Data Individu Terpetakan
    const cleanInds = inds.map(({ _SourceFile, _OverridePkm, ...rest }) => rest);
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(cleanInds), "3_Data_Individu");

    // Sheet 4: Rekap 10 Indikator PHBS & Klasifikasi Ber-PHBS
    const phbsSum = computePhbsSummary(rutas);
    const phbsRows = phbsSum.indicators.map((p, idx) => ({
      No: idx + 1,
      Kode: p.code,
      Indikator_PHBS: p.label,
      Sasaran_Valid_N: p.validN,
      Memenuhi_Ya: p.yaCount,
      Tidak_Memenuhi: p.tidakCount,
      NA_Tidak_Berlaku: p.hasNA ? p.naCount : "-",
      Persentase: p.validN > 0 ? Number(((p.yaCount / p.validN) * 100).toFixed(1)) : 0
    }));
    phbsRows.push({
      No: "",
      Kode: "RINGKASAN",
      Indikator_PHBS: `RUTA Ber-PHBS: ${phbsSum.berPhbsCount} (${fmtPct(phbsSum.berPhbsCount, phbsSum.totalEvaluated)}) | Belum Ber-PHBS: ${phbsSum.belumPhbsCount} (${fmtPct(phbsSum.belumPhbsCount, phbsSum.totalEvaluated)})`,
      Sasaran_Valid_N: phbsSum.totalEvaluated,
      Memenuhi_Ya: phbsSum.berPhbsCount,
      Tidak_Memenuhi: phbsSum.belumPhbsCount,
      NA_Tidak_Berlaku: "-",
      Persentase: phbsSum.totalEvaluated > 0 ? Number(((phbsSum.berPhbsCount / phbsSum.totalEvaluated) * 100).toFixed(1)) : 0
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(phbsRows), "4_Rekap_10_Indikator_PHBS");
  }

  // Sheet Audit Anomali
  const auditRows = audits.map((a, i) => ({
    No: i + 1,
    Prioritas: a.prioritas,
    Kategori_Anomali: a.kategori,
    Puskesmas: a.puskesmas,
    Tabel: a.tabel,
    ID_Responden: a.idResponden,
    ID_RUTA_No_KK: a.idRuta,
    Nama_KK_Individu: a.nama,
    Petugas_Pendata: a.kader,
    Keterangan_Tindak_Lanjut: a.keterangan
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(auditRows), auditOnly ? "Log_Audit_Anomali" : "5_Log_Audit_Anomali");

  const fname = auditOnly
    ? `Log_Audit_Anomali_SADAR_${prefix}.xlsx`
    : `Rekap_Lengkap_SADAR_${prefix}.xlsx`;
  XLSX.writeFile(wb, fname);
}


function exportHtmlTableToExcel(tableSelector, sheetName, filePrefix) {
  const { pkmVal } = getFilteredData();
  const scope = pkmVal === "ALL" ? "Kab_Majene" : pkmVal.replace(/\s+/g, "_");
  const table = document.querySelector(tableSelector);
  if (!table) return;
  const wb = XLSX.utils.table_to_book(table, { sheet: sheetName });
  XLSX.writeFile(wb, `${filePrefix}_${scope}.xlsx`);
}

function exportPhbsExcel() {
  const { rutas, pkmVal } = getFilteredData();
  const scope = pkmVal === "ALL" ? "Kab_Majene" : pkmVal.replace(/\s+/g, "_");
  const phbsSum = computePhbsSummary(rutas);
  const wb = XLSX.utils.book_new();

  // Sheet 1: Ringkasan Status Rumah Tangga Ber-PHBS (Permenkes 2269/2011)
  const summarySheet = [
    {
      Kategori_Klasifikasi_Permenkes_2269_2011: "Rumah Tangga Ber-PHBS (Memenuhi 100% Indikator Berlaku)",
      Jumlah_RUTA: phbsSum.berPhbsCount,
      Total_RUTA_Dinilai: phbsSum.totalEvaluated,
      Persentase: fmtPct(phbsSum.berPhbsCount, phbsSum.totalEvaluated)
    },
    {
      Kategori_Klasifikasi_Permenkes_2269_2011: "Rumah Tangga Belum Ber-PHBS (< 100% Indikator Berlaku)",
      Jumlah_RUTA: phbsSum.belumPhbsCount,
      Total_RUTA_Dinilai: phbsSum.totalEvaluated,
      Persentase: fmtPct(phbsSum.belumPhbsCount, phbsSum.totalEvaluated)
    },
    {
      Kategori_Klasifikasi_Permenkes_2269_2011: "Total Keseluruhan RUTA Dinilai",
      Jumlah_RUTA: phbsSum.totalEvaluated,
      Total_RUTA_Dinilai: phbsSum.totalEvaluated,
      Persentase: "100,0%"
    }
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summarySheet), "1_Status_BerPHBS");

  // Sheet 2: Rekap 10 Indikator PHBS
  const indRows = phbsSum.indicators.map((p, idx) => ({
    No: idx + 1,
    Kode: p.code,
    Indikator_PHBS_Rumah_Tangga: p.label,
    Sasaran_Valid_N: p.validN,
    Memenuhi_Ya_n: p.yaCount,
    Tidak_Memenuhi: p.tidakCount,
    NA_Tidak_Berlaku: p.hasNA ? p.naCount : "-",
    Persentase: fmtPct(p.yaCount, p.validN)
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(indRows), "2_Rekap_10_Indikator");

  // Sheet 3: Rincian Klasifikasi per KK / RUTA (untuk intervensi lapangan)
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(phbsSum.rutaDetails), "3_Rincian_per_RUTA");

  XLSX.writeFile(wb, `Rekap_10_Indikator_PHBS_${scope}.xlsx`);
}

function downloadBlob(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function exportMasterCsv(type) {
  const { rutas, inds, pkmVal } = getFilteredData();
  const prefix = pkmVal === "ALL" ? "Kab_Majene" : pkmVal.replace(/\s+/g, "_");
  if (type === "RUTA") {
    const csv = Papa.unparse(rutas);
    downloadBlob(csv, `Master_SADAR_RUTA_${prefix}.csv`, "text/csv;charset=utf-8;");
  } else {
    const csv = Papa.unparse(inds);
    downloadBlob(csv, `Master_SADAR_Individu_${prefix}.csv`, "text/csv;charset=utf-8;");
  }
}

function exportMasterSadarJson() {
  const { rutas, inds, pkmVal } = getFilteredData();
  const prefix = pkmVal === "ALL" ? "Kab_Majene" : pkmVal.replace(/\s+/g, "_");
  const payload = {
    exportedAt: new Date().toISOString(),
    scope: pkmVal,
    ruta: rutas,
    individu: inds
  };
  downloadBlob(JSON.stringify(payload, null, 2), `Master_Gabungan_SADAR_${prefix}.sadar`, "application/json");
}

function exportMasterWilayahExcel() {
  const wb = XLSX.utils.book_new();
  const rows = state.wilayahMaster.map((w, i) => ({
    "No.": i + 1,
    "Kode Kec. KK (6 Digit)": w.kodeKec,
    "Nama Kecamatan": w.kecamatan,
    "Nama Puskesmas": w.puskesmas,
    "Kode Wilayah Desa (10 Digit - Opsional)": "",
    "Nama Desa / Kelurahan (Sesuai Form SADAR)": w.desa,
    "Alias / Variasi Ejaan Desa (Pisahkan Koma)": w.alias,
    "Target Sasaran RUTA (KK)": w.targetRuta || 0,
    "Target Sasaran Individu (Jiwa)": w.targetInd || 0
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), "Master_Wilayah_PKM_Majene");
  XLSX.writeFile(wb, "Matriks_Wilayah_Puskesmas_Majene_SADAR_Updated.xlsx");
}


// ============================================================================
// 5B. TAB KHUSUS: DESKRIPSI VARIABEL (NUMERIK / KATEGORIK) RUTA & INDIVIDU
// ============================================================================
const RUTA_VAR_LABELS = {
  P_Pendata: "Petugas / Kader Pendata",
  ID_Ruta: "ID RUTA / No. KK",
  Kecamatan: "Kecamatan",
  Desa_Kel: "Desa / Kelurahan",
  Dusun_Ling: "Dusun / Lingkungan",
  KK_Nama: "Nama Kepala Keluarga",
  Jml_ART: "Jumlah Anggota Rumah Tangga (ART)",
  B1: "B1 - Anggota Hipertensi Terdiagnosis",
  B2: "B2 - Anggota Diabetes Terdiagnosis",
  B3: "B3 - Anggota ODGJ",
  B4: "B4 - Anggota Disabilitas",
  B5: "B5 - Perilaku Merokok dalam Rumah",
  B6: "B6 - Aktivitas Fisik Keluarga",
  B7: "B7 - Konsumsi Buah & Sayur",
  B8: "B8 - Gejala Batuk >= 2 Minggu (Suspek TB)",
  B9: "B9 - Sumber Air Minum",
  B10: "B10 - Akses Air Bersih Layak & Cukup",
  B11: "B11 - Jamban Sehat / Bebas BABS",
  B12: "B12 - Ketersediaan Sarana CTPS",
  B13: "B13 - Pengelolaan Sampah",
  B14: "B14 - Pengelolaan Limbah Cair (SPAL)",
  B15: "B15 - Ventilasi Rumah",
  B16: "B16 - Kepadatan Hunian",
  B17: "B17 - Risiko Kesehatan Lainnya",
  B17_Ket: "B17 - Keterangan Risiko Lain",
  PHBS_1: "PHBS 1 - Persalinan Ditolong Nakes",
  PHBS_2: "PHBS 2 - Pemberian ASI Eksklusif",
  PHBS_3: "PHBS 3 - Menimbang Balita Setiap Bulan",
  PHBS_4: "PHBS 4 - Menggunakan Air Bersih",
  PHBS_5: "PHBS 5 - Cuci Tangan Air Mengalir & Sabun",
  PHBS_6: "PHBS 6 - Menggunakan Jamban Sehat",
  PHBS_7: "PHBS 7 - Memberantas Jentik Nyamuk",
  PHBS_8: "PHBS 8 - Makan Buah & Sayur Setiap Hari",
  PHBS_9: "PHBS 9 - Aktivitas Fisik Setiap Hari",
  PHBS_10: "PHBS 10 - Tidak Merokok di Dalam Rumah"
};

const IND_VAR_LABELS = {
  P_Pendata: "Petugas / Kader Pendata",
  ID_Ruta: "ID RUTA / No. KK",
  ART_Nama: "Nama Anggota Rumah Tangga",
  ART_Hubungan: "Hubungan dengan KK",
  ART_StatusKawin: "Status Perkawinan",
  ART_UsiaKawin1: "Usia Perkawinan Pertama",
  ART_JK: "Jenis Kelamin",
  ART_Usia: "Usia (Tahun)",
  ART_Pekerjaan: "Pekerjaan",
  ART_Pendidikan: "Pendidikan Terakhir",
  ART_Agama: "Agama",
  ART_JKN: "Kepesertaan JKN / Asuransi",
  ART_Faskes: "Faskes Terdaftar",
  Modul_Kategori: "Kategori Modul Siklus Hidup",
  E0_UsiaBulan: "E0 - Usia Balita (Bulan)",
  E1: "E1 - Kepemilikan Buku KIA",
  E3: "E3 - Status Imunisasi Dasar Lengkap",
  E5: "E5 - Riwayat ASI Eksklusif",
  F1_TB: "F1 - Tinggi Badan Remaja (cm)",
  F1_BB: "F1 - Berat Badan Remaja (kg)",
  F12_RokokVape: "F12 - Perilaku Merokok / Vape Remaja",
  H1_Hipertensi: "H1 - Hipertensi Lansia",
  H2_Diabetes: "H2 - Diabetes Melitus Lansia",
  H3_ODGJ: "H3 - ODGJ Lansia"
};

const DESKRIPSI_EXCLUDE_KEYS = new Set([
  "_Puskesmas", "_DesaBaku", "_DusunBaku", "_KaderBaku",
  "_OverridePkm", "_SourceFile", "_AutoCorrectedDesaFrom", "_IsOrphan",
  "ID_Responden", "ID_Ruta", "KK_Nama", "ART_Nama", "Timestamp", "Tanggal"
]);

function parseNumericStrict(raw) {
  if (raw === null || raw === undefined) return null;
  const s = String(raw).trim().replace(/,/g, ".");
  if (!s || /^[-.]$/.test(s)) return null;
  // Tolak kode pilihan seperti "1=Ya", "2=Tidak" atau No. KK 16 digit
  if (/[a-zA-Z=]/.test(s)) return null;
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return n;
}

function computeVariableStats(records, varKey, labelMap, forceType = "AUTO") {
  const nonEmpty = [];
  let missingCount = 0;

  records.forEach(r => {
    const raw = r[varKey];
    const str = raw === null || raw === undefined ? "" : String(raw).trim();
    if (!str) {
      missingCount++;
    } else {
      nonEmpty.push(str);
    }
  });

  const validN = nonEmpty.length;
  const totalN = records.length;
  const missingPct = totalN > 0 ? (missingCount / totalN) * 100 : 0;

  const numVals = [];
  nonEmpty.forEach(v => {
    const n = parseNumericStrict(v);
    if (n !== null) numVals.push(n);
  });

  const numericRatio = validN > 0 ? numVals.length / validN : 0;
  let varType = "KATEGORIK";
  if (forceType === "NUMERIK") {
    varType = "NUMERIK";
  } else if (forceType === "KATEGORIK") {
    varType = "KATEGORIK";
  } else {
    // Deteksi otomatis: numerik jika >= 85% nilai berupa angka murni & bukan biner/kode 1..2 saja
    const uniqNums = new Set(numVals);
    if (numericRatio >= 0.85 && validN > 0 && (uniqNums.size > 4 || /usia|umur|jml|jumlah|tb|bb|tinggi|berat|bulan/i.test(varKey))) {
      varType = "NUMERIK";
    }
  }

  const label = labelMap[varKey] || varKey;

  if (varType === "NUMERIK" && numVals.length > 0) {
    const sorted = [...numVals].sort((a, b) => a - b);
    const n = sorted.length;
    const sum = sorted.reduce((a, b) => a + b, 0);
    const mean = sum / n;
    const median = n % 2 === 1 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    const min = sorted[0];
    const max = sorted[n - 1];
    const q1 = sorted[Math.floor((n - 1) * 0.25)];
    const q3 = sorted[Math.floor((n - 1) * 0.75)];
    const variance = n > 1 ? sorted.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / (n - 1) : 0;
    const sd = Math.sqrt(variance);
    return {
      varKey, label, varType: "NUMERIK",
      totalN, validN, missingCount, missingPct,
      mean, sd, median, min, max, q1, q3,
      categories: []
    };
  }

  // Hitung distribusi frekuensi kategorik
  const freqMap = new Map();
  nonEmpty.forEach(v => {
    freqMap.set(v, (freqMap.get(v) || 0) + 1);
  });
  const categories = Array.from(freqMap.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([val, count]) => ({
      value: val,
      count,
      pct: validN > 0 ? (count / validN) * 100 : 0
    }));

  return {
    varKey, label, varType: "KATEGORIK",
    totalN, validN, missingCount, missingPct,
    categories
  };
}

function getAllDeskripsiStats(source = "RUTA") {
  const { rutas, inds } = getFilteredData();
  const records = source === "INDIVIDU" ? inds : rutas;
  const labelMap = source === "INDIVIDU" ? IND_VAR_LABELS : RUTA_VAR_LABELS;
  const keySet = new Set();

  records.forEach(r => {
    Object.keys(r).forEach(k => {
      if (!DESKRIPSI_EXCLUDE_KEYS.has(k) && !k.startsWith("_")) {
        keySet.add(k);
      }
    });
  });

  const keys = Array.from(keySet).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  return keys.map(k => computeVariableStats(records, k, labelMap));
}

function ensureTabDeskripsiDOM() {
  if (document.getElementById("tab-deskripsi")) return;

  // 1. Tambahkan tombol tab pada .nav-tabs
  const navTabs = document.querySelector(".tabs-inner") || document.querySelector(".tabs-nav") || document.querySelector(".nav-tabs");
  if (navTabs) {
    const btn = document.createElement("button");
    btn.className = "tab-btn";
    btn.dataset.tab = "tab-deskripsi";
    btn.id = "btnTabDeskripsi";
    btn.innerHTML = "&#128202; Deskripsi Variabel";
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      const pane = document.getElementById("tab-deskripsi");
      if (pane) pane.classList.add("active");
      renderTabDeskripsi();
    });
    const masterBtn = navTabs.querySelector('[data-tab="tab-master"]');
    if (masterBtn) navTabs.insertBefore(btn, masterBtn);
    else navTabs.appendChild(btn);
  }

  // 2. Tambahkan container tab-pane
  const tabMaster = document.getElementById("tab-master");
  const parent = tabMaster ? tabMaster.parentElement : document.querySelector("main") || document.body;
  const pane = document.createElement("section");
  pane.id = "tab-deskripsi";
  pane.className = "tab-pane";
  pane.innerHTML = `
    <div class="card">
      <div class="card-header" style="flex-wrap:wrap; gap:12px;">
        <div>
          <h3>Deskripsi Statistik per Pertanyaan Kuesioner (Numerik &amp; Kategorik)</h3>
          <span class="card-hint">Menampilkan jumlah valid (n), missing, Mean / SD / Median / Min–Max untuk variabel numerik, serta distribusi frekuensi (n &amp; %) untuk variabel kategorik sesuai filter wilayah aktif.</span>
        </div>
        <button id="btnDownloadDeskripsi" class="btn btn-primary btn-sm">&#11015; Unduh Deskripsi (.xlsx)</button>
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center; margin-bottom:16px;">
        <select id="deskSourceSelect" class="tbl-input" style="max-width:220px;">
          <option value="RUTA">Tabel RUTA (Rumah Tangga)</option>
          <option value="INDIVIDU">Tabel Individu (ART / Siklus Hidup)</option>
        </select>
        <select id="deskTypeFilter" class="tbl-input" style="max-width:200px;">
          <option value="ALL">Semua Tipe (Numerik &amp; Kategorik)</option>
          <option value="NUMERIK">Hanya Variabel Numerik</option>
          <option value="KATEGORIK">Hanya Variabel Kategorik</option>
        </select>
        <input id="deskSearchInput" class="tbl-input" type="text" placeholder="Cari kode/nama pertanyaan (misal: Usia, PHBS, B5)..." style="flex:1; min-width:220px;" />
      </div>
      <div id="deskSummaryGrid" class="kpi-grid" style="margin-bottom:18px; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr));"></div>

      <div id="deskNumericSection" class="mb-20">
        <h4 style="margin:0 0 10px 0; color:var(--navy, #1e3a5f);">A. Variabel Numerik (Statistik Deskriptif)</h4>
        <div class="table-responsive">
          <table class="data-table" id="tblDeskNumerik">
            <thead>
              <tr>
                <th>No.</th>
                <th>Kode</th>
                <th>Nama Pertanyaan / Variabel</th>
                <th class="num">Valid (n)</th>
                <th class="num">Missing</th>
                <th class="num">Mean</th>
                <th class="num">SD</th>
                <th class="num">Median</th>
                <th class="num">Min</th>
                <th class="num">Max</th>
                <th class="num">Q1 – Q3</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
      </div>

      <div id="deskCatSection" style="margin-top:24px;">
        <h4 style="margin:0 0 10px 0; color:var(--navy, #1e3a5f);">B. Variabel Kategorik (Distribusi Frekuensi &amp; Persentase)</h4>
        <div id="deskCatContainer"></div>
      </div>
    </div>
  `;

  if (tabMaster) parent.insertBefore(pane, tabMaster);
  else parent.appendChild(pane);

  document.getElementById("deskSourceSelect").addEventListener("change", renderTabDeskripsi);
  document.getElementById("deskTypeFilter").addEventListener("change", renderTabDeskripsi);
  document.getElementById("deskSearchInput").addEventListener("input", renderTabDeskripsi);
  document.getElementById("btnDownloadDeskripsi").addEventListener("click", exportDeskripsiExcel);
}

function renderTabDeskripsi() {
  ensureTabDeskripsiDOM();
  const pane = document.getElementById("tab-deskripsi");
  if (!pane) return;

  const source = document.getElementById("deskSourceSelect").value;
  const typeFilter = document.getElementById("deskTypeFilter").value;
  const q = document.getElementById("deskSearchInput").value.trim().toLowerCase();

  const allStats = getAllDeskripsiStats(source);
  const filtered = allStats.filter(s => {
    if (typeFilter !== "ALL" && s.varType !== typeFilter) return false;
    if (q && !`${s.varKey} ${s.label}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const numList = filtered.filter(s => s.varType === "NUMERIK");
  const catList = filtered.filter(s => s.varType === "KATEGORIK");

  // Summary KPI Strip
  const totalRecs = source === "INDIVIDU" ? getFilteredData().inds.length : getFilteredData().rutas.length;
  document.getElementById("deskSummaryGrid").innerHTML = `
    <div class="kpi-card accent-navy" style="padding:12px 14px;">
      <span class="kpi-label">Sumber Data Aktif</span>
      <div class="kpi-value" style="font-size:20px;">${source}</div>
      <span class="kpi-sub">${fmtNum(totalRecs)} baris sesuai filter</span>
    </div>
    <div class="kpi-card accent-teal" style="padding:12px 14px;">
      <span class="kpi-label">Total Variabel Terdeteksi</span>
      <div class="kpi-value" style="font-size:20px;">${fmtNum(filtered.length)}</div>
      <span class="kpi-sub">Dari ${fmtNum(allStats.length)} kolom survei</span>
    </div>
    <div class="kpi-card accent-emerald" style="padding:12px 14px;">
      <span class="kpi-label">Variabel Numerik</span>
      <div class="kpi-value" style="font-size:20px;">${fmtNum(numList.length)}</div>
      <span class="kpi-sub">Mean, SD, Median, Min–Max</span>
    </div>
    <div class="kpi-card accent-amber" style="padding:12px 14px;">
      <span class="kpi-label">Variabel Kategorik</span>
      <div class="kpi-value" style="font-size:20px;">${fmtNum(catList.length)}</div>
      <span class="kpi-sub">Distribusi Frekuensi (n &amp; %)</span>
    </div>
  `;

  // Render Numerik
  const numSection = document.getElementById("deskNumericSection");
  numSection.style.display = typeFilter === "KATEGORIK" ? "none" : "block";
  const tbNum = document.querySelector("#tblDeskNumerik tbody");
  if (numList.length === 0) {
    tbNum.innerHTML = `<tr><td colspan="11" style="text-align:center; color:#64748b; padding:16px;">Tidak ada variabel numerik yang cocok dengan filter saat ini.</td></tr>`;
  } else {
    tbNum.innerHTML = numList.map((s, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><code>${s.varKey}</code></td>
        <td><strong>${s.label}</strong></td>
        <td class="num">${fmtNum(s.validN)}</td>
        <td class="num">${fmtNum(s.missingCount)} (${s.missingPct.toFixed(1).replace(".", ",")}%)</td>
        <td class="num">${s.mean.toFixed(2).replace(".", ",")}</td>
        <td class="num">${s.sd.toFixed(2).replace(".", ",")}</td>
        <td class="num">${s.median.toFixed(2).replace(".", ",")}</td>
        <td class="num">${s.min.toLocaleString("id-ID")}</td>
        <td class="num">${s.max.toLocaleString("id-ID")}</td>
        <td class="num">${s.q1.toLocaleString("id-ID")} – ${s.q3.toLocaleString("id-ID")}</td>
      </tr>
    `).join("");
  }

  // Render Kategorik
  const catSection = document.getElementById("deskCatSection");
  catSection.style.display = typeFilter === "NUMERIK" ? "none" : "block";
  const catContainer = document.getElementById("deskCatContainer");
  if (catList.length === 0) {
    catContainer.innerHTML = `<div style="text-align:center; color:#64748b; padding:16px;">Tidak ada variabel kategorik yang cocok dengan filter saat ini.</div>`;
  } else {
    catContainer.innerHTML = catList.slice(0, 60).map(s => {
      const topCats = s.categories.slice(0, 12);
      const moreCount = s.categories.length - topCats.length;
      const rowsHtml = topCats.map(c => `
        <tr>
          <td>${c.value}</td>
          <td class="num">${fmtNum(c.count)}</td>
          <td class="num"><strong>${c.pct.toFixed(1).replace(".", ",")}%</strong></td>
          <td style="width:160px;">
            <div style="background:#e2e8f0; border-radius:4px; height:8px; overflow:hidden;">
              <div style="background:#0d9488; height:100%; width:${Math.min(100, c.pct).toFixed(1)}%;"></div>
            </div>
          </td>
        </tr>
      `).join("");
      const moreNote = moreCount > 0 ? `<div style="font-size:12px; color:#64748b; padding:6px 10px;">+ ${moreCount} kategori lainnya (termasuk lengkap pada unduhan Excel)</div>` : "";
      return `
        <div style="border:1px solid #e2e8f0; border-radius:8px; margin-bottom:14px; overflow:hidden;">
          <div style="background:#f8fafc; padding:10px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; border-bottom:1px solid #e2e8f0;">
            <div><code>${s.varKey}</code> &nbsp;<strong>${s.label}</strong></div>
            <div style="font-size:12px; color:#475569;">Valid: <strong>${fmtNum(s.validN)}</strong> | Missing: <strong>${fmtNum(s.missingCount)}</strong> (${s.missingPct.toFixed(1).replace(".", ",")}%) | Kategori unik: <strong>${fmtNum(s.categories.length)}</strong></div>
          </div>
          <div class="table-responsive">
            <table class="data-table" style="margin:0;">
              <thead>
                <tr>
                  <th>Kategori / Jawaban</th>
                  <th class="num" style="width:110px;">Frekuensi (n)</th>
                  <th class="num" style="width:110px;">Persen (%)</th>
                  <th style="width:160px;">Proporsi</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
          ${moreNote}
        </div>
      `;
    }).join("");
  }
}

function exportDeskripsiExcel() {
  const { pkmVal } = getFilteredData();
  const scope = pkmVal === "ALL" ? "Kab_Majene" : pkmVal.replace(/\s+/g, "_");
  const wb = XLSX.utils.book_new();

  ["RUTA", "INDIVIDU"].forEach(src => {
    const stats = getAllDeskripsiStats(src);
    const numRows = stats.filter(s => s.varType === "NUMERIK").map((s, i) => ({
      No: i + 1,
      Kode_Variabel: s.varKey,
      Label_Pertanyaan: s.label,
      Total_N: s.totalN,
      Valid_n: s.validN,
      Missing: s.missingCount,
      Missing_Pct: Number(s.missingPct.toFixed(1)),
      Mean: Number(s.mean.toFixed(2)),
      SD: Number(s.sd.toFixed(2)),
      Median: Number(s.median.toFixed(2)),
      Min: s.min,
      Max: s.max,
      Q1: s.q1,
      Q3: s.q3
    }));

    const catRows = [];
    stats.filter(s => s.varType === "KATEGORIK").forEach(s => {
      s.categories.forEach(c => {
        catRows.push({
          Kode_Variabel: s.varKey,
          Label_Pertanyaan: s.label,
          Kategori_Jawaban: c.value,
          Frekuensi_n: c.count,
          Persen_Valid: Number(c.pct.toFixed(1)),
          Total_Valid_n: s.validN,
          Missing: s.missingCount
        });
      });
    });

    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(numRows.length ? numRows : [{ Info: "Tidak ada variabel numerik" }]), `${src}_Numerik`);
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(catRows.length ? catRows : [{ Info: "Tidak ada variabel kategorik" }]), `${src}_Kategorik`);
  });

  XLSX.writeFile(wb, `Deskripsi_Variabel_SADAR_${scope}.xlsx`);
}

// ============================================================================
// 6. INITIALIZATION & EVENT LISTENERS
// ============================================================================
document.addEventListener("DOMContentLoaded", async () => {
  await loadStateFromDB();
  ensureTabDeskripsiDOM();
  relinkAndRefreshAll();

  // Tabs switching
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
    });
  });

  // Upload panel toggle
  const uploadPanel = document.getElementById("uploadPanel");
  document.getElementById("btnOpenUpload").addEventListener("click", () => uploadPanel.classList.toggle("hidden"));
  document.getElementById("btnEmptyUpload").addEventListener("click", () => uploadPanel.classList.remove("hidden"));
  document.getElementById("btnCloseUpload").addEventListener("click", () => uploadPanel.classList.add("hidden"));
  document.getElementById("btnEmptyGoMaster").addEventListener("click", () => {
    document.querySelector('[data-tab="tab-master"]').click();
  });

  // Dropzone & File Input
  const dropZone = document.getElementById("dropZone");
  const fileInput = document.getElementById("fileInput");
  dropZone.addEventListener("click", () => fileInput.click());
  dropZone.addEventListener("dragover", e => { e.preventDefault(); dropZone.classList.add("dragover"); });
  dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
  dropZone.addEventListener("drop", e => {
    e.preventDefault();
    dropZone.classList.remove("dragover");
    handleFilesUpload(e.dataTransfer.files);
  });
  fileInput.addEventListener("change", e => handleFilesUpload(e.target.files));

  // Global Filters
  document.getElementById("filterPkm").addEventListener("change", () => {
    updateDesaDropdown();
    renderDashboard();
  });
  document.getElementById("filterDesa").addEventListener("change", renderDashboard);
  document.getElementById("filterCleanMode").addEventListener("change", renderDashboard);

  // Audit Filters & Per-Table Download Buttons
  document.getElementById("filterAuditType").addEventListener("change", () => filterAndRenderAuditRows(getFilteredData().audits));
  document.getElementById("searchAuditInput").addEventListener("input", () => filterAndRenderAuditRows(getFilteredData().audits));
  document.getElementById("btnDownloadAuditTab").addEventListener("click", () => exportFullExcel(true));

  const bindDownload = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", fn);
  };
  bindDownload("btnDownloadRekapPkm", () => exportHtmlTableToExcel("#tblRekapPkm", "Rekap_Puskesmas", "Rekap_Capaian_Puskesmas_SADAR"));
  bindDownload("btnDownloadIndRuta", () => exportHtmlTableToExcel("#tblIndikatorRuta", "Indikator_RUTA", "Indikator_Kesehatan_Keluarga_SADAR"));
  bindDownload("btnDownloadPhbs", exportPhbsExcel);
  bindDownload("btnDownloadSiklus", () => exportHtmlTableToExcel("#tblIndikatorSiklus", "Indikator_Siklus_Hidup", "Indikator_Siklus_Hidup_SADAR"));
  bindDownload("btnDownloadDusun", () => exportHtmlTableToExcel("#tblDusun", "Sebaran_Dusun", "Sebaran_Desa_Dusun_SADAR"));
  bindDownload("btnDownloadKader", () => exportHtmlTableToExcel("#tblKader", "Kontribusi_Kader", "Kontribusi_Petugas_Kader_SADAR"));

  // Export Dropdown
  const expDrop = document.getElementById("exportDropdown");
  document.getElementById("btnExportMenu").addEventListener("click", e => {
    e.stopPropagation();
    expDrop.classList.toggle("show");
  });
  document.addEventListener("click", () => expDrop.classList.remove("show"));

  document.getElementById("btnExportExcelFull").addEventListener("click", () => exportFullExcel(false));
  document.getElementById("btnExportAuditOnly").addEventListener("click", () => exportFullExcel(true));
  document.getElementById("btnExportCsvRuta").addEventListener("click", () => exportMasterCsv("RUTA"));
  document.getElementById("btnExportCsvInd").addEventListener("click", () => exportMasterCsv("INDIVIDU"));
  document.getElementById("btnExportSadarJson").addEventListener("click", exportMasterSadarJson);

  // Master Wilayah Actions
  document.getElementById("importMasterXlsx").addEventListener("change", e => {
    if (e.target.files[0]) handleImportMasterExcel(e.target.files[0]);
  });
  document.getElementById("btnExportMasterXlsx").addEventListener("click", exportMasterWilayahExcel);
  document.getElementById("btnAddWilayahRow").addEventListener("click", async () => {
    state.wilayahMaster.push({
      kodeKec: "760501", kecamatan: "Banggae", puskesmas: "PKM Banggae I",
      desa: "Desa Baru", alias: "", targetRuta: 0, targetInd: 0
    });
    relinkAndRefreshAll();
    await saveStateToDB();
  });

  // Reset DB
  document.getElementById("btnResetDb").addEventListener("click", async () => {
    if (!confirm("Yakin ingin menghapus seluruh data survei yang tersimpan di browser ini? (Master Wilayah tetap tersimpan)")) return;
    state.rutaRecords = [];
    state.indRecords = [];
    state.auditLogs = [];
    relinkAndRefreshAll();
    await saveStateToDB();
  });
});

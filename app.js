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
// 0. OPTIMASI PERFORMA: LAZY RENDERING & DEBOUNCE
// ============================================================================
let dirtyTabs = new Set();
let cachedFilteredData = null;

function debounce(fn, delay = 250) {
  let timer = null;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

function getActiveTabId() {
  const activePane = document.querySelector(".tab-pane.active");
  return activePane ? activePane.id : "tab-overview";
}

function markAllTabsDirty() {
  cachedFilteredData = null;
  dirtyTabs.clear();
  document.querySelectorAll(".tab-pane").forEach(pane => {
    if (pane.id) dirtyTabs.add(pane.id);
  });
}

function renderActiveTabOnly() {
  const tabId = getActiveTabId();
  if (!dirtyTabs.has(tabId)) return;

  const { rutas, inds, audits, pkmVal } = getFilteredData();
  if (tabId === "tab-overview" || tabId === "tab-ringkasan" || tabId === "tab-rekap") {
    renderTab1TablesAndCharts(rutas, inds, audits, pkmVal);
  } else if (tabId === "tab-indikator") {
    renderTab2Indikator(rutas, inds);
  } else if (tabId === "tab-wilayah" || tabId === "tab-sebaran" || tabId === "tab-dusun") {
    renderTab3DusunKader(rutas, inds, audits);
  } else if (tabId === "tab-audit") {
    renderTab4Audit(audits);
  } else if (tabId === "tab-master") {
    renderTab5MasterWilayah();
  } else if (tabId === "tab-deskripsi") {
    if (typeof renderTabDeskripsi === "function") renderTabDeskripsi();
  }
  dirtyTabs.delete(tabId);
}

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

function inferQFallbackMap(rawObj, hintTitle = "") {
  const keys = Object.keys(rawObj || {}).map(k => k.toUpperCase());
  const hasQKeys = keys.includes("Q1") && keys.includes("Q2");
  if (!hasQKeys) return {};

  const titleLower = String(hintTitle || "").toLowerCase();
  if (/individu|art|anggota/i.test(titleLower)) return IND_Q_FALLBACK;
  if (/ruta|rumah tangga|keluarga/i.test(titleLower)) return RUTA_Q_FALLBACK;

  const maxQ = keys.reduce((mx, k) => {
    const m = /^Q(\d+)$/.exec(k);
    return m ? Math.max(mx, parseInt(m[1], 10)) : mx;
  }, 0);
  return maxQ > 40 ? IND_Q_FALLBACK : RUTA_Q_FALLBACK;
}

function normalizeRecordKeys(rawObj, schemaMap = {}, hintTitle = "") {
  if (!rawObj || typeof rawObj !== "object") return rawObj;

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

    if (effectiveQMap[upperKey]) {
      const targetVar = effectiveQMap[upperKey];
      normalized[targetVar] = v;
      continue;
    }

    normalized[trimmedKey] = v;
    const lower = trimmedKey.toLowerCase();
    if (keyMap[lower] && normalized[keyMap[lower]] === undefined) {
      normalized[keyMap[lower]] = v;
    }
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

function extractArraysFromJson(
  node,
  parentKey = "",
  collected = { rRows: [], iRows: [], foundKeys: [] },
  inheritedSchemaMap = {},
  inheritedTitle = ""
) {
  if (!node) return collected;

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
      if (parentKey.toLowerCase() === "schema") return collected;

      const normItems = node.map(item => normalizeRecordKeys(item, inheritedSchemaMap, inheritedTitle));
      const sample = normItems[0];
      const t = detectTableType(sample);

      if (t === "RUTA" || (/ruta|keluarga|kk|household/i.test(parentKey) && t !== "INDIVIDU")) {
        collected.rRows.push(...normItems);
      } else if (t === "INDIVIDU" || (/ind|anggota|art|member|person/i.test(parentKey) && t !== "RUTA")) {
        collected.iRows.push(...normItems);
      } else {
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
            raw: false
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

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = (e.target.result || "").replace(/^\uFEFF/, "");
      const trimmed = content.trim();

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
      raw._SourceFile = raw._SourceFile || f.name;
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
      raw._PrevPkm = raw._Puskesmas || "";
      raw._SourceFile = raw._SourceFile || f.name;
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
  const rutaMap = new Map();
  const filePkmCounts = new Map();
  const kaderPkmCounts = new Map();

  state.rutaRecords.forEach(r => {
    const geo = resolveWilayah(r.Desa_Kel, r.ID_Ruta, state.wilayahMaster, r._OverridePkm || "AUTO", r.Dusun_Ling);
    r._AutoCorrectedDesaFrom = geo.autoCorrectedFrom || "";
    r._Puskesmas = geo.puskesmas;
    r._DesaBaku = geo.desaBaku;
    const wMatchR = state.wilayahMaster.find(w => w.puskesmas === r._Puskesmas);
    r._Kecamatan = wMatchR?.kecamatan || cleanText(r.Kecamatan) || "Belum Terpetakan";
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

  state.indRecords.forEach(ind => {
    ind._KaderBaku = standardizePetugas(ind.P_Pendata);
    const idR = cleanText(ind.ID_Ruta);
    const parent = rutaMap.get(idR);

    if (parent) {
      ind._Puskesmas = parent._Puskesmas;
      ind._Kecamatan = parent._Kecamatan;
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
        (ind._PrevPkm && ind._PrevPkm !== "Belum Terpetakan" ? ind._PrevPkm : "") ||
        KEC_TO_DEFAULT_PKM[kode6] ||
        fromKader ||
        fromFilename ||
        fromFileRutas ||
        "Belum Terpetakan";
      const wMatchI = state.wilayahMaster.find(w => w.puskesmas === ind._Puskesmas);
      ind._Kecamatan = wMatchI?.kecamatan || "Belum Terpetakan";
      ind._DesaBaku = "(Tanpa Induk RUTA / Orphan)";
      ind._DusunBaku = "(ORPHAN)";
      ind._IsOrphan = true;
    }
  });

  state.auditLogs = runDataAudit(state.rutaRecords, state.indRecords, state.wilayahMaster);

  populateFilterDropdowns();
  renderDashboard();
}

function getUniqueKecNames() {
  const set = new Set(state.wilayahMaster.map(w => w.kecamatan).filter(Boolean));
  state.rutaRecords.forEach(r => { if (r._Kecamatan && r._Kecamatan !== "Belum Terpetakan") set.add(r._Kecamatan); });
  return Array.from(set).sort();
}

function getUniquePkmNames() {
  const set = new Set(state.wilayahMaster.map(w => w.puskesmas).filter(Boolean));
  state.rutaRecords.forEach(r => { if (r._Puskesmas) set.add(r._Puskesmas); });
  return Array.from(set);
}

function getPkmNamesByKec(kecVal = "ALL") {
  const set = new Set();
  state.wilayahMaster.forEach(w => {
    if (kecVal === "ALL" || w.kecamatan === kecVal) {
      if (w.puskesmas) set.add(w.puskesmas);
    }
  });
  state.rutaRecords.forEach(r => {
    if (kecVal === "ALL" || r._Kecamatan === kecVal) {
      if (r._Puskesmas) set.add(r._Puskesmas);
    }
  });
  return Array.from(set);
}

function populateFilterDropdowns() {
  const kecSelect = document.getElementById("filterKec");
  const uploadSelect = document.getElementById("uploadPkmOverride");
  const allPkms = getUniquePkmNames();
  const allKecs = getUniqueKecNames();

  if (kecSelect) {
    const curKec = kecSelect.value || "ALL";
    kecSelect.innerHTML = `<option value="ALL">Semua Kecamatan (Kabupaten Majene — ${allKecs.length} Kec.)</option>`;
    allKecs.forEach(k => {
      kecSelect.innerHTML += `<option value="${k}">${k}</option>`;
    });
    if (allKecs.includes(curKec)) kecSelect.value = curKec;
  }

  uploadSelect.innerHTML = `<option value="AUTO">Deteksi Otomatis dari Nama Desa / Kode KK (Disarankan)</option>`;
  allPkms.forEach(p => {
    uploadSelect.innerHTML += `<option value="${p}">${p}</option>`;
  });

  updatePkmDropdown();
  updateDesaDropdown();
}

function updatePkmDropdown() {
  const kecVal = document.getElementById("filterKec")?.value || "ALL";
  const pkmSelect = document.getElementById("filterPkm");
  const curPkm = pkmSelect.value;

  const pkms = getPkmNamesByKec(kecVal);
  pkmSelect.innerHTML = kecVal === "ALL"
    ? `<option value="ALL">Semua Puskesmas (Kabupaten Majene — ${pkms.length} PKM)</option>`
    : `<option value="ALL">Semua Puskesmas di ${kecVal} (${pkms.length} PKM)</option>`;

  pkms.forEach(p => {
    pkmSelect.innerHTML += `<option value="${p}">${p}</option>`;
  });
  if (pkms.includes(curPkm)) pkmSelect.value = curPkm;
}

function updateDesaDropdown() {
  const kecVal = document.getElementById("filterKec")?.value || "ALL";
  const pkmVal = document.getElementById("filterPkm").value;
  const desaSelect = document.getElementById("filterDesa");
  const curDesa = desaSelect.value;

  const desaSet = new Set();
  state.wilayahMaster.forEach(w => {
    if (kecVal !== "ALL" && w.kecamatan !== kecVal) return;
    if (pkmVal !== "ALL" && w.puskesmas !== pkmVal) return;
    desaSet.add(w.desa);
  });
  state.rutaRecords.forEach(r => {
    if (kecVal !== "ALL" && r._Kecamatan !== kecVal) return;
    if (pkmVal !== "ALL" && r._Puskesmas !== pkmVal) return;
    if (r._DesaBaku) desaSet.add(r._DesaBaku);
  });

  desaSelect.innerHTML = `<option value="ALL">Semua Desa / Kelurahan (${desaSet.size})</option>`;
  Array.from(desaSet).sort().forEach(d => {
    desaSelect.innerHTML += `<option value="${d}">${d}</option>`;
  });
  if (desaSet.has(curDesa)) desaSelect.value = curDesa;
}

function getFilteredData() {
  const kecVal = document.getElementById("filterKec")?.value || "ALL";
  const pkmVal = document.getElementById("filterPkm").value;
  const desaVal = document.getElementById("filterDesa").value;
  const cleanMode = document.getElementById("filterCleanMode").value;

  let rutas = state.rutaRecords.filter(r => {
    if (kecVal !== "ALL" && r._Kecamatan !== kecVal) return false;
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
    if (kecVal !== "ALL" && i._Kecamatan !== kecVal) return false;
    if (pkmVal !== "ALL" && i._Puskesmas !== pkmVal) return false;
    if (desaVal !== "ALL" && i._DesaBaku !== desaVal) return false;
    return true;
  });

  const allowedPkms = new Set(getPkmNamesByKec(kecVal));
  const allowedRutaIds = new Set([
    ...rutas.map(r => cleanText(r.ID_Ruta)),
    ...inds.map(i => cleanText(i.ID_Ruta))
  ].filter(Boolean));

  let audits = state.auditLogs.filter(a => {
    if (kecVal !== "ALL" && !allowedPkms.has(a.puskesmas)) return false;
    if (pkmVal !== "ALL" && a.puskesmas !== pkmVal) return false;
    if (desaVal !== "ALL") {
      if (a.desa) return normalizeKey(a.desa) === normalizeKey(desaVal);
      return allowedRutaIds.has(cleanText(a.idRuta));
    }
    return true;
  });

  return { rutas, inds, audits, kecVal, pkmVal, desaVal };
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

  const uniqueRutaIds = new Set(rutas.map(r => cleanText(r.ID_Ruta)).filter(Boolean));
  const totalArtForm = rutas.reduce((acc, r) => {
    const v = parseInt(r.Jml_ART, 10);
    return acc + (!isNaN(v) && v > 0 && v <= 25 ? v : 0);
  }, 0);

  const relevantWilayah = state.wilayahMaster.filter(w => pkmVal === "ALL" || w.puskesmas === pkmVal);
  const sumTargetRuta = relevantWilayah.reduce((acc, w) => acc + (Number(w.targetRuta) || 0), 0);

  const wusAll = inds.filter(i => cleanText(i.Modul_Kategori).startsWith("2="));
  const totalPus = wusAll.filter(i => !cleanText(i.C3).startsWith("1=")).length;
  const totalBumil = wusAll.filter(i => cleanText(i.C3).startsWith("1=")).length;
  const totalBalita = inds.filter(i => cleanText(i.Modul_Kategori).startsWith("3=")).length;
  const totalRemaja = inds.filter(i => cleanText(i.Modul_Kategori).startsWith("4=")).length;
  const totalLansia = inds.filter(i => cleanText(i.Modul_Kategori).startsWith("5=")).length;

  const orphanCount = inds.filter(i => i._IsOrphan).length;
  const dupRutaCount = rutas.length - uniqueRutaIds.size;

  document.getElementById("kpiTotalRuta").textContent = fmtNum(rutas.length);
  document.getElementById("kpiSubRuta").textContent = sumTargetRuta > 0
    ? `${fmtNum(uniqueRutaIds.size)} unik • Target: ${fmtNum(sumTargetRuta)} (${fmtPct(uniqueRutaIds.size, sumTargetRuta)})`
    : `${fmtNum(uniqueRutaIds.size)} ID RUTA unik • Target belum diisi`;

  document.getElementById("kpiTotalInd").textContent = fmtNum(inds.length);
  document.getElementById("kpiSubInd").textContent = `${fmtNum(totalArtForm)} ART tercatat di Form Blok B`;

  document.getElementById("kpiTotalPus").textContent = fmtNum(totalPus);
  document.getElementById("kpiSubPus").textContent = `${fmtPct(totalPus, inds.length)} dari total individu`;

  document.getElementById("kpiTotalBumil").textContent = fmtNum(totalBumil);
  document.getElementById("kpiSubBumil").textContent = `Dari ${fmtNum(wusAll.length)} total sasaran Modul C–D`;

  document.getElementById("kpiTotalBalita").textContent = fmtNum(totalBalita);
  document.getElementById("kpiSubBalita").textContent = `${fmtPct(totalBalita, inds.length)} dari total individu`;

  document.getElementById("kpiTotalRemaja").textContent = fmtNum(totalRemaja);
  document.getElementById("kpiSubRemaja").textContent = `${fmtPct(totalRemaja, inds.length)} dari total individu`;

  document.getElementById("kpiTotalLansia").textContent = fmtNum(totalLansia);
  document.getElementById("kpiSubLansia").textContent = `${fmtPct(totalLansia, inds.length)} dari total individu`;

  document.getElementById("kpiAuditTotal").textContent = fmtNum(audits.length);
  document.getElementById("kpiAuditSub").textContent = `${fmtNum(orphanCount)} orphan • ${fmtNum(dupRutaCount)} selisih duplikat RUTA`;

  markAllTabsDirty();
  renderActiveTabOnly();
}

function renderTab1TablesAndCharts(rutas, inds, audits, pkmVal) {
  const tbody = document.querySelector("#tblRekapPkm tbody");
  tbody.innerHTML = "";

  const pkmList = getUniquePkmNames();
  const rutaByPkm = new Map();
  const indByPkm = new Map();
  const auditByPkm = new Map();
  const wilByPkm = new Map();
  state.rutaRecords.forEach(r => {
    const k = r._Puskesmas;
    if (!rutaByPkm.has(k)) rutaByPkm.set(k, []);
    rutaByPkm.get(k).push(r);
  });
  state.indRecords.forEach(i => {
    const k = i._Puskesmas;
    if (!indByPkm.has(k)) indByPkm.set(k, []);
    indByPkm.get(k).push(i);
  });
  state.auditLogs.forEach(a => {
    const k = a.puskesmas;
    if (!auditByPkm.has(k)) auditByPkm.set(k, []);
    auditByPkm.get(k).push(a);
  });
  state.wilayahMaster.forEach(w => {
    const k = w.puskesmas;
    if (!wilByPkm.has(k)) wilByPkm.set(k, []);
    wilByPkm.get(k).push(w);
  });

  const summaryRows = pkmList.map(pName => {
    const pRutas = rutaByPkm.get(pName) || [];
    const pInds = indByPkm.get(pName) || [];
    const pAudits = auditByPkm.get(pName) || [];
    const wItems = wilByPkm.get(pName) || [];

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

// ============================================================================
// 2B. MODUL INDEKS KELUARGA SEHAT (IKS) PIS-PK KEMENKES RI (12 INDIKATOR)
// ============================================================================
const IKS_PISPK_DEFS = [
  { id: "kb", label: "1. Keluarga mengikuti program KB" },
  { id: "salin", label: "2. Ibu melakukan persalinan di fasilitas kesehatan" },
  { id: "imun", label: "3. Bayi mendapat imunisasi dasar lengkap (IDL)" },
  { id: "asi", label: "4. Bayi mendapat air susu ibu (ASI) eksklusif" },
  { id: "balita", label: "5. Balita mendapatkan pemantauan pertumbuhan" },
  { id: "tb", label: "6. Penderita tuberkulosis paru berobat sesuai standar" },
  { id: "ht", label: "7. Penderita hipertensi melakukan pengobatan secara teratur" },
  { id: "jiwa", label: "8. Penderita gangguan jiwa diobati & tidak ditelantarkan" },
  { id: "rokok", label: "9. Anggota keluarga tidak ada yang merokok" },
  { id: "jkn", label: "10. Keluarga sudah menjadi anggota Jaminan Kesehatan Nasional (JKN)" },
  { id: "air", label: "11. Keluarga mempunyai akses sarana air bersih" },
  { id: "jamban", label: "12. Keluarga mempunyai akses atau menggunakan jamban sehat" }
];

function computeIksSummary(rutas, inds) {
  const indByRuta = new Map();
  (inds || []).forEach(i => {
    const idR = cleanText(i.ID_Ruta);
    if (!idR) return;
    if (!indByRuta.has(idR)) indByRuta.set(idR, []);
    indByRuta.get(idR).push(i);
  });

  const stats = IKS_PISPK_DEFS.map(d => ({ ...d, yaCount: 0, tidakCount: 0, naCount: 0, validN: 0 }));
  let totalEvaluated = 0;
  let sumIks = 0;
  let sehatCount = 0;
  let praSehatCount = 0;
  let tidakSehatCount = 0;
  const rutaDetails = [];

  (rutas || []).forEach(r => {
    const idR = cleanText(r.ID_Ruta);
    const members = indByRuta.get(idR) || [];
    const evalMap = {};

    // 1. KB: PUS tidak hamil (C4)
    const pusList = members.filter(m =>
      cleanText(m.Modul_Kategori).startsWith("2=") &&
      cleanText(m.ART_StatusKawin).startsWith("2=") &&
      !cleanText(m.C3).startsWith("1=")
    );
    evalMap.kb = pusList.length === 0 ? null : (pusList.every(m => cleanText(m.C4).startsWith("1=")) ? 1 : 0);

    // 2. Persalinan Nakes (PHBS_1)
    const p1 = classifyPhbsValue(r.PHBS_1 !== undefined ? r.PHBS_1 : r.Q26);
    evalMap.salin = p1 === "YA" ? 1 : p1 === "TIDAK" ? 0 : null;

    // 3. Imunisasi Dasar Lengkap (E3 pada balita)
    const balitaList = members.filter(m => cleanText(m.Modul_Kategori).startsWith("3="));
    evalMap.imun = balitaList.length === 0 ? null : (balitaList.every(m => cleanText(m.E3).startsWith("1=")) ? 1 : 0);

    // 4. ASI Eksklusif (PHBS_2 / E4)
    const p2 = classifyPhbsValue(r.PHBS_2 !== undefined ? r.PHBS_2 : r.Q27);
    if (p2 === "YA" || p2 === "TIDAK") evalMap.asi = p2 === "YA" ? 1 : 0;
    else if (balitaList.length > 0) evalMap.asi = balitaList.every(m => cleanText(m.E4).startsWith("1=")) ? 1 : 0;
    else evalMap.asi = null;

    // 5. Balita dipantau pertumbuhan (PHBS_3 / E6)
    const p3 = classifyPhbsValue(r.PHBS_3 !== undefined ? r.PHBS_3 : r.Q28);
    if (p3 === "YA" || p3 === "TIDAK") evalMap.balita = p3 === "YA" ? 1 : 0;
    else if (balitaList.length > 0) evalMap.balita = balitaList.every(m => cleanText(m.E6).startsWith("1=")) ? 1 : 0;
    else evalMap.balita = null;

    // 6. TB Paru (B8: 1=berobat, 2=tidak berobat, 3=tidak ada)
    const b8 = cleanText(r.B8);
    evalMap.tb = b8.startsWith("1=") ? 1 : b8.startsWith("2=") ? 0 : null;

    // 7. Hipertensi (B1: 1=rutin, 2=tidak rutin, 3=tidak ada)
    const b1 = cleanText(r.B1);
    evalMap.ht = b1.startsWith("1=") ? 1 : b1.startsWith("2=") ? 0 : null;

    // 8. Gangguan Jiwa / ODGJ (B3: 1=diobati, 2=tidak diobati, 3=tidak ada)
    const b3 = cleanText(r.B3);
    evalMap.jiwa = b3.startsWith("1=") ? 1 : b3.startsWith("2=") ? 0 : null;

    // 9. Tidak ada anggota merokok (PHBS_10 / B5)
    const p10 = classifyPhbsValue(r.PHBS_10 !== undefined ? r.PHBS_10 : r.Q35);
    const b5 = cleanText(r.B5);
    if (p10 === "YA" || p10 === "TIDAK") evalMap.rokok = p10 === "YA" ? 1 : 0;
    else if (b5) evalMap.rokok = b5.startsWith("3=") ? 1 : 0;
    else evalMap.rokok = null;

    // 10. Kepesertaan JKN (ART_JKN di Individu)
    if (members.length === 0) evalMap.jkn = null;
    else {
      const hasNonJkn = members.some(m => {
        const j = cleanText(m.ART_JKN);
        return !j || j.startsWith("4=");
      });
      evalMap.jkn = hasNonJkn ? 0 : 1;
    }

    // 11. Akses Air Bersih (B10 / PHBS_4)
    const b10 = cleanText(r.B10);
    const p4 = classifyPhbsValue(r.PHBS_4 !== undefined ? r.PHBS_4 : r.Q29);
    if (b10) evalMap.air = b10.startsWith("2=") ? 1 : 0;
    else if (p4 === "YA" || p4 === "TIDAK") evalMap.air = p4 === "YA" ? 1 : 0;
    else evalMap.air = null;

    // 12. Jamban Sehat (B11 / PHBS_6)
    const b11 = cleanText(r.B11);
    const p6 = classifyPhbsValue(r.PHBS_6 !== undefined ? r.PHBS_6 : r.Q31);
    if (b11) evalMap.jamban = b11.startsWith("2=") ? 1 : 0;
    else if (p6 === "YA" || p6 === "TIDAK") evalMap.jamban = p6 === "YA" ? 1 : 0;
    else evalMap.jamban = null;

    let berlaku = 0;
    let ya = 0;
    const belumTerpenuhi = [];

    IKS_PISPK_DEFS.forEach((def, idx) => {
      const val = evalMap[def.id];
      if (val === 1) {
        stats[idx].yaCount++;
        berlaku++;
        ya++;
      } else if (val === 0) {
        stats[idx].tidakCount++;
        berlaku++;
        belumTerpenuhi.push(def.id.toUpperCase());
      } else {
        stats[idx].naCount++;
      }
    });

    let iksVal = null;
    let kategori = "Tidak Berlaku";
    if (berlaku > 0) {
      iksVal = ya / berlaku;
      sumIks += iksVal;
      totalEvaluated++;
      if (iksVal > 0.8) {
        sehatCount++;
        kategori = "Keluarga Sehat";
      } else if (iksVal >= 0.5) {
        praSehatCount++;
        kategori = "Pra-Sehat";
      } else {
        tidakSehatCount++;
        kategori = "Tidak Sehat";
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
      Indikator_Berlaku: berlaku,
      Indikator_Ya: ya,
      Nilai_IKS: iksVal !== null ? Number(iksVal.toFixed(3)) : "-",
      Kategori_IKS: kategori,
      Indikator_Belum_Terpenuhi: belumTerpenuhi.length ? belumTerpenuhi.join(", ") : "-"
    });
  });

  stats.forEach(s => { s.validN = s.yaCount + s.tidakCount; });
  const avgIks = totalEvaluated > 0 ? sumIks / totalEvaluated : 0;

  return { stats, totalEvaluated, avgIks, sehatCount, praSehatCount, tidakSehatCount, rutaDetails };
}

function renderIksSection(rutas, inds) {
  let tbIks = document.querySelector("#tblIndikatorIks tbody");
  let bannerEl = document.getElementById("iksSummaryBanner");

  if (!tbIks) {
    const tab2 = document.getElementById("tab-indikator");
    if (tab2) {
      const cardDiv = document.createElement("div");
      cardDiv.className = "card mt-20";
      cardDiv.id = "cardIndikatorIks";
      cardDiv.innerHTML = `
        <div class="card-header">
          <div>
            <h3>D. Indeks Keluarga Sehat (IKS) — Standar PIS-PK Kemenkes RI (12 Indikator)</h3>
            <span class="card-hint">Dihitung otomatis per RUTA dari indikator yang berlaku (mengabaikan <strong>N/A</strong>) dengan menggabungkan tabel RUTA &amp; Individu.</span>
          </div>
          <button id="btnDownloadIks" class="btn btn-primary btn-sm">&#11015; Unduh Rekap IKS (.xlsx)</button>
        </div>
        <div id="iksSummaryBanner" class="kpi-grid" style="margin-bottom: 14px; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));"></div>
        <div class="table-responsive">
          <table class="data-table" id="tblIndikatorIks">
            <thead>
              <tr>
                <th>No.</th>
                <th>12 Indikator Keluarga Sehat (PIS-PK)</th>
                <th class="num">Sasaran Berlaku (N)</th>
                <th class="num">Bernilai 1 / Ya (n)</th>
                <th class="num">Bernilai 0 / Tidak</th>
                <th class="num">N/A (Tdk Berlaku)</th>
                <th class="num">Capaian (%)</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
      `;
      tab2.appendChild(cardDiv);
      tbIks = cardDiv.querySelector("tbody");
      bannerEl = cardDiv.querySelector("#iksSummaryBanner");
      const dynBtn = cardDiv.querySelector("#btnDownloadIks");
      if (dynBtn) dynBtn.addEventListener("click", exportIksExcel);
    }
  }

  if (!bannerEl || !tbIks) return;

  const iks = computeIksSummary(rutas, inds);
  const avgStr = iks.avgIks.toFixed(3).replace(".", ",");
  const avgStatus = iks.avgIks > 0.8 ? "Keluarga Sehat" : iks.avgIks >= 0.5 ? "Pra-Sehat" : "Tidak Sehat";
  const avgColor = iks.avgIks > 0.8 ? "#059669" : iks.avgIks >= 0.5 ? "#d97706" : "#dc2626";

  bannerEl.innerHTML = `
    <div class="kpi-card accent-navy" style="padding: 12px 14px;">
      <span class="kpi-label">Rata-rata IKS Wilayah</span>
      <div class="kpi-value" style="font-size: 22px; color: ${avgColor};">${avgStr}</div>
      <span class="kpi-sub">Status: <strong>${avgStatus}</strong> (${fmtNum(iks.totalEvaluated)} RUTA)</span>
    </div>
    <div class="kpi-card accent-emerald" style="padding: 12px 14px; background: #ecfdf5;">
      <span class="kpi-label" style="color: #065f46;">Keluarga Sehat (&gt; 0,80)</span>
      <div class="kpi-value" style="font-size: 22px; color: #059669;">${fmtNum(iks.sehatCount)} <small style="font-size: 14px;">(${fmtPct(iks.sehatCount, iks.totalEvaluated)})</small></div>
      <span class="kpi-sub" style="color: #047857;">Prioritas: Pertahankan kondisi</span>
    </div>
    <div class="kpi-card accent-amber" style="padding: 12px 14px; background: #fefce8;">
      <span class="kpi-label" style="color: #854d0e;">Pra-Sehat (0,50 – 0,80)</span>
      <div class="kpi-value" style="font-size: 22px; color: #ca8a04;">${fmtNum(iks.praSehatCount)} <small style="font-size: 14px;">(${fmtPct(iks.praSehatCount, iks.totalEvaluated)})</small></div>
      <span class="kpi-sub" style="color: #a16207;">Perlu intervensi terarah</span>
    </div>
    <div class="kpi-card accent-red" style="padding: 12px 14px; background: #fef2f2;">
      <span class="kpi-label" style="color: #991b1b;">Tidak Sehat (&lt; 0,50)</span>
      <div class="kpi-value" style="font-size: 22px; color: #dc2626;">${fmtNum(iks.tidakSehatCount)} <small style="font-size: 14px;">(${fmtPct(iks.tidakSehatCount, iks.totalEvaluated)})</small></div>
      <span class="kpi-sub" style="color: #b91c1c;">Prioritas utama kunjungan rumah</span>
    </div>
  `;

  tbIks.innerHTML = "";
  iks.stats.forEach((s, idx) => {
    tbIks.innerHTML += `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${s.label}</strong></td>
        <td class="num">${fmtNum(s.validN)}</td>
        <td class="num">${fmtNum(s.yaCount)}</td>
        <td class="num">${fmtNum(s.tidakCount)}</td>
        <td class="num">${fmtNum(s.naCount)}</td>
        <td class="num"><strong>${fmtPct(s.yaCount, s.validN)}</strong></td>
      </tr>
    `;
  });
}

function exportIksExcel() {
  const { rutas, inds, pkmVal } = getFilteredData();
  const scope = pkmVal === "ALL" ? "Kab_Majene" : pkmVal.replace(/\s+/g, "_");
  const iks = computeIksSummary(rutas, inds);
  const wb = XLSX.utils.book_new();

  const statusRows = [
    { Kategori_IKS: "Keluarga Sehat (> 0,80)", Jumlah_RUTA: iks.sehatCount, Total_RUTA_Dinilai: iks.totalEvaluated, Persentase: fmtPct(iks.sehatCount, iks.totalEvaluated) },
    { Kategori_IKS: "Pra-Sehat (0,50 - 0,80)", Jumlah_RUTA: iks.praSehatCount, Total_RUTA_Dinilai: iks.totalEvaluated, Persentase: fmtPct(iks.praSehatCount, iks.totalEvaluated) },
    { Kategori_IKS: "Tidak Sehat (< 0,50)", Jumlah_RUTA: iks.tidakSehatCount, Total_RUTA_Dinilai: iks.totalEvaluated, Persentase: fmtPct(iks.tidakSehatCount, iks.totalEvaluated) },
    { Kategori_IKS: "Rata-rata IKS Wilayah", Jumlah_RUTA: Number(iks.avgIks.toFixed(3)), Total_RUTA_Dinilai: iks.totalEvaluated, Persentase: "-" }
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(statusRows), "1_Status_IKS");

  const indRows = iks.stats.map((s, idx) => ({
    No: idx + 1,
    Indikator_PIS_PK: s.label,
    Sasaran_Berlaku_N: s.validN,
    Bernilai_1_Ya: s.yaCount,
    Bernilai_0_Tidak: s.tidakCount,
    NA_Tidak_Berlaku: s.naCount,
    Capaian_Pct: fmtPct(s.yaCount, s.validN)
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(indRows), "2_Rekap_12_Indikator");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(iks.rutaDetails), "3_Rincian_IKS_per_RUTA");

  XLSX.writeFile(wb, `Rekap_IKS_PIS_PK_${scope}.xlsx`);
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

  const tbS = document.querySelector("#tblIndikatorSiklus tbody");
  tbS.innerHTML = "";

  const wusList = inds.filter(i => cleanText(i.Modul_Kategori).startsWith("2="));
  const pusTidakHamil = wusList.filter(i => cleanText(i.ART_StatusKawin).startsWith("2=") && !cleanText(i.C3).startsWith("1="));
  const kbAktif = pusTidakHamil.filter(i => cleanText(i.C4).startsWith("1="));

  const bumilList = wusList.filter(i => cleanText(i.C3).startsWith("1="));
  const bumilKia = bumilList.filter(i => cleanText(i.D1).startsWith("1="));
  const bumilTtd = bumilList.filter(i => cleanText(i.D12).startsWith("1="));
  const bumilKelas = bumilList.filter(i => cleanText(i.D11).startsWith("1="));
  const bumilTandaBahaya = bumilList.filter(i => cleanText(i.D15).startsWith("1="));
  const bumilAnc6 = bumilList.filter(i => cleanText(i.D16).startsWith("1="));
  const bumilP4k = bumilList.filter(i => cleanText(i.D13).startsWith("1="));
  const bumilRisti4T = bumilList.filter(i => cleanText(i.D7).startsWith("1="));
  const bumilRiwPenyakit = bumilList.filter(i => cleanText(i.D9).startsWith("1="));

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
    { grp: "Ibu Hamil (Modul D)", name: "Kepemilikan Buku KIA", n: bumilList.length, c: bumilKia.length, note: `Tidak punya Buku KIA: ${bumilList.length - bumilKia.length} ibu hamil` },
    { grp: "Ibu Hamil (Modul D)", name: "Rutin Mengonsumsi Tablet Tambah Darah (TTD)", n: bumilList.length, c: bumilTtd.length, note: `Tidak rutin / belum: ${bumilList.length - bumilTtd.length} ibu hamil` },
    { grp: "Ibu Hamil (Modul D)", name: "Rutin Mengikuti Kelas Ibu Hamil (Min. 4x)", n: bumilList.length, c: bumilKelas.length, note: `Faktor risiko 4 Terlalu (D7): ${bumilRisti4T.length} • Riwayat penyakit (D9): ${bumilRiwPenyakit.length}` },
    { grp: "Ibu Hamil (Modul D)", name: "Mengetahui Tanda Bahaya Kehamilan", n: bumilList.length, c: bumilTandaBahaya.length, note: `Belum mengetahui: ${bumilList.length - bumilTandaBahaya.length} ibu hamil` },
    { grp: "Ibu Hamil (Modul D)", name: "Mengetahui Pentingnya ANC Minimal 6x (2x Dokter)", n: bumilList.length, c: bumilAnc6.length, note: `Mengetahui P4K (D13): ${bumilP4k.length} ibu hamil` },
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

  // Render bagian D: Indeks Keluarga Sehat (IKS) PIS-PK Kemenkes RI
  renderIksSection(rutas, inds);
}

function renderTab3DusunKader(rutas, inds, audits) {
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
      const hay = `${a.idRuta} ${a.nama} ${a.idResponden} ${a.kader} ${a.puskesmas} ${a.desa || ""} ${a.keterangan}`.toLowerCase();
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

    const cleanRutas = rutas.map(({ _SourceFile, ...rest }) => rest);
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(cleanRutas), "2_Data_RUTA");

    const cleanInds = inds.map(({ _SourceFile, _OverridePkm, ...rest }) => rest);
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(cleanInds), "3_Data_Individu");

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

    const iksSum = computeIksSummary(rutas, inds);
    const iksRows = iksSum.stats.map((s, idx) => ({
      No: idx + 1,
      Indikator_IKS_PIS_PK: s.label,
      Sasaran_Berlaku_N: s.validN,
      Bernilai_1_Ya: s.yaCount,
      Bernilai_0_Tidak: s.tidakCount,
      NA_Tidak_Berlaku: s.naCount,
      Capaian_Pct: s.validN > 0 ? Number(((s.yaCount / s.validN) * 100).toFixed(1)) : 0
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(iksRows), "5_Rekap_IKS_PIS_PK");
  }

  const auditRows = audits.map((a, i) => ({
    No: i + 1,
    Prioritas: a.prioritas,
    Kategori_Anomali: a.kategori,
    Puskesmas: a.puskesmas,
    Desa_Kelurahan: a.desa || "-",
    Tabel: a.tabel,
    ID_Responden: a.idResponden,
    ID_RUTA_No_KK: a.idRuta,
    Nama_KK_Individu: a.nama,
    Petugas_Pendata: a.kader,
    Keterangan_Tindak_Lanjut: a.keterangan
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(auditRows), auditOnly ? "Log_Audit_Anomali" : "6_Log_Audit_Anomali");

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

function exportRingkasanPublikJson() {
  const { rutas, inds, audits, kecVal, pkmVal, desaVal } = getFilteredData();
  const phbsSum = computePhbsSummary(rutas);
  const iksSum = computeIksSummary(rutas, inds);
  const payload = {
    generatedAt: new Date().toISOString(),
    scope: { kecamatan: kecVal, puskesmas: pkmVal, desa: desaVal },
    kpi: {
      totalRuta: rutas.length,
      uniqueRuta: new Set(rutas.map(r => cleanText(r.ID_Ruta)).filter(Boolean)).size,
      totalInd: inds.length,
      orphanInd: inds.filter(i => i._IsOrphan).length,
      totalAudit: audits.length,
      jknYes: inds.filter(i => cleanText(i.ART_JKN) && !cleanText(i.ART_JKN).startsWith("4=")).length,
      rokokBebas: rutas.filter(r => cleanText(r.B5).startsWith("3=")).length,
      ctpsAda: rutas.filter(r => cleanText(r.B12).startsWith("1=")).length
    },
    phbs: {
      totalEvaluated: phbsSum.totalEvaluated,
      berPhbsCount: phbsSum.berPhbsCount,
      belumPhbsCount: phbsSum.belumPhbsCount,
      avgCompliancePct: phbsSum.avgCompliancePct,
      indicators: phbsSum.indicators.map(p => ({
        code: p.code,
        label: p.label,
        validN: p.validN,
        yaCount: p.yaCount,
        tidakCount: p.tidakCount,
        naCount: p.hasNA ? p.naCount : 0
      }))
    },
    iks: {
      totalEvaluated: iksSum.totalEvaluated,
      avgIks: Number(iksSum.avgIks.toFixed(3)),
      sehatCount: iksSum.sehatCount,
      praSehatCount: iksSum.praSehatCount,
      tidakSehatCount: iksSum.tidakSehatCount,
      indicators: iksSum.stats
    },
    deskripsiRuta: getAllDeskripsiStats("RUTA").stats,
    deskripsiIndAll: getAllDeskripsiStats("IND_ALL").stats
  };
  const scopeName = pkmVal === "ALL" ? (kecVal === "ALL" ? "Kab_Majene" : kecVal.replace(/\s+/g, "_")) : pkmVal.replace(/\s+/g, "_");
  downloadBlob(JSON.stringify(payload, null, 2), `data_ringkasan_${scopeName}.json`, "application/json");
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
  "P_Pendata": "Petugas Pendata",
  "ID_Ruta": "Nomor Urut Keluarga / Kode Rumah Tangga",
  "Kecamatan": "Nama Kecamatan",
  "Desa_Kel": "Nama Desa / Kelurahan",
  "Dusun_Ling": "Nama Dusun / Lingkungan",
  "KK_Nama": "Nama Kepala Keluarga / Responden Utama",
  "Jml_ART": "Jumlah Anggota Rumah Tangga (ART) dalam KK",
  "B1": "B.1 Apakah ada Anggota Rumah Tangga (ART) yang terdiagnosa Hipertensi / Tekanan Darah Tinggi?",
  "B2": "B.2 Apakah ada Anggota Rumah Tangga (ART) yang terdiagnosa Diabetes Melitus / Kencing Manis?",
  "B3": "B.3 Apakah ada Anggota Rumah Tangga (ART) yang terdiagnosa Penderita Gangguan JIWA berat (ODGJ)?",
  "B4": "B.4 Apakah ada Anggota Rumah Tangga (ART) penyandang DISABILITAS?",
  "B5": "B.5 Apakah ada Anggota Rumah Tangga (ART) yang merokok (rokok konvensional / elektrik) di dalam rumah?",
  "B6": "B.6 Seberapa sering keluarga mengonsumsi makanan tinggi gula, garam, atau lemak (gorengan/instan)?",
  "B7": "B.7 Seberapa sering keluarga mengonsumsi buah dan sayur setiap hari?",
  "B8": "B.8 Apakah ada Anggota Rumah Tangga (ART) yang mengalami batuk berdahak >2 minggu, sering demam malam, atau BB turun?",
  "B9": "B.9 Apakah ada Anggota Rumah Tangga (ART) yang mengalami diare berulang atau muntaber dalam 1 bulan terakhir?",
  "B10": "B.10 Apakah rumah memiliki akses Air Bersih yang cukup dan layak untuk kebutuhan sehari-hari?",
  "B11": "B.11 Apakah keluarga memiliki dan menggunakan Jamban Sehat (WC dengan tangki septik)?",
  "B12": "B.12 Apakah keluarga Memiliki dan Rutin Mencuci Tangan dengan Air Mengalir dan sabun?",
  "B13": "B.13 Apakah di lingkungan rumah terdapat jentik nyamuk / genangan air yang tidak tertutup?",
  "B14": "B.14 Bagaimana kondisi pencahayaan dan ventilasi udara di dalam rumah?",
  "B15": "B.15 Status Kepemilikan Rumah Bangunan Tempat Tinggal?",
  "B16": "B.16 Apakah Bapak/Ibu Pernah Mendapatkan Edukasi dari Kader Petugas Kesehatan Tentang Kesehatan Keluarga",
  "B17": "B.17 Apakah Keluarga Pernah Mendapatkan Informasi Kesehatan Tentang Perilaku Hidup Bersih Sehat",
  "B17_Ket": "B.17 (Jika YA) Darimana Sumber Informasi Kesehatan Didapatkan",
  "PHBS_1": "Indikator PHBS 1: Persalinan ditolong oleh tenaga kesehatan (di faskes / nakes terlatih)",
  "PHBS_2": "Indikator PHBS 2: Pemberian ASI Eksklusif (Bayi 0-6 bulan hanya diberi ASI)",
  "PHBS_3": "Indikator PHBS 3: Menimbang balita setiap bulan secara rutin di Posyandu / Faskes",
  "PHBS_4": "Indikator PHBS 4: Menggunakan air bersih untuk kebutuhan minum, memasak, mandi, mencuci",
  "PHBS_5": "Indikator PHBS 5: Mencuci tangan dengan air mengalir dan sabun",
  "PHBS_6": "Indikator PHBS 6: Menggunakan jamban sehat (leher angsa dengan tangki septik)",
  "PHBS_7": "Indikator PHBS 7: Memberantas jentik nyamuk di rumah secara rutin seminggu sekali (3M Plus)",
  "PHBS_8": "Indikator PHBS 8: Makan buah dan sayur setiap hari (minimal 3 porsi)",
  "PHBS_9": "Indikator PHBS 9: Melakukan aktivitas fisik / olahraga setiap hari (minimal 30 menit)",
  "PHBS_10": "Indikator PHBS 10: Tidak merokok di dalam rumah (tidak ada anggota keluarga/tamu merokok di dalam)"
};

const IND_VAR_LABELS = {
  "P_Pendata": "Petugas Pendata",
  "ID_Ruta": "Nomor Urut Keluarga / Kode Rumah Tangga (Foreign Key)",
  "ART_Nama": "Nama Anggota Rumah Tangga (ART)",
  "ART_Hubungan": "A.1 Hubungan dengan kepala keluarga",
  "ART_StatusKawin": "A.2 Status perkawinan",
  "ART_UsiaKawin1": "A.3 Usia kawin pertama (Tahun)",
  "ART_JK": "A.4 Jenis Kelamin",
  "ART_Usia": "Usia ART dalam TAHUN (Isi 0 untuk bayi di bawah 1 tahun)",
  "ART_Pekerjaan": "A.5 Jenis Pekerjaan",
  "ART_Pendidikan": "A.6 Pendidikan Terakhir",
  "ART_Agama": "A.7 Agama/kepercayaan yang dianut",
  "ART_JKN": "A.9 Kepesertaan JKN / Asuransi lainnya",
  "ART_Faskes": "A.10 Fasilitas Kesehatan Pertama yang dikunjungi jika sakit",
  "Modul_Kategori": "Pilih Kategori / Modul Tambahan Spesifik untuk ART Ini",
  "C1": "C.1 Terdapat Pasangan Usia Subur (PUS)",
  "C2": "C.2 Usia Ibu Saat Ini (Tahun)",
  "C3": "C.3 Apakah Responden sedang hamil saat ini atau tidak?",
  "C4": "C.4 Saat ini menggunakan alat / obat / cara KB (kontrasepsi)?",
  "C5": "C.5 Jenis alat / obat / cara KB yang dipakai saat ini atau terakhir dipakai",
  "C6": "C.6 Alasan utama tidak pakai KB atau putus pakai KB",
  "D1": "D.1 Apakah Ibu Memiliki Buku KIA?",
  "D2": "D.2 Usia Ibu Pada Kehamilan Saat Ini (Tahun)",
  "D3": "D.3 Usia Kehamilan Saat Ini (Minggu)",
  "D4": "D.4 Usia Anak Terakhir (Tahun)",
  "D5_L": "D.5 Jumlah anak lahir hidup - Laki-laki",
  "D5_P": "D.5 Jumlah anak lahir hidup - Perempuan",
  "D6_L": "D.6 Jumlah anak lahir mati - Laki-laki",
  "D6_P": "D.6 Jumlah anak lahir mati - Perempuan",
  "D7": "D.7 Penapisan Faktor 4 Terlalu",
  "D8": "D.8 Fasilitas Kesehatan Pertama yang dikunjungi jika Ibu Melahirkan",
  "D9": "D.9 Apakah Ibu Hamil Memiliki Riwayat Penyakit",
  "D10": "D.10 Kunjungan Rumah / Pelayanan Kesehatan Oleh Petugas/Kader",
  "D11": "D.11 Rutin Mengikuti Kelas Ibu Hamil (Min 4 kali)",
  "D12": "D.12 Rutin Mengonsumsi Tablet Tambah Darah (TTD)",
  "D13": "D.13 Mengetahui Tentang P4K (Persiapan Persalinan & Pencegahan Komplikasi)",
  "D14": "D.14 Mengetahui Tentang IMD (Inisiasi Menyusu Dini)",
  "D15": "D.15 Mengetahui Tanda-tanda bahaya kehamilan",
  "D16": "D.16 Mengetahui Pentingnya ANC minimal 6x (2x oleh Dokter)",
  "D17": "D.17 Mengetahui Pentingnya Pemenuhan gizi seimbang Ibu Hamil",
  "D18": "D.18 Setelah Kehamilan Berencana Menggunakan KB",
  "D19": "D.19 Jenis KB yang Akan Digunakan Setelah kehamilan",
  "D20": "D.20 Alasan utama tidak pakai KB Setelah Kehamilan",
  "D21": "D.21 Pernah Mendapatkan Informasi Kesehatan Tentang Ibu & Keluarga",
  "D22": "D.22 (Jika YA) Darimana Sumber Informasi Kesehatan Didapatkan",
  "E0_UsiaBulan": "E.0 Berapa usia aktual anak dalam satuan BULAN? (0-59)",
  "E1": "E.1 Apakah Anak memiliki Buku KIA / KMS?",
  "E2": "E.2 Apakah Ibu Mengerti / Paham Tentang Fungsi dan Manfaat Buku KIA / KMS?",
  "E4": "E.4 Apakah Anak Mendapatkan ASI Eksklusif Pada Usia 0 - 6 Bulan?",
  "E3": "E.3 Apakah Anak Mendapatkan Imunisasi Dasar Lengkap (IDL)?",
  "E6": "E.6 Rutin Menimbang di Posyandu Setiap Bulan?",
  "E6_Alasan": "E.6 (Jika Tidak Pernah) Alasan tidak menimbang di Posyandu",
  "E13": "E.13 Mendapatkan obat cacing rutin tiap 6 bulan?",
  "E5": "E.5 Mengonsumsi Protein Hewani Sehari Sebelum Wawancara?",
  "E7": "E.7 Apakah Anak pernah mengalami Diare dalam 3 bulan terakhir?",
  "E8": "E.8 Apakah Anak pernah Menderita ISPA / Batuk / Pilek / Pneumonia (3 bulan terakhir)?",
  "E9": "E.9 Memiliki Riwayat Lahir Prematur atau BBLR (<2500 gram)?",
  "E10": "E.10 Tempat Pengobatan Jika Balita Sakit (Diare/ISPA/Lainnya)",
  "E11_Status": "E.11 Memiliki riwayat kelainan bawaan / alergi / penyakit kronis?",
  "E11_Ket": "E.11 (Jika Ya) Sebutkan jenis kelainan / alergi / penyakit kronis",
  "E12": "E.12 Menerima kapsul Vitamin A 2x dalam setahun (Februari & Agustus)?",
  "E14": "E.14 Orang Tua Pernah Mendapatkan Edukasi Kesehatan Anak & Tumbuh Kembang",
  "E15": "E.15 Pernah Mendapatkan Informasi Kesehatan Terkait Tumbuh Kembang Anak",
  "E16": "E.16 (Jika YA) Darimana Sumber Informasi Kesehatan Didapatkan",
  "F1_TB": "F.1 Tinggi Badan (Cm) [Remaja]",
  "F1_BB": "F.1 Berat Badan (Kg) [Remaja]",
  "F2_Makan": "F.2 Berapa kali makan makanan utama dalam sehari?",
  "F3_SayurBuah": "F.3 Seberapa sering mengonsumsi buah dan sayur dalam seminggu?",
  "F4_JunkFood": "F.4 Berapa kali mengonsumsi minuman manis / fast food dalam seminggu?",
  "F5_Aktivitas": "F.5 Durasi melakukan aktivitas fisik ringan/olahraga dalam sehari",
  "F6_Gejala": "F.6 Frekuensi pusing, cepat lelah, atau mata berkunang-kunang (1 bulan terakhir)",
  "F7_NyeriHaid": "F.7 (Khusus Remaja Putri) Nyeri haid berlebihan hingga mengganggu aktivitas",
  "F8_Tidur": "F.8 Rata-rata jam tidur di malam hari",
  "F9_Cemas": "F.9 Seberapa sering merasa cemas, gelisah, atau sulit tidur (2 minggu terakhir)",
  "F10_Minat": "F.10 Seberapa sering kehilangan minat atau kesenangan dalam melakukan aktivitas harian",
  "F11_Curhat": "F.11 Apakah memiliki teman/keluarga tempat curhat saat ada masalah kesehatan?",
  "F11_Ket": "F.11 (Ket) Jika YA, dengan siapa saudara curhat?",
  "F12_RokokVape": "F.12 Aktif merokok / menggunakan rokok elektrik (vape)?",
  "F13_Napza": "F.13 Mengonsumsi NAPZA dan obat-obatan lainnya?",
  "F14_Medsos": "F.14 Durasi penggunaan media sosial / gadget di luar jam sekolah dalam sehari",
  "F15_InfoKespro": "F.15 Pernah mendapatkan edukasi mengenai kesehatan reproduksi remaja?",
  "F16_SumberKespro": "F.16 (Jika Pernah) Darimana sumber informasi kesehatan didapatkan?",
  "G1_HubLansia": "G.1 Hubungan dengan Lansia",
  "G3_PekerjaanLansia": "G.3 Jenis Pekerjaan Terakhir / Saat Ini",
  "G4_PendidikanLansia": "G.4 Pendidikan Terakhir Lansia",
  "G6_JKNLansia": "G.6 Kepesertaan JKN / Asuransi Lainnya Lansia",
  "G7_FaskesLansia": "G.7 Fasilitas Kesehatan Pertama yang Dikunjungi Jika Sakit",
  "H1_Hipertensi": "H.1 Riwayat Hipertensi / Tekanan Darah Tinggi [Lansia]",
  "H2_Diabetes": "H.2 Riwayat Diabetes Melitus / Kencing Manis [Lansia]",
  "H3_ODGJ": "H.3 Riwayat Gangguan Jiwa Berat (ODGJ) [Lansia]",
  "H4_KronisLain": "H.4 Apakah memiliki riwayat penyakit kronis lainnya?",
  "H4_Sebutkan": "H.4 (Ket) Sebutkan jenis penyakit kronis lainnya",
  "H4_Status": "H.4 Status pengobatan penyakit kronis lainnya",
  "H5_Mandiri": "H.5 Apakah dapat beraktivitas sehari-hari secara mandiri?",
  "H6_Penglihatan": "H.6 Bagaimana kondisi pengelihatan lansia?",
  "H7_Pendengaran": "H.7 Bagaimana kondisi pendengaran lansia?",
  "H8_Jatuh": "H.8 Riwayat jatuh dalam 6 bulan terakhir",
  "H9_BuahSayur": "H.9 Seberapa sering mengonsumsi buah dan sayur setiap hari?",
  "H10_Batuk": "H.10 Mengalami batuk berdahak >2 minggu, sering demam malam, atau BB turun?",
  "H11_Edukasi": "H.11 Pernah mendapatkan edukasi dari kader/petugas tentang kesehatan lansia",
  "H12_Rujukan": "H.12 Pernah mendapatkan rujukan ke faskes/puskesmas dari petugas/kader",
  "H13_InfoKeluarga": "H.13 Apakah keluarga pernah mendapatkan informasi kesehatan tentang kesehatan lansia",
  "H14_SumberInfo": "H.14 (Jika YA) Darimana sumber informasi kesehatan didapatkan?"
};

const DESKRIPSI_EXCLUDE_KEYS = new Set([
  "_Puskesmas", "_PrevPkm", "_DesaBaku", "_DusunBaku", "_KaderBaku",
  "_OverridePkm", "_SourceFile", "_AutoCorrectedDesaFrom", "_IsOrphan",
  "ID_Responden", "ID_Ruta", "KK_Nama", "ART_Nama", "Timestamp", "Tanggal"
]);

function filterIndividuByTarget(inds, targetGroup) {
  if (!targetGroup || targetGroup === "IND_ALL") return inds;
  if (targetGroup === "IND_UMUM") {
    return inds.filter(i => cleanText(i.Modul_Kategori).startsWith("1="));
  }
  if (targetGroup === "IND_WUS") {
    return inds.filter(i => cleanText(i.Modul_Kategori).startsWith("2=") && !cleanText(i.C3).startsWith("1="));
  }
  if (targetGroup === "IND_BUMIL") {
    return inds.filter(i => cleanText(i.Modul_Kategori).startsWith("2=") && cleanText(i.C3).startsWith("1="));
  }
  if (targetGroup === "IND_BALITA") {
    return inds.filter(i => cleanText(i.Modul_Kategori).startsWith("3="));
  }
  if (targetGroup === "IND_REMAJA") {
    return inds.filter(i => cleanText(i.Modul_Kategori).startsWith("4="));
  }
  if (targetGroup === "IND_LANSIA") {
    return inds.filter(i => cleanText(i.Modul_Kategori).startsWith("5="));
  }
  return inds;
}

function isVarRelevantForTarget(varKey, targetGroup) {
  if (targetGroup === "RUTA") {
    if (["Desa_Kel", "Dusun_Ling", "Kecamatan", "P_Pendata"].includes(varKey)) return false;
    return true;
  }
  if (targetGroup === "IND_ALL") return true;

  const demoWusBumilBalita = new Set([
    "ART_Hubungan",
    "ART_JK",
    "ART_Pendidikan",
    "ART_Agama",
    "ART_JKN"
  ]);
  const demoRemajaLansia = new Set([
    "ART_Hubungan",
    "ART_JK",
    "ART_Usia",
    "ART_Pendidikan",
    "ART_Agama",
    "ART_JKN"
  ]);

  if (targetGroup === "IND_WUS") {
    return demoWusBumilBalita.has(varKey) || /^C\d/.test(varKey);
  }
  if (targetGroup === "IND_BUMIL") {
    return demoWusBumilBalita.has(varKey) || /^D\d/.test(varKey);
  }
  if (targetGroup === "IND_BALITA") {
    return demoWusBumilBalita.has(varKey) || /^E\d/.test(varKey);
  }
  if (targetGroup === "IND_REMAJA") {
    return demoRemajaLansia.has(varKey) || /^F\d/.test(varKey);
  }
  if (targetGroup === "IND_LANSIA") {
    return demoRemajaLansia.has(varKey) || /^[GH]\d/.test(varKey);
  }
  if (targetGroup === "IND_UMUM") {
    return /^(P_Pendata|ART_|Modul_Kategori)/.test(varKey);
  }
  return true;
}

function parseNumericStrict(raw) {
  if (raw === null || raw === undefined) return null;
  const s = String(raw).trim().replace(/,/g, ".");
  if (!s || /^[-.]$/.test(s)) return null;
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

function getAllDeskripsiStats(targetGroup = "RUTA") {
  const { rutas, inds } = getFilteredData();
  const isRuta = targetGroup === "RUTA";
  const records = isRuta ? rutas : filterIndividuByTarget(inds, targetGroup);
  const labelMap = isRuta ? RUTA_VAR_LABELS : IND_VAR_LABELS;
  const keySet = new Set();

  records.forEach(r => {
    Object.keys(r).forEach(k => {
      if (!DESKRIPSI_EXCLUDE_KEYS.has(k) && !k.startsWith("_") && isVarRelevantForTarget(k, targetGroup)) {
        keySet.add(k);
      }
    });
  });

  const keys = Array.from(keySet).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  return {
    recordsCount: records.length,
    stats: keys.map(k => computeVariableStats(records, k, labelMap))
  };
}

function getTargetGroupLabel(val) {
  const map = {
    RUTA: "RUTA (Rumah Tangga)",
    IND_ALL: "Individu — Semua Sasaran",
    IND_UMUM: "Individu — ART Umum",
    IND_WUS: "Individu — WUS / PUS (Tidak Hamil)",
    IND_BUMIL: "Individu — Ibu Hamil (Bumil)",
    IND_BALITA: "Individu — Anak Balita (0–5 Thn)",
    IND_REMAJA: "Individu — Remaja (10–19 Thn)",
    IND_LANSIA: "Individu — Lansia (60+ Thn)"
  };
  return map[val] || val;
}

function ensureTabDeskripsiDOM() {
  if (document.getElementById("tab-deskripsi")) return;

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
          <span class="card-hint">Menampilkan <strong>teks pertanyaan lengkap</strong>, jumlah valid (n), missing, Mean / SD / Median / Min–Max untuk numerik, serta distribusi frekuensi (n &amp; %) untuk kategorik. Kelompok Individu dapat dipilah per sasaran: WUS, Bumil, Balita, Remaja, dan Lansia.</span>
        </div>
        <button id="btnDownloadDeskripsi" class="btn btn-primary btn-sm">&#11015; Unduh Deskripsi (.xlsx)</button>
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center; margin-bottom:16px;">
        <select id="deskSourceSelect" class="tbl-input" style="max-width:290px;">
          <optgroup label="Rumah Tangga">
            <option value="RUTA">RUTA (Rumah Tangga)</option>
          </optgroup>
          <optgroup label="Individu per Kelompok Sasaran">
            <option value="IND_ALL">Individu — Semua Kelompok Sasaran</option>
            <option value="IND_WUS">Individu — WUS / PUS (Tidak Hamil)</option>
            <option value="IND_BUMIL">Individu — Ibu Hamil (Bumil)</option>
            <option value="IND_BALITA">Individu — Anak Balita (0–5 Thn)</option>
            <option value="IND_REMAJA">Individu — Remaja (10–19 Thn)</option>
            <option value="IND_LANSIA">Individu — Lansia (60+ Thn)</option>
            <option value="IND_UMUM">Individu — ART Umum</option>
          </optgroup>
        </select>
        <select id="deskTypeFilter" class="tbl-input" style="max-width:210px;">
          <option value="ALL">Semua Tipe (Numerik &amp; Kategorik)</option>
          <option value="NUMERIK">Hanya Variabel Numerik</option>
          <option value="KATEGORIK">Hanya Variabel Kategorik</option>
        </select>
        <input id="deskSearchInput" class="tbl-input" type="text" placeholder="Cari pertanyaan (misal: hipertensi, ASI, rokok, usia)..." style="flex:1; min-width:220px;" />
      </div>
      <div id="deskSummaryGrid" class="kpi-grid" style="margin-bottom:18px; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr));"></div>

      <div id="deskNumericSection" class="mb-20">
        <h4 style="margin:0 0 10px 0; color:var(--navy, #1e3a5f);">A. Variabel Numerik (Statistik Deskriptif)</h4>
        <div class="table-responsive">
          <table class="data-table" id="tblDeskNumerik">
            <thead>
              <tr>
                <th>No.</th>
                <th>Pertanyaan Kuesioner</th>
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
  document.getElementById("deskSearchInput").addEventListener("input", debounce(renderTabDeskripsi, 250));
  document.getElementById("btnDownloadDeskripsi").addEventListener("click", exportDeskripsiExcel);
}

function renderTabDeskripsi() {
  ensureTabDeskripsiDOM();
  const pane = document.getElementById("tab-deskripsi");
  if (!pane) return;

  const targetGroup = document.getElementById("deskSourceSelect").value;
  const typeFilter = document.getElementById("deskTypeFilter").value;
  const q = document.getElementById("deskSearchInput").value.trim().toLowerCase();

  const { recordsCount, stats: allStats } = getAllDeskripsiStats(targetGroup);
  const filtered = allStats.filter(s => {
    if (typeFilter !== "ALL" && s.varType !== typeFilter) return false;
    if (q && !`${s.varKey} ${s.label}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const numList = filtered.filter(s => s.varType === "NUMERIK");
  const catList = filtered.filter(s => s.varType === "KATEGORIK");

  document.getElementById("deskSummaryGrid").innerHTML = `
    <div class="kpi-card accent-navy" style="padding:12px 14px;">
      <span class="kpi-label">Kelompok Sasaran Aktif</span>
      <div class="kpi-value" style="font-size:16px; line-height:1.3;">${getTargetGroupLabel(targetGroup)}</div>
      <span class="kpi-sub">${fmtNum(recordsCount)} responden sesuai filter</span>
    </div>
    <div class="kpi-card accent-teal" style="padding:12px 14px;">
      <span class="kpi-label">Total Pertanyaan / Variabel</span>
      <div class="kpi-value" style="font-size:20px;">${fmtNum(filtered.length)}</div>
      <span class="kpi-sub">Dari ${fmtNum(allStats.length)} kolom relevan</span>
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

  const numSection = document.getElementById("deskNumericSection");
  numSection.style.display = typeFilter === "KATEGORIK" ? "none" : "block";
  const tbNum = document.querySelector("#tblDeskNumerik tbody");
  if (numList.length === 0) {
    tbNum.innerHTML = `<tr><td colspan="10" style="text-align:center; color:#64748b; padding:16px;">Tidak ada variabel numerik yang cocok dengan filter saat ini.</td></tr>`;
  } else {
    tbNum.innerHTML = numList.map((s, idx) => `
      <tr>
        <td>${idx + 1}</td>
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

  const catSection = document.getElementById("deskCatSection");
  catSection.style.display = typeFilter === "NUMERIK" ? "none" : "block";
  const catContainer = document.getElementById("deskCatContainer");
  if (catList.length === 0) {
    catContainer.innerHTML = `<div style="text-align:center; color:#64748b; padding:16px;">Tidak ada variabel kategorik yang cocok dengan filter saat ini.</div>`;
  } else {
    catContainer.innerHTML = catList.slice(0, 80).map(s => {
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
            <div><strong>${s.label}</strong></div>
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
  const targetGroup = document.getElementById("deskSourceSelect")?.value || "RUTA";
  const scope = pkmVal === "ALL" ? "Kab_Majene" : pkmVal.replace(/\s+/g, "_");
  const wb = XLSX.utils.book_new();

  const { stats } = getAllDeskripsiStats(targetGroup);
  const numRows = stats.filter(s => s.varType === "NUMERIK").map((s, i) => ({
    No: i + 1,
    Kelompok_Sasaran: getTargetGroupLabel(targetGroup),
    Pertanyaan_Kuesioner: s.label,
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
        Kelompok_Sasaran: getTargetGroupLabel(targetGroup),
        Pertanyaan_Kuesioner: s.label,
        Kategori_Jawaban: c.value,
        Frekuensi_n: c.count,
        Persen_Valid: Number(c.pct.toFixed(1)),
        Total_Valid_n: s.validN,
        Missing: s.missingCount
      });
    });
  });

  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(numRows.length ? numRows : [{ Info: "Tidak ada variabel numerik" }]), "Deskripsi_Numerik");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(catRows.length ? catRows : [{ Info: "Tidak ada variabel kategorik" }]), "Deskripsi_Kategorik");

  XLSX.writeFile(wb, `Deskripsi_${targetGroup}_SADAR_${scope}.xlsx`);
}

// ============================================================================
// 6. INITIALIZATION & EVENT LISTENERS
// ============================================================================
document.addEventListener("DOMContentLoaded", async () => {
  await loadStateFromDB();
  ensureTabDeskripsiDOM();
  relinkAndRefreshAll();

  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
      renderActiveTabOnly();
    });
  });

  const uploadPanel = document.getElementById("uploadPanel");
  document.getElementById("btnOpenUpload").addEventListener("click", () => uploadPanel.classList.toggle("hidden"));
  document.getElementById("btnEmptyUpload").addEventListener("click", () => uploadPanel.classList.remove("hidden"));
  document.getElementById("btnCloseUpload").addEventListener("click", () => uploadPanel.classList.add("hidden"));
  document.getElementById("btnEmptyGoMaster").addEventListener("click", () => {
    document.querySelector('[data-tab="tab-master"]').click();
  });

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

  const filterKecEl = document.getElementById("filterKec");
  if (filterKecEl) {
    filterKecEl.addEventListener("change", () => {
      updatePkmDropdown();
      updateDesaDropdown();
      renderDashboard();
    });
  }
  document.getElementById("filterPkm").addEventListener("change", () => {
    updateDesaDropdown();
    renderDashboard();
  });
  document.getElementById("filterDesa").addEventListener("change", renderDashboard);
  document.getElementById("filterCleanMode").addEventListener("change", renderDashboard);

  document.getElementById("filterAuditType").addEventListener("change", () => filterAndRenderAuditRows(getFilteredData().audits));
  document.getElementById("searchAuditInput").addEventListener("input", debounce(() => filterAndRenderAuditRows(getFilteredData().audits), 250));
  document.getElementById("btnDownloadAuditTab").addEventListener("click", () => exportFullExcel(true));

  const bindDownload = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", fn);
  };
  bindDownload("btnDownloadRekapPkm", () => exportHtmlTableToExcel("#tblRekapPkm", "Rekap_Puskesmas", "Rekap_Capaian_Puskesmas_SADAR"));
  bindDownload("btnDownloadIndRuta", () => exportHtmlTableToExcel("#tblIndikatorRuta", "Indikator_RUTA", "Indikator_Kesehatan_Keluarga_SADAR"));
  bindDownload("btnDownloadPhbs", exportPhbsExcel);
  bindDownload("btnDownloadSiklus", () => exportHtmlTableToExcel("#tblIndikatorSiklus", "Indikator_Siklus_Hidup", "Indikator_Siklus_Hidup_SADAR"));
  bindDownload("btnDownloadIks", exportIksExcel);
  bindDownload("btnDownloadDusun", () => exportHtmlTableToExcel("#tblDusun", "Sebaran_Dusun", "Sebaran_Desa_Dusun_SADAR"));
  bindDownload("btnDownloadKader", () => exportHtmlTableToExcel("#tblKader", "Kontribusi_Kader", "Kontribusi_Petugas_Kader_SADAR"));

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

  const expMenuEl = document.getElementById("exportDropdown");
  if (expMenuEl && !document.getElementById("btnExportRingkasanJson")) {
    const btnRing = document.createElement("button");
    btnRing.id = "btnExportRingkasanJson";
    btnRing.className = "dropdown-item";
    btnRing.innerHTML = "&#9889; Ekspor Ringkasan Publik (.json)";
    btnRing.addEventListener("click", exportRingkasanPublikJson);
    expMenuEl.appendChild(btnRing);
  }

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

  document.getElementById("btnResetDb").addEventListener("click", async () => {
    if (!confirm("Yakin ingin menghapus seluruh data survei yang tersimpan di browser ini? (Master Wilayah tetap tersimpan)")) return;
    state.rutaRecords = [];
    state.indRecords = [];
    state.auditLogs = [];
    relinkAndRefreshAll();
    await saveStateToDB();
  });
});

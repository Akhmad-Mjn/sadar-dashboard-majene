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
function normalizeRecordKeys(rawObj) {
  if (!rawObj || typeof rawObj !== "object") return rawObj;
  const keyMap = {
    id_responden: "ID_Responden",
    id: "ID_Responden",
    id_ruta: "ID_Ruta",
    no_kk: "ID_Ruta",
    kk: "ID_Ruta",
    kk_nama: "KK_Nama",
    nama_kk: "KK_Nama",
    kepala_keluarga: "KK_Nama",
    desa_kel: "Desa_Kel",
    desa: "Desa_Kel",
    kelurahan: "Desa_Kel",
    dusun_ling: "Dusun_Ling",
    dusun: "Dusun_Ling",
    lingkungan: "Dusun_Ling",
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
    art_statuskawin: "ART_StatusKawin",
    status_kawin: "ART_StatusKawin",
    f12_rokokvape: "F12_RokokVape",
    h1_hipertensi: "H1_Hipertensi"
  };

  const normalized = { ...rawObj };
  for (const [k, v] of Object.entries(rawObj)) {
    const lower = k.toLowerCase().trim();
    if (keyMap[lower] && normalized[keyMap[lower]] === undefined) {
      normalized[keyMap[lower]] = v;
    }
    // Standarisasi kode pertanyaan B1..B12, C1..H10 jika huruf kecil (misal b5 -> B5)
    if (/^[b-h]\d+$/i.test(lower)) {
      const upperCode = lower.toUpperCase();
      if (normalized[upperCode] === undefined) normalized[upperCode] = v;
    }
    // Standarisasi PHBS_1 sampai PHBS_10
    const phbsMatch = lower.match(/^phbs_?([1-9]|10)$/);
    if (phbsMatch) {
      const stdPhbs = `PHBS_${phbsMatch[1]}`;
      if (normalized[stdPhbs] === undefined) normalized[stdPhbs] = v;
    }
  }
  return normalized;
}

function detectTableType(rowObj, titleHint = "") {
  const hint = String(titleHint || "").toLowerCase();
  if (hint.includes("individu") || hint.includes("art")) return "INDIVIDU";
  if (hint.includes("ruta") || hint.includes("keluarga")) return "RUTA";

  if (!rowObj || typeof rowObj !== "object") return "UNKNOWN";
  const keysLower = Object.keys(rowObj).map(k => k.toLowerCase().trim());

  const isIndividu = keysLower.some(k =>
    ["modul_kategori", "kategori_modul", "art_nama", "nama_art", "art_usia", "art_jkn", "e3", "c3"].includes(k)
  );
  if (isIndividu) return "INDIVIDU";

  const isRuta = keysLower.some(k =>
    ["kk_nama", "nama_kk", "kepala_keluarga", "phbs_1", "phbs1", "desa_kel", "jml_art", "jumlah_art", "b5", "b12"].includes(k)
  );
  if (isRuta) return "RUTA";

  return "UNKNOWN";
}

// Ekstrak daftar nama kolom dari objek schema (.sadar format { schema, data })
function extractHeadersFromSchema(schemaObj) {
  if (!schemaObj) return [];
  if (Array.isArray(schemaObj)) {
    return schemaObj.map(item => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object") return item.name || item.key || item.id || item.field || item.label || "";
      return "";
    }).filter(Boolean);
  }
  if (typeof schemaObj === "object") {
    const candidateArr = schemaObj.fields || schemaObj.columns || schemaObj.headers || schemaObj.questions || schemaObj.items;
    if (Array.isArray(candidateArr)) {
      return extractHeadersFromSchema(candidateArr);
    }
  }
  return [];
}

// Konversi struktur { title, schema, data } milik SADAR Pro menjadi array of objects
function parseSchemaDataPackage(pkgObj) {
  if (!pkgObj || typeof pkgObj !== "object" || !Array.isArray(pkgObj.data)) return null;

  const titleHint = pkgObj.title || pkgObj.name || "";
  const headers = extractHeadersFromSchema(pkgObj.schema);
  const rawRows = pkgObj.data;

  if (rawRows.length === 0) {
    return { rRows: [], iRows: [], isEmptyPackage: true, titleHint };
  }

  let objectRows = [];
  if (Array.isArray(rawRows[0])) {
    // Jika baris berupa array nilai [val1, val2, ...] -> pasangkan dengan headers dari schema
    objectRows = rawRows.map(arr => {
      const obj = {};
      arr.forEach((val, idx) => {
        const colName = headers[idx] || `col_${idx}`;
        obj[colName] = val;
      });
      return normalizeRecordKeys(obj);
    });
  } else if (typeof rawRows[0] === "object" && rawRows[0] !== null) {
    objectRows = rawRows.map(normalizeRecordKeys);
  }

  const t = detectTableType(objectRows[0] || {}, titleHint);
  if (t === "RUTA") return { rRows: objectRows, iRows: [] };
  if (t === "INDIVIDU") return { rRows: [], iRows: objectRows };

  return null;
}

// Telusuri seluruh lapisan JSON (.sadar) secara rekursif untuk menemukan array data
function extractArraysFromJson(node, parentKey = "", collected = { rRows: [], iRows: [], foundKeys: [], debugSample: "" }) {
  if (!node) return collected;

  // Jika ada string JSON di dalam properti (double-encoded JSON)
  if (typeof node === "string") {
    const s = node.trim();
    if (s.startsWith("{") || s.startsWith("[")) {
      try {
        extractArraysFromJson(JSON.parse(s), parentKey, collected);
      } catch (_) {}
    }
    return collected;
  }

  // Cek khusus format paket SADAR Pro: { id, title, lastModified, schema, data }
  if (!Array.isArray(node) && typeof node === "object" && Array.isArray(node.data)) {
    const pkgRes = parseSchemaDataPackage(node);
    if (pkgRes) {
      collected.rRows.push(...pkgRes.rRows);
      collected.iRows.push(...pkgRes.iRows);
      if (pkgRes.isEmptyPackage) {
        collected.debugSample = `Paket "${pkgRes.titleHint}" kosong (0 baris data)`;
      }
      return collected;
    }
  }

  if (Array.isArray(node)) {
    if (node.length > 0 && typeof node[0] === "object" && node[0] !== null && !Array.isArray(node[0])) {
      const normItems = node.map(normalizeRecordKeys);
      const sample = normItems[0];
      if (!collected.debugSample) {
        collected.debugSample = Object.keys(sample).slice(0, 8).join(", ");
      }
      const t = detectTableType(sample, parentKey);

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
    for (const [k, v] of Object.entries(node)) {
      collected.foundKeys.push(k);
      extractArraysFromJson(v, k, collected);
    }
  }
  return collected;
}

function parseSingleFile(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = (e.target.result || "").replace(/^\uFEFF/, "");
      const trimmed = content.trim();

      // 1. Cek apakah format JSON (.sadar / .json)
      if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
        try {
          const parsed = JSON.parse(trimmed);
          const { rRows, iRows, foundKeys, debugSample } = extractArraysFromJson(parsed);
          const info = debugSample || [...new Set(foundKeys)].slice(0, 10).join(", ");
          resolve({
            fileName: file.name,
            format: "JSON (.sadar)",
            rRows,
            iRows,
            debugKeys: info
          });
          return;
        } catch (jsonErr) {
          console.warn(`Gagal parse JSON pada ${file.name}, mencoba fallback ke CSV:`, jsonErr);
        }
      }

      // 2. Parse sebagai CSV (termasuk file .sadar yang berisi teks CSV)
      Papa.parse(content, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const rows = (results.data || []).map(normalizeRecordKeys);
          const sample = rows[0] || {};
          const t = detectTableType(sample, file.name);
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
      const infoKey = res.debugKeys ? ` (Info: <code>${res.debugKeys}</code>)` : "";
      logBox.innerHTML += `<div class="log-item warn">&#9888; <strong>${f.name}</strong>: Struktur kolom tidak dikenali atau data kosong.${infoKey}</div>`;
      continue;
    }

    res.rRows.forEach(raw => {
      const sig = `${cleanText(raw.ID_Responden)}|${cleanText(raw.ID_Ruta)}|${normalizeKey(raw.KK_Nama)}`;
      if (existingRutaSigs.has(sig)) {
        skippedRuta++;
        return;
      }
      existingRutaSigs.add(sig);
      const geo = resolveWilayah(raw.Desa_Kel, raw.ID_Ruta, state.wilayahMaster, overridePkm);
      raw._Puskesmas = geo.puskesmas;
      raw._DesaBaku = geo.desaBaku;
      raw._DusunBaku = standardizeDusun(raw.Dusun_Ling);
      raw._KaderBaku = standardizePetugas(raw.P_Pendata);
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
function relinkAndRefreshAll() {
  // Petakan ulang seluruh RUTA berdasarkan wilayahMaster terkini
  const rutaMap = new Map();
  state.rutaRecords.forEach(r => {
    const geo = resolveWilayah(r.Desa_Kel, r.ID_Ruta, state.wilayahMaster, "AUTO");
    r._Puskesmas = geo.puskesmas;
    r._DesaBaku = geo.desaBaku;
    r._DusunBaku = standardizeDusun(r.Dusun_Ling);
    r._KaderBaku = standardizePetugas(r.P_Pendata);
    const idR = cleanText(r.ID_Ruta);
    if (idR && !rutaMap.has(idR)) rutaMap.set(idR, r);
  });

  // Hubungkan setiap Individu ke Puskesmas & Desa RUTA induknya
  state.indRecords.forEach(ind => {
    const idR = cleanText(ind.ID_Ruta);
    const parent = rutaMap.get(idR);
    if (parent) {
      ind._Puskesmas = parent._Puskesmas;
      ind._DesaBaku = parent._DesaBaku;
      ind._DusunBaku = parent._DusunBaku;
      ind._IsOrphan = false;
    } else {
      const kode6 = idR.replace(/[^0-9]/g, "").slice(0, 6);
      ind._Puskesmas = ind._OverridePkm || KEC_TO_DEFAULT_PKM[kode6] || "Belum Terpetakan";
      ind._DesaBaku = "(Tanpa Induk RUTA / Orphan)";
      ind._DusunBaku = "(ORPHAN)";
      ind._IsOrphan = true;
    }
    ind._KaderBaku = standardizePetugas(ind.P_Pendata);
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
  renderTabPhbs(rutas);
  renderTab3DusunKader(rutas, inds, audits);
  renderTab4Audit(audits);
  renderTab5MasterWilayah();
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

// ============================================================================
// 3B. KALKULASI & RENDER 10 INDIKATOR PHBS TATANAN RUMAH TANGGA (PERMENKES 2269/2011)
// ============================================================================
const PHBS_CONFIG = [
  { code: "PHBS_1", label: "Persalinan ditolong oleh tenaga kesehatan", conditional: true },
  { code: "PHBS_2", label: "Memberi bayi ASI eksklusif", conditional: true },
  { code: "PHBS_3", label: "Menimbang bayi dan balita secara berkala", conditional: true },
  { code: "PHBS_4", label: "Menggunakan air bersih", conditional: false },
  { code: "PHBS_5", label: "Mencuci tangan dengan air bersih dan sabun (CTPS)", conditional: false },
  { code: "PHBS_6", label: "Menggunakan jamban sehat", conditional: false },
  { code: "PHBS_7", label: "Memberantas jentik di rumah (PSN 3M Plus)", conditional: false },
  { code: "PHBS_8", label: "Makan buah dan sayur setiap hari", conditional: false },
  { code: "PHBS_9", label: "Melakukan aktivitas fisik setiap hari", conditional: false },
  { code: "PHBS_10", label: "Tidak merokok di dalam rumah", conditional: false }
];

// Evaluasi nilai jawaban satu indikator PHBS:
// Mengembalikan "YES" (terpenuhi), "NO" (tidak terpenuhi), atau "NA" (tidak ada sasaran / kosong)
function evalPhbsAnswer(rawVal, isConditional) {
  const s = cleanText(rawVal);
  if (!s) return "NA";
  const lower = s.toLowerCase();

  // Deteksi "Tidak Ada Sasaran / Tidak Berlaku / N/A"
  if (
    lower.startsWith("3=") ||
    lower.startsWith("9=") ||
    lower.startsWith("0=") ||
    /tidak ada|bukan sasaran|tidak berlaku|n\/a|na\b/i.test(lower)
  ) {
    return "NA";
  }

  // Deteksi jawaban Memenuhi Syarat
  if (
    lower.startsWith("1=") ||
    lower === "1" ||
    /^ya\b|^memenuhi|^terpenuhi|^sesuai/i.test(lower)
  ) {
    return "YES";
  }

  // Deteksi jawaban Tidak Memenuhi Syarat
  if (
    lower.startsWith("2=") ||
    lower === "2" ||
    /^tidak\b|^belum\b|^tidak memenuhi/i.test(lower)
  ) {
    return "NO";
  }

  return isConditional ? "NA" : "NO";
}

function evaluateSingleRutaPhbs(ruta) {
  let applicable = 0;
  let met = 0;
  const failedItems = [];
  const perItem = {};

  PHBS_CONFIG.forEach((cfg, idx) => {
    const status = evalPhbsAnswer(ruta[cfg.code], cfg.conditional);
    perItem[cfg.code] = status;
    if (status === "YES") {
      applicable++;
      met++;
    } else if (status === "NO") {
      applicable++;
      failedItems.push(`${idx + 1}. ${cfg.label}`);
    }
  });

  if (applicable === 0) {
    return {
      applicable: 0,
      met: 0,
      pct: 0,
      statusCode: "BELUM_DIISI",
      statusLabel: "Belum Diisi",
      strata: "-",
      failedItems,
      perItem
    };
  }

  const pct = (met / applicable) * 100;
  const isBerPhbs = met === applicable; // 100% dari indikator yang berlaku di RUTA tersebut
  let strata = "Pratama (<50%)";
  if (isBerPhbs) strata = "Paripurna / Ber-PHBS (100%)";
  else if (pct >= 75) strata = "Utama (75–99%)";
  else if (pct >= 50) strata = "Madya (50–74%)";

  return {
    applicable,
    met,
    pct,
    statusCode: isBerPhbs ? "BER_PHBS" : "TIDAK_PHBS",
    statusLabel: isBerPhbs ? "Ber-PHBS" : "Tidak Ber-PHBS",
    strata,
    failedItems,
    perItem
  };
}

function renderTabPhbs(rutas) {
  const evaluated = rutas.map(r => ({
    ruta: r,
    phbs: evaluateSingleRutaPhbs(r)
  }));

  const validList = evaluated.filter(x => x.phbs.statusCode !== "BELUM_DIISI");
  const berPhbsList = validList.filter(x => x.phbs.statusCode === "BER_PHBS");
  const tidakPhbsList = validList.filter(x => x.phbs.statusCode === "TIDAK_PHBS");
  const utamaList = validList.filter(x => x.phbs.statusCode === "TIDAK_PHBS" && x.phbs.pct >= 75);
  const pratamaMadyaList = validList.filter(x => x.phbs.statusCode === "TIDAK_PHBS" && x.phbs.pct < 75);

  const totalValid = validList.length;
  document.getElementById("kpiPhbsYa").textContent = fmtNum(berPhbsList.length);
  document.getElementById("kpiPhbsYaSub").textContent = `${fmtPct(berPhbsList.length, totalValid)} dari ${fmtNum(totalValid)} RUTA dinilai PHBS`;

  document.getElementById("kpiPhbsTidak").textContent = fmtNum(tidakPhbsList.length);
  document.getElementById("kpiPhbsTidakSub").textContent = `${fmtPct(tidakPhbsList.length, totalValid)} belum memenuhi 100% indikator berlaku`;

  document.getElementById("kpiPhbsUtama").textContent = fmtNum(utamaList.length);
  document.getElementById("kpiPhbsUtamaSub").textContent = `${fmtPct(utamaList.length, totalValid)} (kurang 1–2 indikator lagi)`;

  document.getElementById("kpiPhbsPratamaMadya").textContent = fmtNum(pratamaMadyaList.length);
  document.getElementById("kpiPhbsPratamaMadyaSub").textContent = `${fmtPct(pratamaMadyaList.length, totalValid)} butuh pembinaan intensif`;

  // Tabel A: Capaian 10 Indikator PHBS
  const tb10 = document.querySelector("#tblPhbs10 tbody");
  tb10.innerHTML = "";
  PHBS_CONFIG.forEach((cfg, idx) => {
    let nYes = 0;
    let nNo = 0;
    let nNa = 0;
    evaluated.forEach(item => {
      const st = item.phbs.perItem[cfg.code];
      if (st === "YES") nYes++;
      else if (st === "NO") nNo++;
      else nNa++;
    });
    const nApplicable = nYes + nNo;
    tb10.innerHTML += `
      <tr>
        <td>${idx + 1}</td>
        <td><code>${cfg.code}</code></td>
        <td><strong>${cfg.label}</strong></td>
        <td>${cfg.conditional ? "Bersyarat (Jika ada sasaran)" : "Universal (Semua RUTA)"}</td>
        <td class="num">${fmtNum(nApplicable)}</td>
        <td class="num">${fmtNum(nYes)}</td>
        <td class="num">${fmtNum(nNo)}</td>
        <td class="num">${fmtNum(nNa)}</td>
        <td class="num"><strong>${fmtPct(nYes, nApplicable)}</strong></td>
      </tr>
    `;
  });

  // Tabel B: Rekapitulasi PHBS per Puskesmas
  const tbPkm = document.querySelector("#tblPhbsPkm tbody");
  tbPkm.innerHTML = "";
  const pkmList = getUniquePkmNames();
  pkmList.forEach((pName, idx) => {
    const pRutas = state.rutaRecords.filter(r => r._Puskesmas === pName);
    const pEval = pRutas.map(evaluateSingleRutaPhbs).filter(x => x.statusCode !== "BELUM_DIISI");
    const cYa = pEval.filter(x => x.statusCode === "BER_PHBS").length;
    const cNo = pEval.filter(x => x.statusCode === "TIDAK_PHBS").length;
    const cUtama = pEval.filter(x => x.statusCode === "TIDAK_PHBS" && x.pct >= 75).length;
    const cMadya = pEval.filter(x => x.statusCode === "TIDAK_PHBS" && x.pct >= 50 && x.pct < 75).length;
    const cPratama = pEval.filter(x => x.statusCode === "TIDAK_PHBS" && x.pct < 50).length;

    tbPkm.innerHTML += `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${pName}</strong></td>
        <td class="num">${fmtNum(pEval.length)}</td>
        <td class="num">${fmtNum(cYa)}</td>
        <td class="num"><strong>${fmtPct(cYa, pEval.length)}</strong></td>
        <td class="num">${fmtNum(cNo)}</td>
        <td class="num">${fmtNum(cUtama)}</td>
        <td class="num">${fmtNum(cMadya)}</td>
        <td class="num">${fmtNum(cPratama)}</td>
      </tr>
    `;
  });

  // Tabel C: Daftar RUTA dengan Filter
  window._lastEvaluatedPhbs = evaluated;
  filterAndRenderPhbsRutaRows();
}

function filterAndRenderPhbsRutaRows() {
  const list = window._lastEvaluatedPhbs || [];
  const statusFilter = document.getElementById("filterPhbsStatus").value;
  const q = document.getElementById("searchPhbsInput").value.trim().toLowerCase();

  const filtered = list.filter(({ ruta, phbs }) => {
    if (statusFilter !== "ALL" && phbs.statusCode !== statusFilter) return false;
    if (q) {
      const hay = `${ruta.ID_Ruta} ${ruta.KK_Nama} ${ruta._DesaBaku} ${ruta._Puskesmas} ${ruta._KaderBaku}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const tbList = document.querySelector("#tblPhbsRutaList tbody");
  tbList.innerHTML = "";
  filtered.slice(0, 500).forEach(({ ruta, phbs }, idx) => {
    const pillClass = phbs.statusCode === "BER_PHBS"
      ? "pill-ok"
      : (phbs.statusCode === "TIDAK_PHBS" ? "pill-high" : "pill-med");
    tbList.innerHTML += `
      <tr>
        <td>${idx + 1}</td>
        <td><span class="pill ${pillClass}">${phbs.statusLabel}</span></td>
        <td>${phbs.strata}</td>
        <td><strong>${phbs.met} / ${phbs.applicable}</strong> (${phbs.applicable > 0 ? phbs.pct.toFixed(0) + "%" : "-"})</td>
        <td>${ruta._Puskesmas || "-"}</td>
        <td>${ruta._DesaBaku || "-"}</td>
        <td><code>${ruta.ID_Ruta || "-"}</code></td>
        <td><strong>${ruta.KK_Nama || "-"}</strong></td>
        <td>${phbs.failedItems.length > 0 ? phbs.failedItems.join("; ") : (phbs.statusCode === "BER_PHBS" ? "Semua indikator terpenuhi" : "Data PHBS belum terisi")}</td>
      </tr>
    `;
  });
}

function exportPhbsExcel() {
  const wb = XLSX.utils.book_new();
  const { rutas, pkmVal } = getFilteredData();
  const prefix = pkmVal === "ALL" ? "Kab_Majene" : pkmVal.replace(/\s+/g, "_");

  // Sheet 1: Capaian 10 Indikator
  const rows10 = Array.from(document.querySelectorAll("#tblPhbs10 tbody tr")).map(tr => {
    const tds = Array.from(tr.querySelectorAll("td")).map(td => td.innerText.trim());
    return {
      No: tds[0], Kode: tds[1], Indikator_PHBS: tds[2], Jenis_Sasaran: tds[3],
      Sasaran_Berlaku_N: tds[4], Memenuhi_n: tds[5], Tidak_Memenuhi: tds[6],
      Tidak_Ada_Sasaran_NA: tds[7], Persentase_Capaian: tds[8]
    };
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows10), "1_Capaian_10_Indikator");

  // Sheet 2: Rekap per Puskesmas
  const rowsPkm = Array.from(document.querySelectorAll("#tblPhbsPkm tbody tr")).map(tr => {
    const tds = Array.from(tr.querySelectorAll("td")).map(td => td.innerText.trim());
    return {
      No: tds[0], Puskesmas: tds[1], Total_RUTA_Dinilai: tds[2],
      Ber_PHBS: tds[3], Persen_Ber_PHBS: tds[4], Tidak_Ber_PHBS: tds[5],
      Utama: tds[6], Madya: tds[7], Pratama: tds[8]
    };
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rowsPkm), "2_Rekap_PHBS_Puskesmas");

  // Sheet 3: Rincian Status PHBS per RUTA
  const rowsRuta = rutas.map((r, i) => {
    const ev = evaluateSingleRutaPhbs(r);
    return {
      No: i + 1,
      Puskesmas: r._Puskesmas,
      Desa_Kelurahan: r._DesaBaku,
      Dusun_Lingkungan: r._DusunBaku,
      ID_RUTA_No_KK: r.ID_Ruta,
      Nama_Kepala_Keluarga: r.KK_Nama,
      Petugas_Pendata: r._KaderBaku,
      Indikator_Terpenuhi: ev.met,
      Indikator_Berlaku: ev.applicable,
      Skor_Persen: ev.applicable > 0 ? Number(ev.pct.toFixed(1)) : 0,
      Status_Akhir_PHBS: ev.statusLabel,
      Klasifikasi_Pembinaan: ev.strata,
      Indikator_Belum_Terpenuhi: ev.failedItems.join("; ")
    };
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rowsRuta), "3_Status_PHBS_Per_RUTA");

  XLSX.writeFile(wb, `Laporan_10_Indikator_PHBS_${prefix}.xlsx`);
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
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(auditRows), auditOnly ? "Log_Audit_Anomali" : "4_Log_Audit_Anomali");

  const fname = auditOnly
    ? `Log_Audit_Anomali_SADAR_${prefix}.xlsx`
    : `Rekap_Lengkap_SADAR_${prefix}.xlsx`;
  XLSX.writeFile(wb, fname);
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
// 6. INITIALIZATION & EVENT LISTENERS
// ============================================================================
document.addEventListener("DOMContentLoaded", async () => {
  await loadStateFromDB();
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

  // PHBS Tab Filters & Export
  document.getElementById("filterPhbsStatus").addEventListener("change", filterAndRenderPhbsRutaRows);
  document.getElementById("searchPhbsInput").addEventListener("input", filterAndRenderPhbsRutaRows);
  document.getElementById("btnExportPhbsExcel").addEventListener("click", exportPhbsExcel);

  // Audit Filters
  document.getElementById("filterAuditType").addEventListener("change", () => filterAndRenderAuditRows(getFilteredData().audits));
  document.getElementById("searchAuditInput").addEventListener("input", () => filterAndRenderAuditRows(getFilteredData().audits));
  document.getElementById("btnDownloadAuditTab").addEventListener("click", () => exportFullExcel(true));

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

// Mesin Penyeragaman & Audit Kualitas Data SADAR Pro Kabupaten Majene

// Referensi Verifikasi Dusun/Lingkungan -> Desa/Kelurahan Baku (Hanya untuk Audit Anomali, TIDAK memindahkan wilayah otomatis)
// Puskesmas & Kecamatan diambil dinamis dari Master Wilayah agar selalu sinkron dengan Excel/Tabel Master
const DUSUN_WILAYAH_REF = {
  // Lingkungan di Kelurahan Totoli (PKM Totoli)
  "TOTOLI": { desa: "Totoli" },
  "MANGGE": { desa: "Totoli" },
  "PASSARANG": { desa: "Totoli" },
  "TALUMUNG": { desa: "Totoli" },
  "GAROGO": { desa: "Totoli" },
  "GAROGO SELATAN": { desa: "Totoli" },
  "GAROGO UTARA": { desa: "Totoli" },
  "DETENG-DETENG": { desa: "Totoli" },
  "DETENG DETENG": { desa: "Totoli" },
  "DETENGDETENG": { desa: "Totoli" },

  // Dusun di Desa Palipi Soreang (PKM Totoli)
  "KANAPPE": { desa: "Palipi Soreang" },
  "KANAPE": { desa: "Palipi Soreang" }
};

function lookupDusunRefDetail(dusunBaku, wilayahMaster) {
  const ref = DUSUN_WILAYAH_REF[dusunBaku];
  if (!ref) return null;
  const targetNorm = normalizeKey(ref.desa);
  const found = (wilayahMaster || []).find(w => normalizeKey(w.desa) === targetNorm);
  return {
    desa: found ? found.desa : ref.desa,
    puskesmas: found ? found.puskesmas : (ref.puskesmas || "Belum Terpetakan"),
    kecamatan: found ? found.kecamatan : (ref.kecamatan || "")
  };
}

function cleanText(val) {
  if (val === null || val === undefined) return "";
  return String(val).trim();
}

function normalizeKey(str) {
  return cleanText(str)
    .toLowerCase()
    .replace(/^(kel\.?|kelurahan|desa)\s+/i, "")
    .replace(/[^a-z0-9]/g, "");
}

function standardizeDusun(raw) {
  const s = cleanText(raw).toUpperCase().replace(/\s+/g, " ");
  if (!s) return "(TIDAK DIISI)";
  // Normalisasi variasi umum di Majene
  return s
    .replace(/^DSN\.?\s+/i, "")
    .replace(/^DUSUN\s+/i, "")
    .replace(/^LINGK\.?\s+/i, "")
    .replace(/^LINGKUNGAN\s+/i, "")
    .replace(/BATUMETTO[,\s]*DO/g, "BATUMETTO'DO")
    .replace(/BARUMETTO'DO/g, "BATUMETTO'DO")
    .trim();
}

function standardizePetugas(raw) {
  const s = cleanText(raw).toUpperCase().replace(/\s+/g, " ");
  if (!s) return "(TANPA NAMA)";
  if (/^\d{10,}$/.test(s)) return "(SALAH INPUT NO. KK)";
  return s.replace(/[.,]+$/, "").trim();
}

function resolveWilayah(desaRaw, idRutaRaw, wilayahMaster, overridePkm, dusunRaw = "") {
  const cleanDesa = cleanText(desaRaw);
  const normD = normalizeKey(cleanDesa);
  const dusunBaku = standardizeDusun(dusunRaw);
  const idRuta = cleanText(idRutaRaw).replace(/[^0-9]/g, "");
  const kode6 = idRuta.slice(0, 6);

  // Catat potensi ketidaksesuaian Dusun vs Desa/Kel tanpa mengubah wilayah asli petugas
  const dusunRef = lookupDusunRefDetail(dusunBaku, wilayahMaster);
  const mismatchInfo = (dusunRef && normD && normalizeKey(dusunRef.desa) !== normD)
    ? `Dusun/Lingk '${dusunBaku}' berada di ${dusunRef.desa} (${dusunRef.puskesmas}), namun tertulis '${cleanDesa}'`
    : "";

  if (overridePkm && overridePkm !== "AUTO") {
    return {
      puskesmas: overridePkm,
      kecamatan: "",
      desaBaku: cleanDesa || "(Tidak Terpetakan)",
      mismatchInfo
    };
  }

  // 1. Cocokkan nama desa atau alias di Master Wilayah
  if (normD) {
    for (const item of wilayahMaster) {
      if (normalizeKey(item.desa) === normD) {
        return { puskesmas: item.puskesmas, kecamatan: item.kecamatan, desaBaku: item.desa, mismatchInfo };
      }
      if (item.alias) {
        const aliases = item.alias.split(",").map(a => normalizeKey(a));
        if (aliases.includes(normD)) {
          return { puskesmas: item.puskesmas, kecamatan: item.kecamatan, desaBaku: item.desa, mismatchInfo };
        }
      }
    }
  }

  // 2. Fallback dari 6 digit awal No. KK
  if (kode6 && KEC_TO_DEFAULT_PKM[kode6]) {
    return {
      puskesmas: KEC_TO_DEFAULT_PKM[kode6],
      kecamatan: "",
      desaBaku: cleanDesa || "(Belum Terpetakan)",
      mismatchInfo
    };
  }

  return {
    puskesmas: "Belum Terpetakan",
    kecamatan: "",
    desaBaku: cleanDesa || "(Belum Terpetakan)",
    mismatchInfo
  };
}

function runDataAudit(rutaList, indList, wilayahMasterRef) {
  const activeMaster = wilayahMasterRef || (typeof DEFAULT_WILAYAH_MASTER !== 'undefined' ? DEFAULT_WILAYAH_MASTER : []);
  const logs = [];
  const rutaById = new Map();
  const rutaCountById = new Map();

  // Hitung frekuensi ID_Ruta di tabel RUTA
  rutaList.forEach(r => {
    const idR = cleanText(r.ID_Ruta);
    if (!idR) return;
    rutaCountById.set(idR, (rutaCountById.get(idR) || 0) + 1);
    if (!rutaById.has(idR)) rutaById.set(idR, []);
    rutaById.get(idR).push(r);
  });

  // 1. Audit Tabel RUTA
  rutaList.forEach(r => {
    const idR = cleanText(r.ID_Ruta);
    const idResp = cleanText(r.ID_Responden);
    const kkNama = cleanText(r.KK_Nama);
    const pkm = r._Puskesmas || "Belum Terpetakan";
    const kader = standardizePetugas(r.P_Pendata);

    // 1.0 Log Ketidaksesuaian Desa/Kelurahan vs Dusun/Lingkungan (Tanpa Auto-Koreksi)
    const dusunBaku = r._DusunBaku || standardizeDusun(r.Dusun_Ling);
    const dusunRef = lookupDusunRefDetail(dusunBaku, activeMaster);
    const normDesaInput = normalizeKey(r.Desa_Kel);
    if (dusunRef && normDesaInput && normalizeKey(dusunRef.desa) !== normDesaInput) {
      logs.push({
        prioritas: "Tinggi",
        kategori: "Salah Input Desa/Kel (Tidak Cocok dengan Dusun)",
        puskesmas: pkm,
        tabel: "RUTA",
        idResponden: idResp,
        idRuta: idR,
        nama: kkNama,
        kader: kader,
        keterangan: `Desa/Kel tertulis '${cleanText(r.Desa_Kel)}' (masuk ${pkm}), padahal Dusun/Lingk '${dusunBaku}' adalah wilayah ${dusunRef.desa} (${dusunRef.puskesmas}). Petugas wajib memperbaiki entri asli di aplikasi SADAR.`
      });
    }

    // 1a. Duplikasi ID RUTA / Multi-KK 1 Nomor
    if (idR && (rutaCountById.get(idR) || 0) > 1) {
      const groupRows = rutaById.get(idR);
      const uniqueNames = new Set(groupRows.map(x => cleanText(x.KK_Nama).toLowerCase()));
      const isMultiKK = uniqueNames.size > 1;
      const kat = isMultiKK ? "1 ID RUTA Dipakai Banyak KK Berbeda" : "Duplikasi ID RUTA (KK Sama)";
      logs.push({
        prioritas: "Tinggi",
        kategori: kat,
        puskesmas: pkm,
        tabel: "RUTA",
        idResponden: idResp,
        idRuta: idR,
        nama: kkNama,
        kader: kader,
        keterangan: isMultiKK
          ? `No. KK ${idR} dipakai oleh ${groupRows.length} kepala keluarga berbeda (${Array.from(uniqueNames).join(", ")}). Pecah/perbaiki No. KK yang keliru.`
          : `ID RUTA ${idR} muncul ${groupRows.length} kali dengan nama KK sama (${kkNama}). Hapus entri duplikat.`
      });
    }

    // 1b. Kode wilayah No. KK bukan 7605 (Majene)
    const digits = idR.replace(/[^0-9]/g, "");
    if (digits.length >= 4 && !digits.startsWith("7605")) {
      logs.push({
        prioritas: "Sedang",
        kategori: "Kode Wilayah No. KK Bukan 7605",
        puskesmas: pkm,
        tabel: "RUTA",
        idResponden: idResp,
        idRuta: idR,
        nama: kkNama,
        kader: kader,
        keterangan: `No. KK diawali '${digits.slice(0, 4)}' (bukan 7605 Kab. Majene). Verifikasi apakah KK pendatang luar daerah atau salah ketik 4 digit awal.`
      });
    }

    // 1c. Kesalahan input Jml_ART atau P_Pendata
    const jmlArtStr = cleanText(r.Jml_ART);
    if (jmlArtStr.length >= 10 || Number(jmlArtStr) > 25 || Number(jmlArtStr) <= 0) {
      logs.push({
        prioritas: "Sedang",
        kategori: "Kesalahan Input Jumlah ART / Kolom",
        puskesmas: pkm,
        tabel: "RUTA",
        idResponden: idResp,
        idRuta: idR,
        nama: kkNama,
        kader: kader,
        keterangan: `Kolom Jml_ART terisi tidak wajar ('${jmlArtStr}'). Koreksi sesuai jumlah anggota keluarga riil.`
      });
    }
  });

  // Kelompokkan Individu per ID_Ruta untuk cek kesamaan nama balita vs ibu & duplikasi
  const indByRuta = new Map();
  const indSigCount = new Map();
  indList.forEach(ind => {
    const idR = cleanText(ind.ID_Ruta);
    if (!indByRuta.has(idR)) indByRuta.set(idR, []);
    indByRuta.get(idR).push(ind);

    const sig = `${idR}|${normalizeKey(ind.ART_Nama)}|${cleanText(ind.ART_Usia)}`;
    indSigCount.set(sig, (indSigCount.get(sig) || 0) + 1);
  });

  // 2. Audit Tabel Individu
  indList.forEach(ind => {
    const idR = cleanText(ind.ID_Ruta);
    const idResp = cleanText(ind.ID_Responden);
    const nama = cleanText(ind.ART_Nama);
    const usia = parseFloat(ind.ART_Usia);
    const modul = cleanText(ind.Modul_Kategori);
    const kawin = cleanText(ind.ART_StatusKawin);
    const usiaKawin = parseFloat(ind.ART_UsiaKawin1);
    const kader = standardizePetugas(ind.P_Pendata);

    // Gunakan Puskesmas yang sudah terpetakan pada record Individu / RUTA induk
    const parentRutas = rutaById.get(idR);
    const pkm = (parentRutas && parentRutas.length > 0)
      ? parentRutas[0]._Puskesmas
      : (ind._Puskesmas || KEC_TO_DEFAULT_PKM[idR.replace(/[^0-9]/g, "").slice(0, 6)] || "Belum Terpetakan");

    // 2a. Individu Orphan (Tidak terhubung form RUTA)
    if (!parentRutas || parentRutas.length === 0) {
      logs.push({
        prioritas: "Tinggi",
        kategori: "Individu Orphan (Tanpa Form RUTA)",
        puskesmas: pkm,
        tabel: "Individu",
        idResponden: idResp,
        idRuta: idR,
        nama: nama,
        kader: kader,
        keterangan: `No. KK ${idR} tidak ditemukan pada tabel RUTA sehingga tidak terpetakan ke Desa/Dusun. Input Form RUTA induk atau samakan 16 digit No. KK.`
      });
    }

    // 2b. Duplikasi Entri Individu Identik
    const sig = `${idR}|${normalizeKey(nama)}|${cleanText(ind.ART_Usia)}`;
    if ((indSigCount.get(sig) || 0) > 1) {
      logs.push({
        prioritas: "Tinggi",
        kategori: "Duplikasi Entri Individu Identik",
        puskesmas: pkm,
        tabel: "Individu",
        idResponden: idResp,
        idRuta: idR,
        nama: nama,
        kader: kader,
        keterangan: `Individu '${nama}' (usia ${ind.ART_Usia} thn) terinput ${indSigCount.get(sig)} kali pada No. KK yang sama. Hapus baris duplikat.`
      });
    }

    // 2c. Salah Modul Sasaran (Usia vs Modul — menyesuaikan SOP hanya balita bungsu yang mengisi Modul 3)
    if (!isNaN(usia)) {
      if (usia <= 5 && !modul.startsWith("3=")) {
        const familyMembers = indByRuta.get(idR) || [];
        const hasYoungerOrModul3Sibling = familyMembers.some(m => {
          if (m === ind) return false;
          const mUsia = parseFloat(m.ART_Usia);
          const mModul = cleanText(m.Modul_Kategori);
          return (!isNaN(mUsia) && mUsia <= 5 && (mModul.startsWith("3=") || mUsia < usia));
        });

        // Validasi SOP: Jika anak usia <= 5 thn tercatat sebagai ART Umum (1=...) DAN di KK yang sama
        // sudah ada balita yang lebih bungsu atau sudah ada balita yang mengisi Modul 3, maka SAH (bukan anomali).
        const isValidOlderToddlerAsArtUmum = modul.startsWith("1=") && hasYoungerOrModul3Sibling;

        if (!isValidOlderToddlerAsArtUmum) {
          let ketBalita = `Anak usia ${usia} thn tercatat di '${modul || "Kosong"}' (seharusnya Modul 3=Anak Balita 0-5 Tahun Modul E).`;
          if (modul.startsWith("1=") && !hasYoungerOrModul3Sibling) {
            ketBalita = `Anak usia ${usia} thn adalah satu-satunya/bungsu balita di KK ini namun tercatat di '${modul}' (seharusnya mengisi Modul 3=Anak Balita 0-5 Tahun Modul E).`;
          } else if (modul.startsWith("2=") || modul.startsWith("4=") || modul.startsWith("5=")) {
            ketBalita = `Anak usia ${usia} thn salah masuk ke modul dewasa/remaja/lansia ('${modul}'). Pindahkan ke Modul 3 (Balita) atau Modul 1 (ART Umum) jika bukan balita bungsu.`;
          }

          logs.push({
            prioritas: "Tinggi",
            kategori: "Salah Modul Sasaran (Balita / Usia)",
            puskesmas: pkm,
            tabel: "Individu",
            idResponden: idResp,
            idRuta: idR,
            nama: nama,
            kader: kader,
            keterangan: ketBalita
          });
        }
      } else if (usia >= 60 && !modul.startsWith("5=")) {
        logs.push({
          prioritas: "Sedang",
          kategori: "Salah Modul Sasaran (Lansia 60+)",
          puskesmas: pkm,
          tabel: "Individu",
          idResponden: idResp,
          idRuta: idR,
          nama: nama,
          kader: kader,
          keterangan: `Lansia usia ${usia} thn tercatat di '${modul || "Kosong"}' (seharusnya Modul 5=Lansia 60+ Tahun Modul G-H).`
        });
      }
    }

    // 2d. Nama Ibu Terinput pada Entri Anak Balita (Modul E)
    if (modul.startsWith("3=") && nama) {
      const familyMembers = indByRuta.get(idR) || [];
      const adultSameName = familyMembers.find(
        m => m !== ind && normalizeKey(m.ART_Nama) === normalizeKey(nama) && parseFloat(m.ART_Usia) >= 15
      );
      if (adultSameName) {
        logs.push({
          prioritas: "Tinggi",
          kategori: "Nama Ibu Terinput pada Entri Balita",
          puskesmas: pkm,
          tabel: "Individu",
          idResponden: idResp,
          idRuta: idR,
          nama: nama,
          kader: kader,
          keterangan: `Entri Modul E (Balita usia ${ind.ART_Usia} thn) memakai nama '${nama}' yang identik dengan anggota dewasa/ibu di KK yang sama. Ganti dengan nama anak sebenarnya.`
        });
      }
    }

    // 2e. Anomali Usia Kawin Pertama
    if (kawin && !kawin.startsWith("1=") && !isNaN(usiaKawin)) {
      if (usiaKawin < 12 || (!isNaN(usia) && usiaKawin > usia)) {
        logs.push({
          prioritas: "Sedang",
          kategori: "Anomali Usia Kawin Pertama",
          puskesmas: pkm,
          tabel: "Individu",
          idResponden: idResp,
          idRuta: idR,
          nama: nama,
          kader: kader,
          keterangan: `Status '${kawin}' dengan Usia Kawin Pertama = ${usiaKawin} thn (usia kini ${ind.ART_Usia} thn). Perbaiki usia menikah pertama.`
        });
      }
    }

    // 2f. Salah input P_Pendata berupa angka No. KK
    if (/^\d{10,}$/.test(cleanText(ind.P_Pendata))) {
      logs.push({
        prioritas: "Sedang",
        kategori: "Kesalahan Input Jumlah ART / Kolom",
        puskesmas: pkm,
        tabel: "Individu",
        idResponden: idResp,
        idRuta: idR,
        nama: nama,
        kader: kader,
        keterangan: `Kolom P_Pendata terisi deretan angka ('${ind.P_Pendata}'). Ganti dengan nama petugas pendata.`
      });
    }
  });

  return logs;
}

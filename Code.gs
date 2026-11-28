/**********************************************************************
 * IURAN LIBURAN BRASTAGI version 1.0 - MODERN DASHBOARD & EDITABLE
 **********************************************************************/

const SHEET_PESERTA = 'Peserta';
const SHEET_IURAN   = 'Iuran';
const BULAN_ID = ['Januari','Februari','Maret','April','Mei','Juni',
                  'Juli','Agustus','September','Oktober','November','Desember'];

function doGet(e) {
  const page = ((e && e.parameter && e.parameter.page) || '').toString().toLowerCase();
  const tpl = HtmlService.createTemplateFromFile(page === 'admin' ? 'Admin' : 'Visitor');
  tpl.url = ScriptApp.getService().getUrl();
  return tpl.evaluate()
    .setTitle('Iuran Liburan Brastagi')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function getSS_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('SPREADSHEET_ID');
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (err) { }
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) {
    props.setProperty('SPREADSHEET_ID', active.getId());
    return active;
  }
  const created = SpreadsheetApp.create('DB Iuran Liburan Brastagi');
  props.setProperty('SPREADSHEET_ID', created.getId());
  return created;
}

function getSheet_(name, headers) {
  const ss = getSS_();
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function pesertaSheet_() { return getSheet_(SHEET_PESERTA, ['Nama']); }
function iuranSheet_()   { return getSheet_(SHEET_IURAN, ['ID','Nama','Bulan','Besaran','Timestamp']); }

function bulanKey_(v) {
  if (v instanceof Date) {
    return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM');
  }
  const s = String(v || '').trim();
  const m = s.match(/^(\d{4})-(\d{1,2})/);
  if (m) return m[1] + '-' + ('0' + m[2]).slice(-2);
  return s;
}

function labelBulan_(key) {
  const m = String(key).match(/^(\d{4})-(\d{2})$/);
  if (!m) return String(key);
  return BULAN_ID[Number(m[2]) - 1] + ' ' + m[1];
}

function listPeserta_() {
  const sh = pesertaSheet_();
  const last = sh.getLastRow();
  if (last < 2) return [];
  const values = sh.getRange(2, 1, last - 1, 1).getValues();
  const out = [], seen = {};
  values.forEach(r => {
    const n = String(r[0]).trim();
    if (n && !seen[n.toLowerCase()]) { seen[n.toLowerCase()] = 1; out.push(n); }
  });
  return out;
}

function listIuran_() {
  const sh = iuranSheet_();
  const last = sh.getLastRow();
  if (last < 2) return [];
  const values = sh.getRange(2, 1, last - 1, 5).getValues();
  const out = [];
  values.forEach(r => {
    if (!r[1] && !r[2]) return;
    out.push({
      id: String(r[0] || ''),
      nama: String(r[1] || '').trim(),
      bulan: bulanKey_(r[2]),
      besaran: Number(r[3]) || 0
    });
  });
  return out;
}

/* ================== API ADMIN ================== */
function getAdminData() {
  const peserta = listPeserta_();
  const iuran = listIuran_().sort((a, b) => b.bulan.localeCompare(a.bulan));
  
  // Buat list tahun dari tahun ini - 1 hingga +10 tahun ke depan
  const currentYear = new Date().getFullYear();
  const years = [];
  for(let i = currentYear - 1; i <= currentYear + 10; i++) years.push(i.toString());

  return { peserta, iuran, years };
}

function addPeserta(nama) {
  nama = String(nama || '').trim().replace(/\s+/g, ' ');
  if (!nama) throw new Error('Nama tidak boleh kosong.');
  if (listPeserta_().some(n => n.toLowerCase() === nama.toLowerCase()))
    throw new Error('Nama "' + nama + '" sudah terdaftar.');
  pesertaSheet_().appendRow([nama]);
  return getAdminData();
}

function editPeserta(oldNama, newNama) {
  newNama = String(newNama || '').trim().replace(/\s+/g, ' ');
  if (!newNama) throw new Error('Nama baru tidak boleh kosong.');
  if (oldNama === newNama) return getAdminData();
  if (listPeserta_().some(n => n.toLowerCase() === newNama.toLowerCase()))
    throw new Error('Nama "' + newNama + '" sudah terdaftar.');

  // 1. Update di sheet Peserta
  const psh = pesertaSheet_();
  const pLast = psh.getLastRow();
  const pValues = psh.getRange(2, 1, pLast - 1, 1).getValues();
  let pRow = -1;
  for (let i = 0; i < pValues.length; i++) {
    if (String(pValues[i][0]).trim() === oldNama) { pRow = i + 2; break; }
  }
  if (pRow === -1) throw new Error('Peserta lama tidak ditemukan.');
  psh.getRange(pRow, 1).setValue(newNama);

  // 2. Update di sheet Iuran (agar riwayat tidak hilang)
  const ish = iuranSheet_();
  const iLast = ish.getLastRow();
  if (iLast >= 2) {
    const iValues = ish.getRange(2, 1, iLast - 1, 2).getValues();
    for (let i = 0; i < iValues.length; i++) {
      if (String(iValues[i][1]).trim() === oldNama) {
        ish.getRange(i + 2, 2).setValue(newNama);
      }
    }
  }
  return getAdminData();
}

function hapusPeserta(nama) {
  const target = String(nama || '').trim().toLowerCase();
  const sh = pesertaSheet_();
  const last = sh.getLastRow();
  if (last >= 2) {
    const values = sh.getRange(2, 1, last - 1, 1).getValues();
    for (let i = values.length - 1; i >= 0; i--) {
      if (String(values[i][0]).trim().toLowerCase() === target) sh.deleteRow(i + 2);
    }
  }
  const ish = iuranSheet_();
  const iLast = ish.getLastRow();
  if (iLast >= 2) {
    const iv = ish.getRange(2, 1, iLast - 1, 5).getValues();
    for (let i = iv.length - 1; i >= 0; i--) {
      if (String(iv[i][1]).trim().toLowerCase() === target) ish.deleteRow(i + 2);
    }
  }
  return getAdminData();
}

function tambahIuran(nama, bulan, besaran) {
  nama = String(nama || '').trim();
  bulan = bulanKey_(bulan);
  const nominal = Math.round(Number(String(besaran).replace(/[^\d.-]/g, '')));

  if (!nama || !/^\d{4}-\d{2}$/.test(bulan) || !nominal || nominal <= 0)
    throw new Error('Data tidak valid. Periksa nama, bulan, dan besaran.');

  const sudah = listIuran_().some(i => i.nama.toLowerCase() === nama.toLowerCase() && i.bulan === bulan);
  if (sudah) throw new Error('Iuran ' + nama + ' bulan ' + labelBulan_(bulan) + ' sudah ada.');

  const sh = iuranSheet_();
  const row = sh.getLastRow() + 1;
  sh.getRange(row, 1, 1, 3).setNumberFormat('@').setValues([[Utilities.getUuid(), nama, bulan]]);
  sh.getRange(row, 4).setValue(nominal);
  sh.getRange(row, 5).setValue(new Date());

  return getAdminData();
}

function editIuran(id, nama, bulan, besaran) {
  const sh = iuranSheet_();
  const last = sh.getLastRow();
  if (last < 2) throw new Error('Data kosong.');
  
  const values = sh.getRange(2, 1, last - 1, 4).getValues();
  let targetRow = -1;
  for (let i = 0; i < values.length; i++) {
    if (String(values[i][0]) === String(id)) { targetRow = i + 2; break; }
  }
  if (targetRow === -1) throw new Error('Data iuran tidak ditemukan.');

  // Cek duplikat jika bulan/nama diubah
  const nominal = Math.round(Number(String(besaran).replace(/[^\d.-]/g, '')));
  const isDuplicate = listIuran_().some(i => i.id !== id && i.nama.toLowerCase() === nama.toLowerCase() && i.bulan === bulan);
  if (isDuplicate) throw new Error('Iuran ' + nama + ' untuk bulan tersebut sudah ada.');

  sh.getRange(targetRow, 2, 1, 3).setNumberFormat('@').setValues([[nama, bulan, nominal]]);
  return getAdminData();
}

function hapusIuran(id) {
  const sh = iuranSheet_();
  const last = sh.getLastRow();
  if (last >= 2) {
    const values = sh.getRange(2, 1, last - 1, 1).getValues();
    for (let i = values.length - 1; i >= 0; i--) {
      if (String(values[i][0]) === String(id)) { sh.deleteRow(i + 2); break; }
    }
  }
  return getAdminData();
}

/* ================== API PUBLIK ================== */
function getPublicData() {
  const peserta = listPeserta_();
  const iuran = listIuran_();

  // Ambil semua bulan yang ada di database, urutkan
  const bulanSet = new Set(iuran.map(i => i.bulan));
  const allMonths = Array.from(bulanSet).sort().reverse(); // Terbaru di atas

  const perBulan = allMonths.map(key => {
    const rows = iuran.filter(i => i.bulan === key);
    const namaBayar = rows.map(r => r.nama.toLowerCase());
    const belum = peserta.filter(p => namaBayar.indexOf(p.toLowerCase()) === -1);
    return {
      key,
      label: labelBulan_(key),
      pembayar: rows.map(r => ({ nama: r.nama, besaran: r.besaran })),
      belum,
      total: rows.reduce((s, r) => s + r.besaran, 0),
      lunas: peserta.length > 0 && belum.length === 0
    };
  });

  return {
    jumlahPeserta: peserta.length,
    totalTerkumpul: iuran.reduce((s, r) => s + r.besaran, 0),
    perBulan,
    diperbarui: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd MMM yyyy HH:mm')
  };
}
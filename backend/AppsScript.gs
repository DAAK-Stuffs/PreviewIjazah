/**
 * Google Apps Script untuk Backend API Preview Ijazah
 *
 * INSTRUKSI DEPLOYMENT:
 * 1. Buka Google Sheets yang berisi data mahasiswa
 * 2. Klik Extensions > Apps Script
 * 3. Hapus kode default dan paste kode ini
 * 4. Sesuaikan nama sheet di variabel SHEET_NAME
 * 5. Klik Deploy > New deployment
 * 6. Pilih type: Web app
 * 7. Execute as: Me
 * 8. Who has access: Anyone
 * 9. Klik Deploy dan copy URL yang diberikan
 * 10. Paste URL tersebut ke src/services/api.js di variabel API_URL
 */

// Konfigurasi
const SHEET_NAME = "November2025"; // Sesuaikan dengan nama sheet Anda
const CACHE_DURATION = 300; // Cache selama 5 menit (dalam detik)

/**
 * Handle GET request
 */
function doGet(e) {
  try {
    const params = e.parameter;

    // Jika ada parameter nim, cari data spesifik mahasiswa
    if (params.nim) {
      const data = getMahasiswaByNim(params.nim);
      return createJsonResponse(data);
    }

    // Jika tidak ada parameter, return semua data
    const allData = getAllMahasiswaData();
    return createJsonResponse(allData);
  } catch (error) {
    return createJsonResponse(
      {
        error: true,
        message: error.message,
      },
      500
    );
  }
}

/**
 * Handle POST request (jika diperlukan untuk update data)
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    // Implementasi sesuai kebutuhan
    // Contoh: update data mahasiswa, tambah data baru, dll

    return createJsonResponse({
      success: true,
      message: "Data berhasil diproses",
    });
  } catch (error) {
    return createJsonResponse(
      {
        error: true,
        message: error.message,
      },
      500
    );
  }
}

/**
 * Ambil semua data mahasiswa dari sheet
 */
function getAllMahasiswaData() {
  const cache = CacheService.getScriptCache();
  const cacheKey = "all_mahasiswa_data";

  // Cek cache terlebih dahulu
  const cached = cache.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  const sheet =
    SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);

  if (!sheet) {
    throw new Error('Sheet "' + SHEET_NAME + '" tidak ditemukan');
  }

  // Ambil data mulai dari baris 2 (baris 1 adalah header)
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();

  if (lastRow < 2) {
    return [];
  }

  const dataRange = sheet.getRange(2, 1, lastRow - 1, lastCol);
  const values = dataRange.getValues();

  // Header kolom (HARUS sesuai urutan kolom di spreadsheet!)
  // Kolom A=NO, B=NIM, C=NAMA, D=EMAIL, E=Ponsel, F=ID_IJAZAH, dll
  const headers = [
    "no", // Kolom A
    "nim", // Kolom B
    "nama", // Kolom C
    "email", // Kolom D
    "ponsel", // Kolom E
    "idIjazah", // Kolom F
    "linkIjazah", // Kolom G
    "linkSkpi", // Kolom H
    "idTn", // Kolom I
    "linkTn", // Kolom J
  ];

  const result = values
    .map((row) => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index] !== undefined ? String(row[index]) : "";
      });
      return obj;
    })
    .filter((item) => item.nim); // Filter out empty rows

  // Simpan ke cache
  cache.put(cacheKey, JSON.stringify(result), CACHE_DURATION);

  return result;
}

/**
 * Ambil data mahasiswa berdasarkan NIM
 */
function getMahasiswaByNim(nim) {
  const allData = getAllMahasiswaData();
  const mahasiswa = allData.find((m) => m.nim === nim);

  if (!mahasiswa) {
    throw new Error("Mahasiswa dengan NIM " + nim + " tidak ditemukan");
  }

  return mahasiswa;
}

/**
 * Buat response JSON dengan CORS headers
 */
function createJsonResponse(data, statusCode = 200) {
  const output = ContentService.createTextOutput(JSON.stringify(data));
  output.setMimeType(ContentService.MimeType.JSON);

  // Tambahkan CORS headers
  return output;
}

/**
 * Test function - panggil manual untuk testing
 */
function testGetAllData() {
  const data = getAllMahasiswaData();
  Logger.log("Total data: " + data.length);
  Logger.log("Sample data: " + JSON.stringify(data[0]));
  return data;
}

/**
 * Test function untuk cari by NIM
 */
function testGetByNim() {
  const nim = "21.92.0347"; // Ganti dengan NIM yang ada
  const data = getMahasiswaByNim(nim);
  Logger.log("Data mahasiswa: " + JSON.stringify(data));
  return data;
}

/**
 * Clear cache manually
 */
function clearCache() {
  const cache = CacheService.getScriptCache();
  cache.removeAll(["all_mahasiswa_data"]);
  Logger.log("Cache cleared");
}

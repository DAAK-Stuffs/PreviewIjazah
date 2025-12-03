/**
 * Google Apps Script - API untuk Data Konfirmasi Revisi dengan Upload File
 * Untuk spreadsheet: Konfirmasi Preview Ijazah & Judul TA/Skripsi (Responses)
 *
 * Deploy sebagai Web App terpisah
 */

const SPREADSHEET_ID = "YOUR_KONFIRMASI_SPREADSHEET_ID"; // Ganti dengan ID spreadsheet konfirmasi
const SHEET_NAME = "Form Responses 1"; // Sesuaikan dengan nama sheet
const DRIVE_FOLDER_ID = "YOUR_DRIVE_FOLDER_ID"; // Ganti dengan ID folder Google Drive untuk upload file

/**
 * Handle GET requests - Fetch all confirmation data
 */
function doGet(e) {
  try {
    const action = e.parameter.action || "getAll";

    switch (action) {
      case "getAll":
        return getAllConfirmationData();
      case "getByNim":
        return getDataByNim(e.parameter.nim);
      default:
        return createResponse(false, "Invalid action", null);
    }
  } catch (error) {
    return createResponse(false, error.toString(), null);
  }
}

/**
 * Handle POST requests - Update status, create pengajuan, update pengajuan, upload file
 */
function doPost(e) {
  try {
    // Handle both JSON and form-encoded data
    let params;
    if (e.postData.type === "application/x-www-form-urlencoded") {
      // Form-encoded data (to avoid CORS preflight)
      params = e.parameter;

      // Parse JSON string in 'data' field if exists
      if (params.data && typeof params.data === "string") {
        try {
          params.data = JSON.parse(params.data);
        } catch (parseError) {
          Logger.log("Error parsing data field: " + parseError.toString());
        }
      }
    } else {
      // JSON data (fallback for backward compatibility)
      params = JSON.parse(e.postData.contents);
    }

    const action = params.action;

    switch (action) {
      case "updateStatus":
        return updateStatusPengajuan(params.rowIndex, params.status);
      case "updateStatusToSelesai":
        return updateStatusToSelesai(params.nim || params.rowIndex);
      case "updateRow":
        return updateFullRow(params.rowIndex, params.data);
      case "createPengajuan":
        return createPengajuan(params.data);
      case "updatePengajuan":
        return updatePengajuan(params.rowIndex, params.data);
      case "uploadFile":
        return uploadFileToDrive(
          params.fileName,
          params.fileType,
          params.fileData
        );
      default:
        return createResponse(false, "Invalid action", null);
    }
  } catch (error) {
    return createResponse(false, error.toString(), null);
  }
}
/**
 * Get all confirmation data
 */
function getAllConfirmationData() {
  try {
    const sheet =
      SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();

    if (lastRow < 2) {
      return createResponse(true, "No data found", []);
    }

    // Ambil data mulai dari row 2 (row 1 = header)
    const dataRange = sheet.getRange(2, 1, lastRow - 1, lastCol);
    const values = dataRange.getValues();

    // Mapping kolom sesuai spreadsheet aktual:
    // A=Timestamp, B=Email Address, C=NIM, D=Nama, E=Nomor WhatsApp,
    // F=Konfirmasi Revisi (Ada/Tidak Ada), G=Persetujuan Data Ijazah (checkbox text),
    // H=Detail Revisi, I=Berkas Pendukung (link), J=Catatan Admin (admin notes to mahasiswa),
    // K=(reserved), L=(reserved), M=(reserved), N=Status DAAK (latest status column - primary status display)
    const result = values
      .map((row, index) => {
        return {
          rowIndex: index + 2, // +2 karena row 1 adalah header
          timestamp: row[0] || "", // A
          emailAddress: row[1] || "", // B
          nim: row[2] || "", // C
          nama: row[3] || "", // D
          nomorWa: row[4] || "", // E
          konfirmasiRevisi: row[5] || "", // F - Konfirmasi Revisi (Ada/Tidak Ada)
          persetujuanDataIjazah: row[6] || "", // G - Persetujuan Data Ijazah (checkbox text)
          detailRevisi: row[7] || "", // H - Detail Revisi
          berkasPendukung: row[8] || "", // I - Berkas Pendukung (link)
          statusPengajuan: row[9] || "", // J - Catatan Admin (notes for mahasiswa)
          kolomK: row[10] || "", // K (reserved)
          kolomL: row[11] || "", // L (reserved)
          kolomM: row[12] || "", // M (reserved)
          statusDAAK: row[13] || "", // N - Status DAAK (latest status from column N)
        };
      })
      .filter((item) => item.nim); // Filter empty rows

    return createResponse(true, "Data retrieved successfully", result);
  } catch (error) {
    return createResponse(false, error.toString(), null);
  }
}

/**
 * Helper: Find row index by NIM
 */
function findRowByNim(nim) {
  try {
    const sheet =
      SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
    const lastRow = sheet.getLastRow();

    for (let i = 2; i <= lastRow; i++) {
      if (sheet.getRange(i, 3).getValue() === nim) {
        return i;
      }
    }

    return null;
  } catch (error) {
    Logger.log("Error finding row by NIM: " + error.toString());
    return null;
  }
}

/**
 * Get data by NIM
 */
function getDataByNim(nim) {
  try {
    const allData = getAllConfirmationData();
    const parsedData = JSON.parse(allData.getContent());

    if (!parsedData.success) {
      return allData;
    }

    const filtered = parsedData.data.filter((item) => item.nim === nim);

    if (filtered.length === 0) {
      return createResponse(
        false,
        "Data tidak ditemukan untuk NIM: " + nim,
        null
      );
    }

    return createResponse(true, "Data found", filtered);
  } catch (error) {
    return createResponse(false, error.toString(), null);
  }
}

/**
 * Update Catatan Admin (Kolom J) and set status to 'Ada catatan' (Kolom N) by NIM
 */
function updateStatusPengajuan(rowIndexOrNim, newStatus) {
  try {
    const sheet =
      SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);

    // Determine if input is rowIndex or NIM
    let rowIndex = rowIndexOrNim;
    if (typeof rowIndexOrNim === "string") {
      // Input is NIM
      rowIndex = findRowByNim(rowIndexOrNim);
      if (!rowIndex) {
        return createResponse(false, "Data dengan NIM " + rowIndexOrNim + " tidak ditemukan", null);
      }
    }

    // Validasi rowIndex
    if (rowIndex <= 1) {
      return createResponse(false, "Cannot update header row", null);
    }

    // Get existing row to check current status
    const existingRow = sheet.getRange(rowIndex, 1, 1, 14).getValues()[0];
    const currentStatus = existingRow[13]; // Kolom N

    // Jika sudah 'Selesai', jangan ubah
    if (currentStatus === "Selesai") {
      return createResponse(false, "Data sudah selesai dan tidak bisa diubah", null);
    }

    // Kolom J (Catatan Admin) = kolom ke-10
    const catatanCell = sheet.getRange(rowIndex, 10);
    catatanCell.setValue(newStatus);

    // Kolom N (Status) = kolom ke-14
    const statusCell = sheet.getRange(rowIndex, 14);
    statusCell.setValue("Ada catatan");

    return createResponse(true, "Catatan admin updated successfully", {
      rowIndex: parseInt(rowIndex),
      catatanAdmin: newStatus,
      statusDAAK: "Ada catatan",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return createResponse(false, error.toString(), null);
  }
}

/**
 * Update full row data by NIM (jika perlu update kolom lain juga)
 */
function updateFullRow(nimOrRowIndex, data) {
  try {
    const sheet =
      SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);

    // Determine if input is rowIndex or NIM
    let rowIndex = nimOrRowIndex;
    if (typeof nimOrRowIndex === "string") {
      // Input is NIM
      rowIndex = findRowByNim(nimOrRowIndex);
      if (!rowIndex) {
        return createResponse(false, "Data dengan NIM " + nimOrRowIndex + " tidak ditemukan", null);
      }
    }

    // Validasi rowIndex
    if (rowIndex <= 1) {
      return createResponse(false, "Cannot update header row", null);
    }

    // Build row array (14 kolom A-N)
    const updatedRow = [
      data.timestamp || new Date().toLocaleString("id-ID"), // A
      data.emailAddress || "", // B
      data.nim || "", // C
      data.nama || "", // D
      data.nomorWa || "", // E
      data.konfirmasiRevisi || "", // F - Konfirmasi Revisi
      data.persetujuanDataIjazah || "", // G - Persetujuan Data Ijazah
      data.detailRevisi || "", // H
      data.berkasPendukung || "", // I
      data.statusPengajuan || "", // J
    ];

    // Update the row
    sheet.getRange(rowIndex, 1, 1, updatedRow.length).setValues([updatedRow]);

    return createResponse(true, "Row updated successfully", {
      rowIndex: parseInt(rowIndex),
      data: data,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return createResponse(false, error.toString(), null);
  }
}

/**
 * Create new pengajuan (append new row)
 * For mahasiswa to submit revision requests
 */
function createPengajuan(data) {
  try {
    const sheet =
      SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);

    // Validasi data wajib
    if (!data.nim || !data.nama || !data.detailRevisi) {
      return createResponse(
        false,
        "NIM, Nama, dan Detail Revisi harus diisi",
        null
      );
    }

    // Build new row dengan timestamp (14 kolom A-N)
    const newRow = [
      new Date().toLocaleString("id-ID"), // A: Timestamp
      data.email || "", // B: Email Address
      data.nim || "", // C: NIM
      data.nama || "", // D: Nama
      data.nomorWa || "", // E: Nomor WA
      data.konfirmasiRevisi || "Tidak Ada Revisi", // F: Konfirmasi Revisi
      data.persetujuanDataIjazah || "", // G: Persetujuan Data Ijazah (checkbox text)
      data.detailRevisi || "", // H: Detail Revisi
      data.berkasPendukung || "", // I: Berkas Pendukung (link)
      "", // J: Catatan Admin (will be filled by admin)
      "", // K: (reserved)
      "", // L: (reserved)
      "", // M: (reserved)
      "Sedang diproses", // N: Status DAAK (initial status)
    ];

    // Append row
    sheet.appendRow(newRow);

    const lastRow = sheet.getLastRow();

    return createResponse(true, "Pengajuan berhasil dibuat", {
      rowIndex: lastRow,
      nim: data.nim,
      nama: data.nama,
      statusPengajuan: "Menunggu Review",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return createResponse(false, error.toString(), null);
  }
}

/**
 * Update pengajuan by NIM (for mahasiswa to edit their own submission)
 * Similar to updateFullRow but preserves some admin-only fields
 */
function updatePengajuan(nimOrRowIndex, data) {
  try {
    const sheet =
      SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);

    // Determine if input is rowIndex or NIM
    let rowIndex = nimOrRowIndex;
    if (typeof nimOrRowIndex === "string") {
      // Input is NIM
      rowIndex = findRowByNim(nimOrRowIndex);
      if (!rowIndex) {
        return createResponse(false, "Data dengan NIM " + nimOrRowIndex + " tidak ditemukan", null);
      }
    }

    // Validasi rowIndex
    if (rowIndex <= 1) {
      return createResponse(false, "Cannot update header row", null);
    }

    // Get existing data to preserve admin fields
    const existingRow = sheet.getRange(rowIndex, 1, 1, 14).getValues()[0];

    // Hanya ubah ke 'Sedang diproses' jika sebelumnya bukan 'Selesai'
    const newStatus = existingRow[13] === "Selesai" ? "Selesai" : "Sedang diproses";

    // Update only mahasiswa-editable fields
    const updatedRow = [
      existingRow[0], // A: Timestamp (preserve original)
      existingRow[1], // B: Email Address (preserve)
      data.nim || existingRow[2], // C: NIM
      data.nama || existingRow[3], // D: Nama
      data.nomorWa || existingRow[4], // E: Nomor WA
      data.konfirmasiRevisi || existingRow[5], // F: Konfirmasi Revisi
      data.persetujuanDataIjazah || existingRow[6], // G: Persetujuan Data Ijazah
      data.detailRevisi || existingRow[7], // H: Detail Revisi
      data.berkasPendukung || existingRow[8], // I: Berkas Pendukung
      existingRow[9], // J: Catatan Admin (preserve - admin only)
      existingRow[10], // K: (preserve)
      existingRow[11], // L: (preserve)
      existingRow[12], // M: (preserve)
      newStatus, // N: Status DAAK - set to 'Sedang diproses' unless already 'Selesai'
    ];

    // Update the row
    sheet.getRange(rowIndex, 1, 1, updatedRow.length).setValues([updatedRow]);

    return createResponse(true, "Pengajuan updated successfully", {
      rowIndex: parseInt(rowIndex),
      data: data,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return createResponse(false, error.toString(), null);
  }
}

/**
 * Update Status DAAK to 'Selesai' by NIM - Mark as completed by admin
 */
function updateStatusToSelesai(rowIndexOrNim) {
  try {
    const sheet =
      SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);

    // Determine if input is rowIndex or NIM
    let rowIndex = rowIndexOrNim;
    if (typeof rowIndexOrNim === "string") {
      // Input is NIM
      rowIndex = findRowByNim(rowIndexOrNim);
      if (!rowIndex) {
        return createResponse(false, "Data dengan NIM " + rowIndexOrNim + " tidak ditemukan", null);
      }
    }

    // Validasi rowIndex
    if (rowIndex <= 1) {
      return createResponse(false, "Cannot update header row", null);
    }

    // Kolom N (Status) = kolom ke-14
    const statusCell = sheet.getRange(rowIndex, 14);
    statusCell.setValue("Selesai");

    return createResponse(true, "Status updated to Selesai successfully", {
      rowIndex: parseInt(rowIndex),
      statusDAAK: "Selesai",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return createResponse(false, error.toString(), null);
  }
}

/**
 * Upload file to Google Drive
 * Accepts base64 encoded file data
 */
function uploadFileToDrive(fileName, fileType, base64Data) {
  try {
    // Validate folder ID
    if (!DRIVE_FOLDER_ID || DRIVE_FOLDER_ID === "YOUR_DRIVE_FOLDER_ID") {
      return createResponse(
        false,
        "DRIVE_FOLDER_ID belum dikonfigurasi di script",
        null
      );
    }

    // Decode base64 data
    const blob = Utilities.newBlob(
      Utilities.base64Decode(base64Data),
      fileType,
      fileName
    );

    // Get folder
    const folder = DriveApp.getFolderById(DRIVE_FOLDER_ID);

    // Create file in folder
    const file = folder.createFile(blob);

    // Set file sharing (Anyone with link can view)
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    // Get file URL
    const fileId = file.getId();
    const fileUrl = `https://drive.google.com/file/d/${fileId}/view`;

    return createResponse(true, "File berhasil diupload", {
      fileId: fileId,
      fileName: fileName,
      fileUrl: fileUrl,
      fileSize: blob.getBytes().length,
      uploadedAt: new Date().toISOString(),
    });
  } catch (error) {
    Logger.log("Error uploading file: " + error.toString());
    return createResponse(
      false,
      "Gagal upload file: " + error.toString(),
      null
    );
  }
}

/**
 * Helper: Create JSON response
 * CORS automatically handled by Apps Script when deployed as "Anyone" can access
 */
function createResponse(success, message, data) {
  const response = {
    success: success,
    message: message,
    data: data,
    timestamp: new Date().toISOString(),
  };

  return ContentService.createTextOutput(JSON.stringify(response)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * Test function - Get all data
 */
function testGetAll() {
  const result = getAllConfirmationData();
  Logger.log(result.getContent());
}

/**
 * Test function - Update status
 */
function testUpdateStatus() {
  const result = updateStatusPengajuan(2, "Disetujui");
  Logger.log(result.getContent());
}

/**
 * Test function - Upload sample file
 */
function testUploadFile() {
  // Create sample text file
  const sampleText = "Test file content - " + new Date().toISOString();
  const base64Data = Utilities.base64Encode(sampleText);

  const result = uploadFileToDrive("test.txt", "text/plain", base64Data);
  Logger.log(result.getContent());
}

/**
 * Test function - Create pengajuan with file
 */
function testCreateWithFile() {
  const testData = {
    nim: "21.91.0001",
    nama: "Test User",
    email: "test@example.com",
    nomorWa: "081234567890",
    persetujuanDataIjazah: "Ada Revisi",
    detailRevisi: "Test revisi dengan file",
    berkasPendukung: "https://drive.google.com/file/d/xxxxx/view",
  };

  const result = createPengajuan(testData);
  Logger.log(result.getContent());
}

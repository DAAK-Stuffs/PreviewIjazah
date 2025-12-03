# Google Apps Script Backend Deployment Guide

## Langkah-langkah Deploy Backend

### 1. Persiapan

1. Buka Google Sheets yang berisi data mahasiswa Anda
2. Pastikan sheet yang aktif bernama "November2025" atau sesuaikan dengan nama sheet Anda

### 2. Membuat Apps Script

1. Di Google Sheets, klik menu **Extensions** > **Apps Script**
2. Hapus kode default yang ada (`function myFunction() {}`)
3. Copy seluruh kode dari file `AppsScript.gs`
4. Paste ke Apps Script editor
5. Sesuaikan konstanta `SHEET_NAME` dengan nama sheet Anda (baris 16)

### 3. Testing (Opsional)

Sebelum deploy, Anda bisa test fungsi-fungsi:

1. Klik dropdown function selector
2. Pilih `testGetAllData`
3. Klik tombol Run (▶️)
4. Cek output di Execution log (bawah)

### 4. Deploy sebagai Web App

1. Klik tombol **Deploy** > **New deployment**
2. Klik ikon gear ⚙️ di sebelah "Select type"
3. Pilih **Web app**
4. Isi konfigurasi:
   - **Description**: Preview Ijazah API v1
   - **Execute as**: Me (your email)
   - **Who has access**: Anyone
5. Klik **Deploy**
6. Review permissions yang diminta
7. Klik **Authorize access**
8. Pilih akun Google Anda
9. Klik **Advanced** > **Go to [Project name] (unsafe)**
10. Klik **Allow**

### 5. Copy URL

Setelah deploy berhasil:

1. Copy **Web app URL** yang diberikan
   Format: `https://script.google.com/macros/s/AKfycbz.../exec`
2. Simpan URL ini

### 6. Update Frontend

1. Buka file `src/services/api.js`
2. Ganti nilai `API_URL` dengan URL yang Anda copy:
   ```javascript
   const API_URL = "https://script.google.com/macros/s/AKfycbz.../exec";
   ```
3. Comment atau hapus kode dummy data

### 7. Testing API

Test API dengan browser:

```
https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
```

Atau test dengan NIM spesifik:

```
https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec?nim=21.92.0347
```

## Struktur Data yang Diharapkan

Backend akan mengembalikan data dalam format:

```json
[
  {
    "no": "1",
    "nim": "21.92.0347",
    "nama": "AHMAD MARZUKI",
    "email": "marzukiahmad@students.amikom.ac.id",
    "ponsel": "081334404802",
    "idIjazah": "1GmaQ5sy3Ps7E",
    "linkIjazah": "https://drive.google.com/file/d/1GmaQ5sy3Ps7E",
    "linkSkpi": "1l_k6UIrnqRFUN",
    "idTn": "",
    "linkTn": "https://drive.google.com/"
  }
]
```

## Fitur Backend

### Endpoints

- **GET**: Ambil semua data mahasiswa
- **GET + ?nim=XXX**: Ambil data mahasiswa berdasarkan NIM

### Caching

- Data di-cache selama 5 menit untuk performa lebih baik
- Untuk clear cache manual, jalankan function `clearCache()` di Apps Script

### Error Handling

API akan mengembalikan error dalam format:

```json
{
  "error": true,
  "message": "Error description"
}
```

## Update/Redeploy

Jika Anda mengubah kode:

1. Simpan perubahan di Apps Script
2. Klik **Deploy** > **Manage deployments**
3. Klik ⚙️ pada deployment yang aktif
4. Klik **Version** > **New version**
5. Klik **Deploy**

URL deployment akan tetap sama.

## Troubleshooting

### Error: Sheet tidak ditemukan

- Periksa nama sheet di konstanta `SHEET_NAME`
- Pastikan nama sheet sesuai persis (case-sensitive)

### Error: Permission denied

- Pastikan Anda sudah authorize dengan benar
- Coba deploy ulang dan authorize lagi

### Data tidak muncul/kosong

- Periksa struktur spreadsheet (harus ada header di baris 1)
- Test dengan function `testGetAllData()` di Apps Script
- Cek Execution log untuk error

### CORS Error di frontend

- Apps Script otomatis handle CORS
- Pastikan URL yang digunakan adalah URL web app (bukan script editor URL)

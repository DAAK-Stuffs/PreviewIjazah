# 🔧 TROUBLESHOOTING GUIDE

## Masalah 1: Data Hanya Muncul 2 Mahasiswa

**Penyebab:** Aplikasi masih menggunakan dummy data, belum terhubung ke Google Sheets.

**Solusi:**

### Langkah 1: Deploy Google Apps Script

1. **Buka Google Sheets** Anda (yang ada di gambar kedua)
2. Klik **Extensions** → **Apps Script**
3. Hapus semua kode default
4. **Copy & Paste** kode dari file `backend/AppsScript.gs`
5. Pastikan nama sheet di baris 18 benar:
   ```javascript
   const SHEET_NAME = "November2025"; // Sesuaikan dengan tab sheet Anda
   ```

### Langkah 2: Test Script (Opsional tapi Disarankan)

1. Di Apps Script editor, pilih function `testGetAllData` dari dropdown
2. Klik tombol **Run** (▶️)
3. Authorize akses jika diminta
4. Cek **Execution log** di bawah - harus muncul jumlah data
5. Jika error, cek nama sheet sudah benar

### Langkah 3: Deploy Web App

1. Klik **Deploy** → **New deployment**
2. Klik ikon ⚙️ (gear) → Pilih **Web app**
3. Isi form:
   - **Description**: Preview Ijazah API v1
   - **Execute as**: Me
   - **Who has access**: **Anyone** (PENTING!)
4. Klik **Deploy**
5. **Copy URL** yang diberikan (format: `https://script.google.com/macros/s/AKfycby.../exec`)

### Langkah 4: Update Frontend

1. Buka file `src/services/api.js`
2. Ganti baris 5:
   ```javascript
   const API_URL = "PASTE_URL_DARI_APPS_SCRIPT_DI_SINI";
   ```
3. **Comment atau hapus** kode dummy data (baris 13-45):
   ```javascript
   export const fetchMahasiswaData = async () => {
     try {
       // Gunakan API real
       const response = await axios.get(API_URL);
       return response.data;

       // HAPUS atau COMMENT bagian dummy data di bawah ini
       // return new Promise((resolve) => { ... })
     } catch (error) {
       console.error("Error fetching data:", error);
       throw new Error(
         "Gagal mengambil data dari server. Pastikan Apps Script sudah di-deploy."
       );
     }
   };
   ```

### Langkah 5: Restart Aplikasi

```bash
# Stop aplikasi (Ctrl+C di terminal)
# Jalankan lagi
npm run dev
```

---

## Masalah 2: Preview Dokumen Error "File Does Not Exist"

**Penyebab:** Link Google Drive di spreadsheet terpotong atau file tidak public.

### Solusi A: Perbaiki Link di Spreadsheet

Dari gambar spreadsheet Anda, kolom `LINK_IJAZAH` dan `LINK_TN` terpotong menjadi `https://drive.goo`.

**Cara memperbaiki:**

1. Di Google Sheets, **perlebar kolom** LINK_IJAZAH dan LINK_TN
2. Pastikan link lengkap, contoh:
   ```
   https://drive.google.com/file/d/1dibxQ59y3Ps7E/view
   ```
3. Jika link memang terpotong, Anda perlu paste ulang link yang benar

### Solusi B: Gunakan Kolom ID (SUDAH DIPERBAIKI DI KODE)

Saya sudah update kode untuk **prioritaskan ID** dari kolom `ID_IJAZAH` dan `ID_TN`:

- Kolom `ID_IJAZAH`: `1dibxQ59y3Ps7E` ← Ini yang digunakan
- Kolom `LINK_IJAZAH`: Tidak masalah jika terpotong

**Kode baru akan:**

1. Ambil ID dari kolom `ID_IJAZAH` (lebih reliable)
2. Konstruksi URL preview: `https://drive.google.com/file/d/${ID}/preview`

### Solusi C: Setting Permissions File Google Drive

**File harus PUBLIC atau Anyone with link:**

1. Buka file di Google Drive
2. Klik **Share** / **Bagikan**
3. Di bagian "General access":
   - Pilih **Anyone with the link**
   - Role: **Viewer**
4. Klik **Done**
5. Ulangi untuk semua file ijazah dan transkrip

**Cara cepat untuk banyak file:**

1. Pilih semua file ijazah di Google Drive
2. Klik kanan → **Share**
3. Change access → **Anyone with the link**

---

## Masalah 3: CORS Error

**Gejala:** Error di console browser: "Access to fetch blocked by CORS policy"

**Solusi:**

- Pastikan Apps Script di-deploy sebagai **Web app**
- Setting "Who has access" = **Anyone**
- Gunakan URL `/exec` (bukan `/dev`)

---

## Masalah 4: Loading Terus / Data Tidak Muncul

**Debug Steps:**

1. **Buka Developer Console** (F12 di browser)
2. Ke tab **Console**
3. Lihat error yang muncul
4. Ke tab **Network**
5. Refresh halaman
6. Cari request ke Apps Script URL
7. Klik request tersebut → Lihat Response

**Kemungkinan Error:**

### Error: "Sheet not found"

- Cek nama sheet di `AppsScript.gs` baris 18
- Nama harus exact match (case sensitive)

### Error: "Authorization required"

- Re-deploy Apps Script
- Pastikan "Execute as: Me"
- Authorize ulang

### Error: "Unexpected token"

- Apps Script return HTML bukan JSON
- Pastikan URL yang digunakan adalah deployment URL (dengan `/exec`)

---

## Testing Checklist

✅ **Backend Test:**

```
1. Buka: https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
2. Harus muncul JSON data mahasiswa
3. Test dengan NIM: https://script.google.com/.../exec?nim=21.92.0347
```

✅ **Frontend Test:**

```
1. npm run dev
2. Buka http://localhost:3000
3. Harus muncul semua data mahasiswa dari spreadsheet
4. Klik Preview → Modal muncul
5. Klik tab Ijazah → PDF muncul di iframe
```

✅ **Google Drive Test:**

```
1. Buka link file langsung di browser
2. Harus bisa lihat file (tidak ada "Need permission")
3. Jika ada permission error → Share file jadi Anyone with link
```

---

## Quick Fix Commands

```bash
# Restart development server
npm run dev

# Clear npm cache jika ada masalah
npm cache clean --force
rm -rf node_modules
npm install

# Build production
npm run build

# Test production build
npm run preview
```

---

## Kontak Support

Jika masih error, berikan info berikut:

1. Screenshot error di browser console (F12)
2. Screenshot response dari Apps Script URL
3. Screenshot permissions file di Google Drive
4. Baris code yang error (dari stack trace)

---

**Update Terakhir:** Kode sudah diperbaiki untuk prioritaskan ID dari kolom `ID_IJAZAH` dan `ID_TN` sehingga tidak bergantung pada link yang mungkin terpotong.

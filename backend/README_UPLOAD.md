# Backend Apps Script - Upload File Sudah Digabung! ✅

## 📁 File yang Digunakan

**`AppsScriptKonfirmasi.gs`** - File utama yang sudah include:

- ✅ Fetch data konfirmasi
- ✅ Create pengajuan
- ✅ Update pengajuan
- ✅ Update status (admin)
- ✅ **Upload file ke Google Drive** ⬅️ BARU!

## ⚠️ File yang TIDAK Perlu Digunakan

~~`AppsScriptKonfirmasiWithUpload.gs`~~ - **SUDAH DIHAPUS**  
Fungsi upload sudah digabung ke `AppsScriptKonfirmasi.gs`

## 🔧 Setup Singkat

1. **Buat folder di Google Drive**

   - Nama: "Berkas Pendukung Revisi Ijazah"
   - Copy Folder ID dari URL

2. **Edit Apps Script**

   - Buka project Apps Script konfirmasi
   - Update `AppsScriptKonfirmasi.gs`
   - Set `DRIVE_FOLDER_ID` dengan Folder ID tadi

3. **Deploy**

   - Jika sudah ada deployment: Update ke **New version**
   - Jika belum: Deploy as Web App

4. **Test**
   ```javascript
   testUploadFile(); // Test upload
   testCreateWithFile(); // Test create dengan file
   ```

## 📋 Endpoints Baru

### Upload File

```json
POST {API_KONFIRMASI_URL}
{
  "action": "uploadFile",
  "fileName": "bukti.jpg",
  "fileType": "image/jpeg",
  "fileData": "base64_string"
}

Response:
{
  "success": true,
  "data": {
    "fileId": "xxx",
    "fileName": "bukti.jpg",
    "fileUrl": "https://drive.google.com/file/d/xxx/view",
    "fileSize": 12345
  }
}
```

## ✅ Keuntungan Merge

1. ✅ **Satu deployment URL** untuk semua endpoint
2. ✅ **Lebih mudah maintenance** - satu file saja
3. ✅ **Tidak perlu CORS** antar deployment berbeda
4. ✅ **Konsisten** - semua action di satu tempat

## 📖 Dokumentasi Lengkap

Lihat: `SETUP_UPLOAD_FILE.md`

# 🔐 Google OAuth Setup Guide

## Langkah-langkah Setup Google OAuth SSO

### 1. Buat Google Cloud Project

1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. Klik **Select a project** → **New Project**
3. Nama project: `Preview Ijazah` (atau nama lain)
4. Klik **Create**

### 2. Enable Google+ API

1. Di sidebar, pilih **APIs & Services** → **Library**
2. Cari "Google+ API"
3. Klik **Google+ API**
4. Klik **Enable**

### 3. Configure OAuth Consent Screen

1. Di sidebar, pilih **APIs & Services** → **OAuth consent screen**
2. Pilih **User Type**:
   - **Internal** (jika hanya untuk org domain Anda)
   - **External** (jika untuk public)
3. Klik **Create**

#### Fill the form:

**App information:**

- App name: `Preview Ijazah Mahasiswa`
- User support email: `your-email@amikom.ac.id`
- App logo: (optional)

**App domain:**

- Application home page: `http://localhost:3000` (untuk dev)
- Privacy policy: (optional untuk dev)
- Terms of service: (optional untuk dev)

**Developer contact:**

- Email: `your-email@amikom.ac.id`

4. Klik **Save and Continue**
5. **Scopes**: Klik **Add or Remove Scopes**
   - Select: `email`, `profile`, `openid`
6. Klik **Save and Continue**
7. **Test users** (jika External + Testing):
   - Add test users: email yang akan test aplikasi
8. Klik **Save and Continue**

### 4. Create OAuth 2.0 Client ID

1. Di sidebar, pilih **APIs & Services** → **Credentials**
2. Klik **+ CREATE CREDENTIALS** → **OAuth client ID**
3. Application type: **Web application**
4. Name: `Preview Ijazah Web Client`

**Authorized JavaScript origins:**

```
http://localhost:3000
http://localhost:5173
https://yourdomain.com (untuk production)
```

**Authorized redirect URIs:**

```
http://localhost:3000
http://localhost:5173
https://yourdomain.com (untuk production)
```

5. Klik **Create**
6. **Copy Client ID** yang muncul (format: `xxxxx.apps.googleusercontent.com`)

### 5. Configure Application

#### Option 1: Menggunakan Environment Variable (RECOMMENDED)

1. Buat file `.env` di root project:

```bash
cp .env.example .env
```

2. Edit `.env`:

```env
VITE_GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
```

3. Update `src/main.jsx`:

```javascript
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
```

#### Option 2: Hardcode di main.jsx

Edit `src/main.jsx`:

```javascript
const GOOGLE_CLIENT_ID = "your-client-id-here.apps.googleusercontent.com";
```

### 6. Install Dependencies

```bash
npm install
```

Dependencies yang dibutuhkan:

- `@react-oauth/google` - Google OAuth library
- `jwt-decode` - Decode JWT token dari Google

### 7. Test Login

```bash
npm run dev
```

1. Buka `http://localhost:3000`
2. Klik tombol "Sign in with Google"
3. Pilih akun Google
4. Authorize aplikasi
5. Anda akan login dan redirect ke dashboard

---

## Role Configuration

### Tentukan Role Otomatis

Edit `src/contexts/AuthContext.jsx`, function `determineRole()`:

```javascript
const determineRole = (email) => {
  // Admin emails
  const adminEmails = [
    "admin@amikom.ac.id",
    "dosen@amikom.ac.id",
    "your-admin-email@amikom.ac.id", // Tambahkan email admin Anda
  ];

  // Admin domains
  const adminDomains = ["admin.amikom.ac.id"];

  // Cek admin
  if (adminEmails.includes(email)) {
    return "admin";
  }

  const emailDomain = email.split("@")[1];
  if (adminDomains.includes(emailDomain)) {
    return "admin";
  }

  // Mahasiswa
  if (email.endsWith("@students.amikom.ac.id")) {
    return "mahasiswa";
  }

  // Default
  return "mahasiswa";
};
```

### Role-Based Access

**Admin:**

- Melihat SEMUA data mahasiswa
- Access ke semua fitur

**Mahasiswa:**

- Hanya melihat data DIRINYA SENDIRI
- Filtered by email

---

## Security Best Practices

### 1. Protect Client ID

❌ **JANGAN** commit `.env` file ke Git!

Update `.gitignore`:

```
.env
.env.local
```

### 2. Validate Emails di Backend

Di `backend/AppsScript.gs`, tambahkan validasi:

```javascript
function doGet(e) {
  // Get user email from request header (jika pakai token)
  const userEmail = getUserEmailFromToken(e);

  // Filter data based on role
  const allData = getAllMahasiswaData();

  if (isAdmin(userEmail)) {
    return createJsonResponse(allData);
  } else {
    // Mahasiswa hanya bisa lihat data sendiri
    const filtered = allData.filter((m) => m.email === userEmail);
    return createJsonResponse(filtered);
  }
}
```

### 3. Use HTTPS in Production

Untuk production, pastikan:

- Domain menggunakan HTTPS
- Update Authorized origins di Google Console
- Update Client ID di production environment

---

## Troubleshooting

### Error: "Invalid Client ID"

- Pastikan Client ID sudah benar
- Cek format: `xxxxx.apps.googleusercontent.com`
- Pastikan API sudah enabled

### Error: "Redirect URI Mismatch"

- Tambahkan URL aplikasi di Authorized redirect URIs
- Format harus exact match (termasuk port)

### Login Berhasil tapi User Info Kosong

- Cek Scopes di OAuth consent screen
- Pastikan `email`, `profile`, `openid` sudah selected

### Role Tidak Sesuai

- Cek logic di `determineRole()` function
- Console.log email yang login
- Verify email domain/address

### "Access Blocked: This app's request is invalid"

- Tambahkan test users di OAuth consent screen
- Atau publish app (untuk production)

---

## Testing

### Test sebagai Admin:

1. Login dengan email admin (contoh: `admin@amikom.ac.id`)
2. Harus melihat SEMUA data mahasiswa
3. Cek user info di header: "👨‍💼 Admin"

### Test sebagai Mahasiswa:

1. Login dengan email mahasiswa (contoh: `xxx@students.amikom.ac.id`)
2. Hanya melihat data SENDIRI
3. Cek user info di header: "👤 Mahasiswa"

### Test Logout:

1. Klik tombol Logout
2. Kembali ke halaman login
3. Session cleared dari localStorage

---

## Production Deployment

### 1. Update Google OAuth

- Add production domain ke Authorized origins
- Update redirect URIs

### 2. Environment Variables

Untuk Vercel/Netlify:

```
VITE_GOOGLE_CLIENT_ID=your-production-client-id
```

### 3. Security Headers

Tambahkan CSP headers untuk Google OAuth:

```
script-src 'self' accounts.google.com;
frame-src accounts.google.com;
connect-src accounts.google.com;
```

---

## Features Overview

✅ **Login dengan Google OAuth**
✅ **Role-based Access (Admin & Mahasiswa)**
✅ **Auto-determine role from email**
✅ **Persistent login (localStorage)**
✅ **Secure logout**
✅ **Data filtering by role**
✅ **Responsive UI**
✅ **User info display**

---

Need help? Check Google OAuth documentation:

- [Google Identity](https://developers.google.com/identity)
- [@react-oauth/google](https://www.npmjs.com/package/@react-oauth/google)

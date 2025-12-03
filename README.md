# Preview Ijazah - Aplikasi Preview Dokumen Akademik

Aplikasi web modern untuk menampilkan dan mengelola dokumen akademik mahasiswa seperti Ijazah dan Transkrip Nilai dari Google Drive dengan sistem pengajuan revisi terintegrasi.

![React](https://img.shields.io/badge/React-18.2.0-blue)
![Material-UI](https://img.shields.io/badge/Material--UI-7.3.5-blue)
![Vite](https://img.shields.io/badge/Vite-5.0.8-purple)

## ✨ Fitur Utama

### 🔐 Authentication & Authorization
- Google OAuth SSO Authentication
- Role-based access control (Admin & Mahasiswa)
- Secure token-based session management

### 👥 Untuk Mahasiswa
- 📄 Preview dokumen Ijazah dan Transkrip Nilai pribadi
- ➕ Ajukan revisi dokumen akademik
- ✏️ Edit dan update pengajuan revisi
- 📊 Track status pengajuan secara real-time
- 🔒 Private view - hanya melihat data pribadi

### 👨‍💼 Untuk Admin
- 📋 Kelola semua pengajuan revisi mahasiswa
- 👁️ Preview semua dokumen mahasiswa
- ✏️ Update status pengajuan
- 🔍 Search & filter pengajuan
- 📊 Dashboard statistik pengajuan

### 🎨 UI/UX
- Material-UI (MUI) design system
- Responsive design untuk desktop & mobile
- Dark/Light theme support
- Fast loading dengan caching
- Smooth animations & transitions

## 🏗️ Tech Stack

- **Frontend**: React 18, Material-UI, Emotion
- **Build Tool**: Vite
- **HTTP Client**: Axios
- **Authentication**: Google OAuth 2.0
- **Backend**: Google Apps Script
- **Database**: Google Sheets
- **Storage**: Google Drive

## 📋 Prerequisites

- Node.js v16 atau lebih baru
- npm atau yarn
- Google Account dengan akses ke:
  - Google Sheets (untuk database)
  - Google Drive (untuk storage dokumen)
  - Google Cloud Console (untuk OAuth setup)

## 🚀 Quick Start

### 1. Clone Repository

```bash
git clone <repository-url>
cd PrevIjazah
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

Buat file `.env` di root project:

```env
# Google OAuth Client ID
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here

# Apps Script API URLs
VITE_API_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
VITE_API_KONFIRMASI_URL=https://script.google.com/macros/s/YOUR_KONFIRMASI_ID/exec

# Admin Configuration
VITE_ADMIN_EMAILS=admin1@example.com,admin2@example.com
VITE_ADMIN_DOMAINS=yourdomain.com
VITE_STUDENT_DOMAIN=students.example.ac.id
```

### 4. Setup Backend (Google Apps Script)

#### A. Setup Spreadsheet Utama (Data Mahasiswa)

1. Buka Google Sheets dengan data mahasiswa
2. Pergi ke **Extensions > Apps Script**
3. Copy kode dari `backend/AppsScript.gs`
4. Deploy sebagai **Web App**:
   - Execute as: Me
   - Who has access: Anyone
5. Copy deployment URL ke `.env` sebagai `VITE_API_URL`

#### B. Setup Spreadsheet Konfirmasi (Pengajuan Revisi)

1. Buat Google Sheets baru untuk pengajuan
2. Pergi ke **Extensions > Apps Script**
3. Copy kode dari `backend/AppsScriptKonfirmasi.gs`
4. Deploy sebagai **Web App**
5. Copy deployment URL ke `.env` sebagai `VITE_API_KONFIRMASI_URL`

> 📖 **Detail lengkap**: Lihat `backend/DEPLOYMENT_GUIDE.md`

### 5. Setup Google OAuth

1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. Buat project baru atau pilih existing
3. Enable Google+ API
4. Buat OAuth 2.0 Client ID (Web application)
5. Tambahkan authorized JavaScript origins:
   - `http://localhost:3000` (development)
   - `https://yourdomain.com` (production)
6. Copy Client ID ke `.env` sebagai `VITE_GOOGLE_CLIENT_ID`

> 📖 **Detail lengkap**: Lihat `OAUTH_SETUP.md`

### 6. Run Development Server

```bash
npm run dev
```

Aplikasi akan berjalan di `http://localhost:3000`

### 7. Build for Production

```bash
npm run build
```

File production akan tersimpan di folder `dist/`

## 📁 Project Structure

```
PrevIjazah/
├── backend/
│   ├── AppsScript.gs              # Backend untuk data mahasiswa
│   ├── AppsScriptKonfirmasi.gs    # Backend untuk pengajuan revisi
│   └── DEPLOYMENT_GUIDE.md        # Panduan deploy backend
├── docs/                          # Dokumentasi tambahan
├── src/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── KonfirmasiDashboard.jsx
│   │   ├── LoadingSpinner.jsx
│   │   ├── LoginPage.jsx
│   │   ├── MahasiswaList.jsx
│   │   ├── PengajuanForm.jsx
│   │   ├── PreviewModal.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── SearchBar.jsx
│   ├── config/
│   │   └── config.js              # Konfigurasi aplikasi
│   ├── contexts/
│   │   └── AuthContext.jsx        # Authentication context
│   ├── services/
│   │   └── api.js                 # API service layer
│   ├── styles/
│   │   └── global.css             # Global styles
│   ├── theme/
│   │   ├── ThemeProvider.jsx      # MUI theme configuration
│   │   ├── palette.js
│   │   ├── typography.js
│   │   └── overrides.js
│   ├── App.jsx                    # Main component
│   └── main.jsx                   # Entry point
├── .env.example                   # Environment variables template
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 🔧 Configuration

### Admin Configuration

Edit `src/config/config.js` atau set di `.env`:

```javascript
// Admin emails (comma-separated in .env)
VITE_ADMIN_EMAILS=admin@example.com,admin2@example.com

// Admin domains (auto-grant admin for whole domain)
VITE_ADMIN_DOMAINS=amikom.ac.id

// Student domain
VITE_STUDENT_DOMAIN=students.amikom.ac.id
```

### Spreadsheet Structure

#### Sheet 1: Data Mahasiswa
| NO | NIM | NAMA | EMAIL | Ponsel | ID_IJAZAH | LINK_IJAZAH | LINK_SKPI | ID_TN | LINK_TN |

#### Sheet 2: Konfirmasi (Pengajuan Revisi)
| Timestamp | NIM | Nama | Email | No WA | Detail Revisi | Berkas Pendukung | Link Ijazah | Link Transkrip | Status | Catatan Admin |

## 🔐 Security

- OAuth 2.0 untuk authentication
- JWT token untuk session management
- Role-based access control
- Apps Script berjalan dengan permissions user yang deploy
- Environment variables untuk sensitive data
- CORS handled otomatis oleh Apps Script

## 🐛 Troubleshooting

### Data tidak muncul
1. Cek console browser (F12) untuk error
2. Pastikan API URLs di `.env` sudah benar
3. Test API URL langsung di browser
4. Cek Apps Script execution logs

### OAuth error
1. Pastikan Client ID sudah benar di `.env`
2. Cek authorized JavaScript origins di Google Cloud Console
3. Clear browser cache dan cookies

### Preview dokumen tidak muncul
1. Pastikan file di Google Drive bisa diakses
2. Cek format URL Google Drive
3. Coba "Buka di Google Drive" jika preview gagal

> 📖 **Detail lengkap**: Lihat `TROUBLESHOOTING.md`

## 📱 Browser Support

- Chrome / Edge (recommended)
- Firefox
- Safari
- Mobile browsers (iOS Safari, Chrome Android)

## 📝 Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Material-UI for the beautiful component library
- Vite for the blazing fast build tool
- Google Apps Script for the serverless backend

---

**Dibuat dengan ❤️ menggunakan React & Material-UI**

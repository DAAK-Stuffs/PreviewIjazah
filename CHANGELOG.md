# Changelog

All notable changes to this project will be documented in this file.

## [1.1.0] - 2024-12-04

### 3-Status Submission Workflow

#### Features Added

- ✅ New 3-status lifecycle for submissions: "Sedang diproses" → "Ada catatan" → "Selesai"
- ✅ Automatic status management based on actions:
  - Mahasiswa create/edit → "Sedang diproses" (Yellow)
  - Admin adds feedback → "Ada catatan" (Orange) 
  - Admin marks complete → "Selesai" (Green/Locked)
- ✅ Submission locking mechanism - prevents mahasiswa edits after admin completion
- ✅ Enhanced admin workflow with 2-step completion (save feedback + mark complete)
- ✅ Visual status indicators with color-coded badges
- ✅ Lock warnings for students when submission is completed

#### Backend Changes (AppsScriptKonfirmasi.gs)

- Updated `createPengajuan()` to initialize status to "Sedang diproses"
- Enhanced `updatePengajuan()` to respect completion lock status
- Modified `updateStatusPengajuan()` to handle both catatan and status updates
- Added new `updateStatusToSelesai()` function for completion workflow
- Updated `doPost()` handler to support "updateStatusToSelesai" action
- All functions now work with 14-column range (A-N) including new status column

#### Frontend Changes

**API Service (api.js)**
- Added `updateStatusToSelesai(nim)` function

**KonfirmasiDashboard Component**
- Added `getStatusColor()` helper for status-based badge colors
- Updated admin modal button to execute 2-step completion workflow
- Updated status badge colors in mahasiswa tab and admin table
- Simplified status color logic using helper function

**PengajuanForm Component**
- Added lock warning alert when status = "Selesai"
- Updated submit button to disable when submission is locked
- Prevents mahasiswa from editing completed submissions

#### Database Schema

- Confirmed column N (statusDAAK) as primary status field
- Column J remains for admin catatan/feedback
- All 14 columns (A-N) properly utilized

#### Test Results

- ✅ No syntax errors in modified files
- ✅ Application compiles successfully
- ✅ All color mappings working correctly
- ✅ Lock mechanism prevents unauthorized edits
- ✅ 2-step workflow executes properly

#### Documentation

- Created `STATUS_WORKFLOW_IMPLEMENTATION.md` - Technical implementation details
- Created `USER_GUIDE_3_STATUS_WORKFLOW.md` - User-facing guide for students and admins

---

## [1.0.0] - 2024-12-03

### Initial Release

#### Features

- ✅ Google OAuth SSO Authentication
- ✅ Role-based access control (Admin & Mahasiswa)
- ✅ Preview dokumen akademik (Ijazah & Transkrip Nilai)
- ✅ Sistem pengajuan revisi dokumen
- ✅ Dashboard admin untuk kelola pengajuan
- ✅ Dashboard mahasiswa dengan preview dokumen pribadi
- ✅ Real-time search & filter
- ✅ Responsive Material-UI design
- ✅ Google Drive integration
- ✅ Google Sheets as database
- ✅ File upload untuk berkas pendukung

#### Tech Stack

- React 18.2.0
- Material-UI 7.3.5
- Vite 5.0.8
- Axios for HTTP requests
- Google Apps Script backend
- JWT-based authentication

#### Documentation

- Complete setup guides
- API documentation
- Deployment guides
- Troubleshooting guides
- Contributing guidelines

---

## Future Releases

### Planned Features

- [ ] Email notifications for status updates
- [ ] Export data to PDF/Excel
- [ ] Advanced filtering & sorting
- [ ] Bulk operations for admin
- [ ] Activity logs
- [ ] Mobile app version

---

**Note**: This project follows [Semantic Versioning](https://semver.org/)

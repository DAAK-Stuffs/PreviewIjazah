# AI Copilot Instructions - Preview Ijazah

## Project Overview
**Preview Ijazah** is a React + Vite web application for managing and previewing academic documents (Ijazah, Transkrip Nilai) from Google Drive. It uses **two-tier authentication** (Mahasiswa/Students vs Admin) and integrates with **Google Apps Script** backends and **Google Sheets** for data persistence.

### Key Architecture Concepts
- **Dual Frontend API**: `API_URL` (read-only mahasiswa data) and `API_KONFIRMASI_URL` (CRUD for revision submissions)
- **Role-Based Access**: Users are classified as "mahasiswa" or "admin" in `AuthContext` based on email/domain
- **Mahasiswa see only their data**; Admins see all data and manage revision requests
- **Backend runs on Google Apps Script** - no traditional Node.js backend

---

## Critical Build & Development Commands

```bash
npm run dev       # Start Vite dev server on port 3000 (check vite.config.js for CORS setup)
npm run build     # Production build to dist/
npm run preview   # Serve production build locally
npm run lint      # Run ESLint (checks src/ with max-warnings 0)
```

**Key Details**:
- Vite config includes custom CORS headers for Google Drive previews (`Cross-Origin-Opener-Policy`, `Cross-Origin-Embedder-Policy`)
- Development requires `.env` with `VITE_GOOGLE_CLIENT_ID`, `VITE_API_URL`, `VITE_API_KONFIRMASI_URL`
- ESLint is strict: all warnings fail the build (see `package.json` lint script)

---

## Essential Configuration & Secrets

**File**: `src/config/config.js`
- **GOOGLE_CLIENT_ID**: OAuth Client ID from Google Cloud Console
- **API_URL**: Deployment URL of `backend/AppsScript.gs` (read-only data endpoint)
- **API_KONFIRMASI_URL**: Deployment URL of `backend/AppsScriptKonfirmasi.gs` (revision submission CRUD)
- **ADMIN_EMAILS**: Hardcoded list or parse from `VITE_ADMIN_EMAILS` env var (comma-separated)
- **ADMIN_DOMAINS**: Domain-based admin grant (e.g., `amikom.ac.id`)
- **STUDENT_DOMAIN**: Email domain for students (e.g., `students.amikom.ac.id`)

**Environment Variables** (stored in `.env`):
```
VITE_GOOGLE_CLIENT_ID=<oauth-client-id>
VITE_API_URL=https://script.google.com/macros/s/<deployment-id>/exec
VITE_API_KONFIRMASI_URL=https://script.google.com/macros/s/<konfirmasi-id>/exec
VITE_ADMIN_EMAILS=admin1@domain.com,admin2@domain.com (optional override)
VITE_ADMIN_DOMAINS=amikom.ac.id (optional override)
```

---

## Authentication & Authorization Flow

**File**: `src/contexts/AuthContext.jsx`

1. **Google OAuth**: `@react-oauth/google` decodes JWT via `jwtDecode`
2. **Role Determination** in `determineRole()`:
   - If email in `ADMIN_EMAILS` → "admin"
   - Else if email domain in `ADMIN_DOMAINS` → "admin"
   - Else if email domain === `STUDENT_DOMAIN` → "mahasiswa"
   - Else → "mahasiswa" (default)
3. **User stored in localStorage** with `role`, `email`, `name`, `picture`, `token`
4. **useAuth hook** provides: `user`, `isAuthenticated`, `isAdmin`, `isMahasiswa`

**Key Pattern**: Role check happens **client-side only** — assume user data in context is authoritative. Backend Apps Script must also validate roles independently.

---

## Data Flow & API Patterns

### Two-Endpoint Architecture

| Endpoint | Purpose | File | CRUD |
|----------|---------|------|------|
| `API_URL` | Mahasiswa data (NIM, Ijazah, Transkrip links) | `AppsScript.gs` | Read |
| `API_KONFIRMASI_URL` | Revision submissions (pengajuan revisi) | `AppsScriptKonfirmasi.gs` | Create/Read/Update |

**File**: `src/services/api.js`

#### Main Data Fetching
- `fetchMahasiswaData()` → GET `API_URL` → returns array of student records
- For mahasiswa: filtered client-side by `user.email` in `App.jsx`
- For admin: shows all records

#### Revision Submission CRUD
- `createPengajuan(data)` → POST `API_KONFIRMASI_URL` with action="createPengajuan"
- `updatePengajuan(rowIndex, data)` → POST with action="updatePengajuan"
- `updateStatusPengajuan(rowIndex, status)` → POST with action="updateStatus"
- `fetchKonfirmasiData()` → GET `API_KONFIRMASI_URL`
- `uploadFileToDrive(file)` → POST with action="uploadFile" (base64 encoded)

**Important**: All POST requests use `application/x-www-form-urlencoded` (not JSON) to avoid CORS preflight with Apps Script.

---

## Component Architecture & Patterns

### Main Entry Point
**File**: `src/App.jsx`
- Routes between `LoginPage` (unauthenticated) and main app
- Admin shows **tabbed navigation** (Preview vs Konfirmasi tabs)
- Mahasiswa goes **directly to KonfirmasiDashboard**
- Search/filter happens on client after data fetch
- Roles accessed via `useAuth()` hook

### Key Components
- **`Header.jsx`**: App bar, user profile, logout
- **`KonfirmasiDashboard.jsx`**: Main view for both mahasiswa & admin
  - Mahasiswa: preview documents + submit revisions
  - Admin: table of all submissions, manage status, preview all documents
- **`PengajuanForm.jsx`**: Modal form for creating/editing revision requests
- **`PreviewModal.jsx`**: Modal with iframe preview of Google Drive files
- **`MahasiswaList.jsx`**: Table for admin to browse all students
- **`SearchBar.jsx`**: Filter by NIM/name/email
- **`ProtectedRoute.jsx`**: Redirect to login if not authenticated

### Theme System
**File**: `src/theme/ThemeProvider.jsx` + `palette.js`, `typography.js`, `overrides.js`
- Centralized MUI theme configuration
- Custom breakpoints (xs: 0, sm: 768, md: 1024, lg: 1266, xl: 1440)
- Component overrides in `overrides.js` for consistent styling

---

## Google Apps Script Backend Patterns

**Two separate deployments** — both are essential:

### AppsScript.gs (Read-Only Data API)
- **doGet(e)**: returns all mahasiswa or filter by NIM
- **Cache strategy**: 5-minute caching via `CacheService.getScriptCache()`
- Sheet name: `const SHEET_NAME = "November2025"` — adjust per deployment
- CORS: handled automatically by Apps Script (no explicit CORS headers needed)

### AppsScriptKonfirmasi.gs (Revision Submissions CRUD)
- **doPost(e)**: handles `action` parameter (createPengajuan, updatePengajuan, updateStatus, uploadFile)
- Stores submissions in separate Google Sheet
- File uploads: receives base64, writes to Google Drive, returns sharing link
- Response format: `{ success: true, data: {...} }` or `{ success: false, message: "..." }`

**Deployment**: Both must be deployed as **Web App** with "Execute as: Me" and "Anyone" access.

---

## Error Handling & Debugging Conventions

1. **API errors**: Wrapped in try/catch; throw descriptive messages for UI display
   - Example: `throw new Error("Gagal mengambil data dari server. Pastikan Apps Script sudah di-deploy.")`
2. **Validation**: Check required env vars in `config.js` with `validateConfig()` during dev
3. **File upload errors**: Specific handling for:
   - Network errors → suggests Apps Script URL check
   - 403 errors → suggests "Anyone" access permissions
4. **Console logging**: Use `console.error()` for errors, `console.warn()` for warnings
5. **UI feedback**: Use MUI `Alert` component; show error with retry button when possible

---

## Project Structure Summary

```
src/
  App.jsx                    # Main routing & role-based layout
  config/config.js           # Centralized env & admin config
  contexts/AuthContext.jsx   # User state & role determination
  services/api.js            # All API calls (both endpoints)
  theme/                     # MUI theme customization
  components/                # React components (see Key Components above)

backend/
  AppsScript.gs              # Read-only mahasiswa data API
  AppsScriptKonfirmasi.gs    # CRUD for revision submissions
  DEPLOYMENT_GUIDE.md        # Backend deployment instructions
```

---

## Development Workflows

### Adding a New Feature
1. Define new API calls in `src/services/api.js` (follow existing axios patterns)
2. Add role checks via `useAuth()` in component
3. Update `config.js` if new env vars needed
4. Test in both mahasiswa & admin roles (different data visibility!)

### Debugging Workflow
1. Check `.env` file is set with all three URLs
2. Open browser DevTools → Console for errors
3. Check Network tab for API responses (look for 403, CORS, or unexpected data)
4. Verify Apps Script is deployed and URLs are correct
5. For file uploads: check Google Drive folder permissions

### Database Updates
- Mahasiswa data: edit Google Sheet connected to `AppsScript.gs`, clear cache manually if needed
- Revision submissions: edited via app UI which posts to `AppsScriptKonfirmasi.gs`
- Cache clearing: Edit → Apps Script dashboard → check cache/quota limits

---

## Common Patterns to Follow

1. **Use `useAuth()` for role checks** — don't rely on URL parsing
2. **Filter data client-side for mahasiswa** — never trust frontend auth alone; backend must validate
3. **Axios requests use `try/catch`** — always wrap with descriptive error messages
4. **MUI components from `@mui/material`** — consistent design system
5. **Environment variables prefixed with `VITE_`** — required for Vite to expose them
6. **All API responses validated for `.success` or `.error`** — handle both paths
7. **Google Drive preview URLs**: extract file ID and use `/preview` path, handle iframes with CORS headers

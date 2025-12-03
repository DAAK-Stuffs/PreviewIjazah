// Configuration file - centralized config management

// Google OAuth Configuration
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

// API Configuration
// API_URL: untuk read data (preview) - AppsScript.gs
export const API_URL = import.meta.env.VITE_API_URL || "";

// API_KONFIRMASI_URL: untuk data konfirmasi & revisi (CRUD) - AppsScriptKonfirmasi.gs
export const API_KONFIRMASI_URL = import.meta.env.VITE_API_KONFIRMASI_URL || "";

// Admin Configuration
export const ADMIN_EMAILS = [
  "daak@amikom.ac.id",
  "dosen@amikom.ac.id",
  // Tambahkan email admin lainnya di sini
  // atau gunakan environment variable: import.meta.env.VITE_ADMIN_EMAILS?.split(',') || []
];

export const ADMIN_DOMAINS = [
  "amikom.ac.id",
  // Tambahkan domain admin lainnya di sini
];

// Student domain
export const STUDENT_DOMAIN = "students.amikom.ac.id";

// Application Configuration
export const APP_NAME = "Preview Ijazah Mahasiswa";
export const APP_DESCRIPTION = "Sistem Manajemen dan Preview Dokumen Akademik";

// Validate required environment variables
const validateConfig = () => {
  const errors = [];
  const warnings = [];

  if (!GOOGLE_CLIENT_ID) {
    errors.push("VITE_GOOGLE_CLIENT_ID is not set");
  }

  if (!API_URL) {
    errors.push("VITE_API_URL is not set");
  }

  if (!API_KONFIRMASI_URL) {
    warnings.push("VITE_API_KONFIRMASI_URL is not set");
  }

  if (errors.length > 0) {
    console.error("❌ Configuration errors:");
    errors.forEach((error) => console.error(`  - ${error}`));
    console.error("Please check your .env file");
  }

  if (warnings.length > 0) {
    console.warn("⚠️ Configuration warnings:");
    warnings.forEach((warning) => console.warn(`  - ${warning}`));
  }
};

// Run validation in development
if (import.meta.env.DEV) {
  validateConfig();
}

export default {
  GOOGLE_CLIENT_ID,
  API_URL,
  API_KONFIRMASI_URL,
  ADMIN_EMAILS,
  ADMIN_DOMAINS,
  STUDENT_DOMAIN,
  APP_NAME,
  APP_DESCRIPTION,
};

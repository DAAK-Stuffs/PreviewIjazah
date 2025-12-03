import axios from "axios";
import { API_URL, API_KONFIRMASI_URL } from "../config/config";

/**
 * Helper function untuk retry dengan exponential backoff
 * Handles 429 (Too Many Requests) errors
 */
const retryWithBackoff = async (fn, maxRetries = 5, delay = 1000) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      // If 429 error dan bukan last retry, wait dan retry
      if (error.response?.status === 429 && i < maxRetries - 1) {
        const waitTime = delay * Math.pow(2, i);
        await new Promise(resolve => setTimeout(resolve, waitTime));
        continue;
      }
      throw error;
    }
  }
};

/**
 * Fetch data mahasiswa dari Google Sheets via Apps Script
 * @returns {Promise<Array>} Array of mahasiswa data
 */
export const fetchMahasiswaData = async () => {
  try {
    const response = await retryWithBackoff(() => axios.get(API_URL));
    // Handle new response format with success wrapper
    if (response.data.success) {
      return response.data.data;
    }
    // Fallback for old format (direct array)
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    throw new Error(
      "Gagal mengambil data dari server. Pastikan Apps Script sudah di-deploy."
    );
  }
};

/**
 * Fetch data mahasiswa by NIM
 * @param {string} nim - NIM mahasiswa
 * @returns {Promise<Object>} Mahasiswa data
 */
export const fetchMahasiswaByNim = async (nim) => {
  try {
    const response = await axios.get(`${API_URL}?nim=${nim}`);
    return response.data;
  } catch (error) {
    
    throw new Error("Gagal mengambil data mahasiswa");
  }
};

/**
 * Get ijazah dan transkrip documents by NIM atau email
 * @param {string} nimOrEmail - NIM atau email mahasiswa
 * @param {boolean} isEmail - true jika parameter adalah email, false jika NIM
 * @returns {Promise<Object>} { linkDriveIjazah, linkDriveTranskrip, nama, nim, email }
 */
export const getDocumentsByNimOrEmail = async (nimOrEmail, isEmail = false) => {
  try {
    const params = isEmail 
      ? { action: "getDocuments", email: nimOrEmail }
      : { action: "getDocuments", nim: nimOrEmail };
    
    const response = await axios.get(API_URL, { params });
    
    // Handle success response
    if (response.data.success) {
      return response.data.data;
    } else {
      throw new Error(response.data.message || "Gagal fetch documents");
    }
  } catch (error) {
    
    throw new Error("Gagal mengambil data ijazah dan transkrip");
  }
};

/**
 * Clear cache di Apps Script (untuk troubleshooting)
 */
export const clearAppScriptCache = async () => {
  try {
    const response = await axios.get(API_URL, { params: { clearCache: "true" } });
    return response.data;
  } catch (error) {
    
    throw new Error("Gagal clear cache");
  }
};

// ============================================
// KONFIRMASI & REVISI API
// ============================================

/**
 * Fetch konfirmasi/revisi data
 * Uses API_KONFIRMASI_URL (AppsScriptKonfirmasi.gs)
 * Returns data with statusDAAK from column N (primary status field)
 * @returns {Promise<Array>} Array of konfirmasi data with status fields
 */
export const fetchKonfirmasiData = async () => {
  try {
    const response = await retryWithBackoff(() => axios.get(API_KONFIRMASI_URL));

    if (response.data.success) {
      // Map data - statusDAAK from column N is the primary status field
      return response.data.data.map((item) => ({
        ...item,
        statusDAAK: item.statusDAAK || "",
      }));
    } else {
      throw new Error(response.data.message || "Gagal fetch data konfirmasi");
    }
  } catch (error) {
    
    throw new Error(
      error.response?.data?.message || "Gagal mengambil data konfirmasi"
    );
  }
};

/**
 * Update catatan admin (Kolom J) by NIM - notes from admin to mahasiswa
 * Uses API_KONFIRMASI_URL (AppsScriptKonfirmasi.gs)
 * @param {string} nim - NIM mahasiswa untuk identifikasi baris
 * @param {string} status - Admin notes/catatan
 * @returns {Promise<Object>} Update response
 */
export const updateStatusPengajuan = async (nim, status) => {
  try {
    const formData = new URLSearchParams();
    formData.append("action", "updateStatus");
    formData.append("rowIndex", nim); // Backend akan handle NIM string
    formData.append("status", status);

    const response = await axios.post(API_KONFIRMASI_URL, formData, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    if (!response.data.success) {
      throw new Error(response.data.message || "Gagal update catatan admin");
    }

    return response.data;
  } catch (error) {
    
    throw new Error(
      error.response?.data?.message || "Gagal mengupdate catatan admin"
    );
  }
};

/**
 * Update status pengajuan to "Selesai" - Mark as complete
 * Prevents mahasiswa from editing further
 * Uses API_KONFIRMASI_URL (AppsScriptKonfirmasi.gs)
 * @param {string} nim - NIM mahasiswa untuk identifikasi baris
 * @returns {Promise<Object>} Update response with statusDAAK: "Selesai"
 */
export const updateStatusToSelesai = async (nim) => {
  try {
    const formData = new URLSearchParams();
    formData.append("action", "updateStatusToSelesai");
    formData.append("nim", nim);

    const response = await axios.post(API_KONFIRMASI_URL, formData, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    if (!response.data.success) {
      throw new Error(response.data.message || "Gagal tandai pengajuan selesai");
    }

    return response.data;
  } catch (error) {
    
    throw new Error(
      error.response?.data?.message || "Gagal tandai pengajuan selesai"
    );
  }
};

/**
 * Create new pengajuan revisi
 * Uses API_KONFIRMASI_URL (AppsScriptKonfirmasi.gs)
 * @param {Object} data - Pengajuan data (nim, nama, nomorWA, detailRevisi, etc.)
 * @returns {Promise<Object>} Create response
 */
export const createPengajuan = async (data) => {
  try {
    const formData = new URLSearchParams();
    formData.append("action", "createPengajuan");
    formData.append("data", JSON.stringify(data));

    const response = await axios.post(API_KONFIRMASI_URL, formData, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    if (!response.data.success) {
      throw new Error(response.data.message || "Gagal membuat pengajuan");
    }

    return response.data;
  } catch (error) {
    
    throw new Error(
      error.response?.data?.message || "Gagal membuat pengajuan revisi"
    );
  }
};

/**
 * Update full pengajuan row by NIM (for mahasiswa editing their own submission)
 * Uses API_KONFIRMASI_URL (AppsScriptKonfirmasi.gs)
 * @param {string} nim - NIM mahasiswa untuk identifikasi baris
 * @param {Object} data - Updated pengajuan data
 * @returns {Promise<Object>} Update response
 */
export const updatePengajuan = async (nim, data) => {
  try {
    const formData = new URLSearchParams();
    formData.append("action", "updatePengajuan");
    formData.append("rowIndex", nim); // Backend akan handle NIM string
    formData.append("data", JSON.stringify(data));

    const response = await axios.post(API_KONFIRMASI_URL, formData, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    if (!response.data.success) {
      throw new Error(response.data.message || "Gagal update pengajuan");
    }

    return response.data;
  } catch (error) {
    
    throw new Error(
      error.response?.data?.message || "Gagal mengupdate pengajuan"
    );
  }
};

/**
 * Upload file to Google Drive
 * Uses API_KONFIRMASI_URL (AppsScriptKonfirmasi.gs)
 * @param {File} file - File to upload (image or PDF)
 * @returns {Promise<string>} Google Drive file URL
 */
export const uploadFileToDrive = async (file) => {
  try {
    // Validate API URL
    if (!API_KONFIRMASI_URL || API_KONFIRMASI_URL === "") {
      throw new Error(
        "VITE_API_KONFIRMASI_URL belum di-set di file .env. Silakan set URL deployment Apps Script dan restart server dengan: npm run dev"
      );
    }

    // Convert file to base64
    const reader = new FileReader();
    const base64Promise = new Promise((resolve, reject) => {
      reader.onload = () => {
        const base64 = reader.result.split(",")[1]; // Remove data:image/xxx;base64, prefix
        resolve(base64);
      };
      reader.onerror = reject;
    });
    reader.readAsDataURL(file);

    const base64Data = await base64Promise;

    // Use URLSearchParams to avoid CORS preflight (form-encoded instead of JSON)
    const formData = new URLSearchParams();
    formData.append("action", "uploadFile");
    formData.append("fileName", file.name);
    formData.append("fileType", file.type);
    formData.append("fileData", base64Data);

    const response = await axios.post(API_KONFIRMASI_URL, formData, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      validateStatus: (status) => status >= 200 && status < 500,
    });

    if (!response.data.success) {
      throw new Error(response.data.message || "Gagal upload file");
    }

    // Response format: { success: true, data: { fileUrl: "..." } }
    const fileUrl = response.data.data?.fileUrl || response.data.fileUrl;

    if (!fileUrl) {
      
      throw new Error("Server tidak mengembalikan URL file");
    }

    return fileUrl;
  } catch (error) {
    

    if (error.message.includes("Network Error")) {
      throw new Error(
        "Error koneksi. Pastikan Apps Script sudah di-deploy sebagai Web App dan URL sudah benar."
      );
    }

    if (error.response?.status === 403) {
      throw new Error(
        "Access denied. Pastikan Apps Script di-deploy dengan akses 'Anyone'."
      );
    }

    throw new Error(
      error.response?.data?.message ||
        error.message ||
        "Gagal mengupload file ke Google Drive"
    );
  }
};

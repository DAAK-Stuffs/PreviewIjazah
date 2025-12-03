import axios from "axios";
import { API_URL, API_KONFIRMASI_URL } from "../config/config";

/**
 * Fetch data mahasiswa dari Google Sheets via Apps Script
 * @returns {Promise<Array>} Array of mahasiswa data
 */
export const fetchMahasiswaData = async () => {
  try {
    const response = await axios.get(API_URL);
    return response.data;

    // Dummy data untuk testing (hapus setelah backend ready)
    // return new Promise((resolve) => {
    //   setTimeout(() => {
    //     resolve([
    //       {
    //         no: 1,
    //         nim: "21.92.0347",
    //         nama: "AHMAD MARZUKI",
    //         email: "marzukiahmad@students.amikom.ac.id",
    //         ponsel: "081334404802",
    //         idIjazah: "1GmaQ5sy3Ps7E",
    //         linkIjazah: "https://drive.google.com/file/d/1GmaQ5sy3Ps7E",
    //         linkSkpi: "1l_k6UIrnqRFUN",
    //         idTn: "",
    //         linkTn: "https://drive.google.com/",
    //       },
    //       {
    //         no: 2,
    //         nim: "21.92.0373",
    //         nama: "MUHAMMAD ROSYID RIDHO",
    //         email: "mrosyidr@students.amikom.ac.id",
    //         ponsel: "081392034008",
    //         idIjazah: "1JhU3nKBK3c-B",
    //         linkIjazah: "https://drive.google.com/file/d/1JhU3nKBK3c-B",
    //         linkSkpi: "19jOPNF1RqqB",
    //         idTn: "",
    //         linkTn: "https://drive.google.com/",
    //       },
    //     ]);
    //   }, 1000);
    // });
  } catch (error) {
    console.error("Error fetching data:", error);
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
    console.error("Error fetching mahasiswa by NIM:", error);
    throw new Error("Gagal mengambil data mahasiswa");
  }
};

// ============================================
// KONFIRMASI & REVISI API
// ============================================

/**
 * Fetch konfirmasi/revisi data
 * Uses API_KONFIRMASI_URL (AppsScriptKonfirmasi.gs)
 * @returns {Promise<Array>} Array of konfirmasi data
 */
export const fetchKonfirmasiData = async () => {
  try {
    const response = await axios.get(API_KONFIRMASI_URL);

    if (response.data.success) {
      return response.data.data;
    } else {
      throw new Error(response.data.message || "Gagal fetch data konfirmasi");
    }
  } catch (error) {
    console.error("Error fetching konfirmasi data:", error);
    throw new Error(
      error.response?.data?.message || "Gagal mengambil data konfirmasi"
    );
  }
};

/**
 * Update status pengajuan (Kolom J)
 * Uses API_KONFIRMASI_URL (AppsScriptKonfirmasi.gs)
 * @param {number} rowIndex - Row index in spreadsheet
 * @param {string} status - New status value
 * @returns {Promise<Object>} Update response
 */
export const updateStatusPengajuan = async (rowIndex, status) => {
  try {
    const formData = new URLSearchParams();
    formData.append("action", "updateStatus");
    formData.append("rowIndex", rowIndex);
    formData.append("status", status);

    const response = await axios.post(API_KONFIRMASI_URL, formData, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    if (!response.data.success) {
      throw new Error(response.data.message || "Gagal update status");
    }

    return response.data;
  } catch (error) {
    console.error("Error updating status:", error);
    throw new Error(
      error.response?.data?.message || "Gagal mengupdate status pengajuan"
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
    console.error("Error creating pengajuan:", error);
    throw new Error(
      error.response?.data?.message || "Gagal membuat pengajuan revisi"
    );
  }
};

/**
 * Update full pengajuan row (for mahasiswa editing their own submission)
 * Uses API_KONFIRMASI_URL (AppsScriptKonfirmasi.gs)
 * @param {number} rowIndex - Row index in spreadsheet
 * @param {Object} data - Updated pengajuan data
 * @returns {Promise<Object>} Update response
 */
export const updatePengajuan = async (rowIndex, data) => {
  try {
    const formData = new URLSearchParams();
    formData.append("action", "updatePengajuan");
    formData.append("rowIndex", rowIndex);
    formData.append("data", JSON.stringify(data));

    const response = await axios.post(API_KONFIRMASI_URL, formData, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    if (!response.data.success) {
      throw new Error(response.data.message || "Gagal update pengajuan");
    }

    return response.data;
  } catch (error) {
    console.error("Error updating pengajuan:", error);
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
      console.error("No fileUrl in response:", response.data);
      throw new Error("Server tidak mengembalikan URL file");
    }

    return fileUrl;
  } catch (error) {
    console.error("Error uploading file:", error);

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

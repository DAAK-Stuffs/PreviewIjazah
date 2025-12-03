import { useState, useEffect } from "react";
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  AppBar,
  Toolbar,
  Stack,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  FormHelperText,
  Alert,
  CircularProgress,
  IconButton,
  LinearProgress,
  Chip,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveIcon from "@mui/icons-material/Save";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteIcon from "@mui/icons-material/Delete";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import PropTypes from "prop-types";
import { useAuth } from "../contexts/AuthContext";
import {
  createPengajuan,
  updatePengajuan,
  uploadFileToDrive,
} from "../services/api";

export default function PengajuanForm({
  initialData,
  mahasiswaInfo,
  onCancel,
  onSuccess,
}) {
  const { user } = useAuth();
  const isEditing = Boolean(initialData?.nomorWa); // Check if it's edit mode (has existing data)

  const [formData, setFormData] = useState({
    nim: "",
    nama: "",
    nomorWA: "",
    persetujuanDataIjazah: "Tidak Ada Revisi",
    detailRevisi: "",
    berkasPendukung: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);

  useEffect(() => {
    if (initialData) {
      setFormData({
        nim: initialData.nim || mahasiswaInfo?.nim || "",
        nama: initialData.nama || mahasiswaInfo?.nama || "",
        nomorWA: initialData.nomorWa || "",
        persetujuanDataIjazah:
          initialData.persetujuanDataIjazah || "Tidak Ada Revisi",
        detailRevisi: initialData.detailRevisi || "",
        berkasPendukung: initialData.berkasPendukung || "",
      });

      // Set existing file preview if editing
      if (initialData.berkasPendukung) {
        setFilePreview(initialData.berkasPendukung);
      }
    } else if (mahasiswaInfo) {
      // For new pengajuan, auto-fill from mahasiswaInfo
      setFormData((prev) => ({
        ...prev,
        nim: mahasiswaInfo.nim || "",
        nama: mahasiswaInfo.nama || "",
      }));
    }
  }, [initialData, mahasiswaInfo]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear detail revisi dan berkas when selecting "Tidak Ada Revisi"
    if (name === "persetujuanDataIjazah" && value === "Tidak Ada Revisi") {
      setFormData((prev) => ({
        ...prev,
        detailRevisi: "",
        berkasPendukung: "",
      }));
      setSelectedFile(null);
      setFilePreview(null);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/jpg",
      "application/pdf",
    ];
    if (!allowedTypes.includes(file.type)) {
      setError("File harus berupa gambar (JPG, PNG) atau PDF");
      return;
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      setError("Ukuran file maksimal 10MB");
      return;
    }

    setSelectedFile(file);
    setError(null);

    // Create preview for images
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => setFilePreview(e.target.result);
      reader.readAsDataURL(file);
    } else {
      setFilePreview(file.name);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setFilePreview(null);
    setFormData((prev) => ({ ...prev, berkasPendukung: "" }));
    // Reset file input
    const fileInput = document.getElementById("file-upload");
    if (fileInput) fileInput.value = "";
  };

  const handleUploadFile = async () => {
    if (!selectedFile) return;

    try {
      setUploading(true);
      setUploadProgress(0);
      setError(null);

      console.log(
        "Starting upload:",
        selectedFile.name,
        selectedFile.type,
        selectedFile.size
      );

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const fileUrl = await uploadFileToDrive(selectedFile);

      clearInterval(progressInterval);
      setUploadProgress(100);

      console.log("Upload successful:", fileUrl);

      setFormData((prev) => ({
        ...prev,
        berkasPendukung: fileUrl,
      }));

      setTimeout(() => {
        setUploadProgress(0);
        setUploading(false);
      }, 1000);
    } catch (err) {
      console.error("Upload error:", err);
      setError(
        err.message ||
          "Gagal mengupload file. Pastikan Apps Script sudah di-deploy dengan benar."
      );
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validate required fields
    if (!formData.nomorWA) {
      setError("Nomor WhatsApp wajib diisi");
      return;
    }

    if (formData.persetujuanDataIjazah === "Ada Revisi") {
      if (!formData.detailRevisi) {
        setError("Detail revisi wajib diisi jika memilih Ada Revisi");
        return;
      }
      if (selectedFile && !formData.berkasPendukung) {
        setError("Silakan upload file terlebih dahulu");
        return;
      }
    }

    setLoading(true);

    try {
      // Upload file first if selected but not uploaded yet
      if (selectedFile && !formData.berkasPendukung) {
        await handleUploadFile();
      }

      const dataToSend = {
        emailAddress: mahasiswaInfo?.email || user?.email || "",
        nim: formData.nim,
        nama: formData.nama,
        nomorWa: formData.nomorWA,
        persetujuanDataIjazah: formData.persetujuanDataIjazah,
        detailRevisi:
          formData.persetujuanDataIjazah === "Ada Revisi"
            ? formData.detailRevisi
            : "",
        berkasPendukung:
          formData.persetujuanDataIjazah === "Ada Revisi"
            ? formData.berkasPendukung
            : "",
      };

      if (isEditing) {
        await updatePengajuan(initialData.rowIndex, dataToSend);
      } else {
        await createPengajuan(dataToSend);
      }

      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message || "Terjadi kesalahan saat menyimpan data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ bgcolor: "grey.50", minHeight: "100vh", pb: 4 }}>
      {/* Header */}
      <AppBar position="static" color="default">
        <Toolbar>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={onCancel}
            disabled={loading}
            sx={{ mr: 2 }}
          >
            Kembali
          </Button>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 600 }}>
            {isEditing
              ? "Edit Pengajuan Revisi"
              : "Form Pengajuan Revisi Ijazah"}
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ mt: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Paper sx={{ p: 3 }}>
          <form onSubmit={handleSubmit}>
            <Stack spacing={3}>
              <Typography variant="subtitle2" color="text.secondary">
                * Wajib diisi
              </Typography>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  fullWidth
                  required
                  label="NIM"
                  name="nim"
                  value={formData.nim}
                  onChange={handleChange}
                  placeholder="Contoh: 2110010210"
                  helperText="Nomor Induk Mahasiswa"
                  disabled
                  InputProps={{
                    readOnly: true,
                  }}
                  sx={{
                    "& .MuiInputBase-input.Mui-disabled": {
                      WebkitTextFillColor: "rgba(0, 0, 0, 0.87)",
                      color: "rgba(0, 0, 0, 0.87)",
                    },
                  }}
                />

                <TextField
                  fullWidth
                  required
                  label="Nama Lengkap"
                  name="nama"
                  value={formData.nama}
                  onChange={handleChange}
                  placeholder="Nama sesuai ijazah"
                />
              </Stack>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  fullWidth
                  required
                  label="Nomor WhatsApp Konfirmasi"
                  name="nomorWA"
                  value={formData.nomorWA}
                  onChange={handleChange}
                  placeholder="Contoh: 081234567890"
                  helperText="Untuk notifikasi update status pengajuan"
                  type="tel"
                  inputProps={{
                    pattern: "[0-9]*",
                    inputMode: "numeric",
                  }}
                  onKeyPress={(e) => {
                    if (!/[0-9]/.test(e.key)) {
                      e.preventDefault();
                    }
                  }}
                />

                <FormControl fullWidth required>
                  <InputLabel>Persetujuan Data Ijazah</InputLabel>
                  <Select
                    name="persetujuanDataIjazah"
                    value={formData.persetujuanDataIjazah}
                    onChange={handleChange}
                    label="Persetujuan Data Ijazah"
                  >
                    <MenuItem value="Tidak Ada Revisi">
                      Tidak Ada Revisi
                    </MenuItem>
                    <MenuItem value="Ada Revisi">Ada Revisi</MenuItem>
                  </Select>
                  <FormHelperText>
                    Pilih "Ada Revisi" jika ada yang perlu dikoreksi
                  </FormHelperText>
                </FormControl>
              </Stack>

              {formData.persetujuanDataIjazah === "Ada Revisi" && (
                <>
                  <TextField
                    fullWidth
                    required
                    multiline
                    rows={5}
                    label="Detail Revisi (Point Point Revisi)"
                    name="detailRevisi"
                    value={formData.detailRevisi}
                    onChange={handleChange}
                    placeholder={
                      "Jelaskan point-point revisi yang Anda perlukan. Contoh:\n1. Revisi nama dari 'Ahmad' menjadi 'Achmad'\n2. Perbaikan tanggal lahir\n3. Koreksi gelar"
                    }
                  />

                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Berkas Pendukung (Gambar/PDF)
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      display="block"
                      sx={{ mb: 2 }}
                    >
                      Upload gambar (JPG, PNG) atau PDF maksimal 10MB
                    </Typography>

                    {!filePreview ? (
                      <Button
                        variant="outlined"
                        component="label"
                        startIcon={<CloudUploadIcon />}
                        fullWidth
                        sx={{ py: 2 }}
                      >
                        Pilih File
                        <input
                          id="file-upload"
                          type="file"
                          hidden
                          accept="image/jpeg,image/png,image/jpg,application/pdf"
                          onChange={handleFileSelect}
                        />
                      </Button>
                    ) : (
                      <Paper variant="outlined" sx={{ p: 2 }}>
                        <Stack direction="row" alignItems="center" spacing={2}>
                          <AttachFileIcon color="primary" />
                          <Box sx={{ flexGrow: 1 }}>
                            {typeof filePreview === "string" &&
                            filePreview.startsWith("data:image") ? (
                              <Box
                                component="img"
                                src={filePreview}
                                alt="Preview"
                                sx={{
                                  maxWidth: "100%",
                                  maxHeight: 200,
                                  objectFit: "contain",
                                  borderRadius: 1,
                                  mb: 1,
                                }}
                              />
                            ) : (
                              <Typography variant="body2" noWrap>
                                {selectedFile?.name || filePreview}
                              </Typography>
                            )}
                            {selectedFile && (
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {(selectedFile.size / 1024 / 1024).toFixed(2)}{" "}
                                MB
                              </Typography>
                            )}
                          </Box>
                          {selectedFile && !formData.berkasPendukung && (
                            <Button
                              variant="contained"
                              size="small"
                              startIcon={<CloudUploadIcon />}
                              onClick={handleUploadFile}
                              disabled={uploading}
                            >
                              {uploading ? "Uploading..." : "Upload"}
                            </Button>
                          )}
                          {formData.berkasPendukung && (
                            <Chip
                              label="Uploaded"
                              color="success"
                              size="small"
                            />
                          )}
                          <IconButton
                            onClick={handleRemoveFile}
                            size="small"
                            color="error"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Stack>
                        {uploading && (
                          <Box sx={{ mt: 2 }}>
                            <LinearProgress
                              variant="determinate"
                              value={uploadProgress}
                            />
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{ mt: 0.5 }}
                            >
                              Uploading: {uploadProgress}%
                            </Typography>
                          </Box>
                        )}
                      </Paper>
                    )}
                  </Box>
                </>
              )}

              <Stack direction="row" spacing={2} justifyContent="flex-end">
                <Button
                  variant="outlined"
                  onClick={onCancel}
                  disabled={loading}
                  size="large"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  startIcon={
                    loading ? <CircularProgress size={20} /> : <SaveIcon />
                  }
                  size="large"
                >
                  {loading
                    ? "Menyimpan..."
                    : isEditing
                    ? "Perbarui Pengajuan"
                    : "Kirim Pengajuan"}
                </Button>
              </Stack>
            </Stack>
          </form>
        </Paper>
      </Container>
    </Box>
  );
}

PengajuanForm.propTypes = {
  initialData: PropTypes.object,
  mahasiswaInfo: PropTypes.object,
  onCancel: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired,
};

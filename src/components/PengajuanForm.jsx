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
  Dialog,
  DialogTitle,
  DialogContent,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveIcon from "@mui/icons-material/Save";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteIcon from "@mui/icons-material/Delete";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import VisibilityIcon from "@mui/icons-material/Visibility";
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
  const isEditing = Boolean(initialData && initialData.nim && !initialData.isNew); // Check if it's edit mode (has existing data with NIM but not a new submission)

  const [formData, setFormData] = useState({
    nim: "",
    nama: "",
    nomorWa: "",
    konfirmasiRevisi: "Tidak Ada Revisi", // Selectbox: Ada/Tidak Ada Revisi
    persetujuanDataIjazah: false, // Checkbox: Persetujuan Data Ijazah (masuk kolom G)
    detailRevisi: "",
    berkasPendukung: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        nim: initialData.nim || mahasiswaInfo?.nim || "",
        nama: initialData.nama || mahasiswaInfo?.nama || "",
        nomorWa: initialData.nomorWa || "",
        konfirmasiRevisi: initialData.konfirmasiRevisi || "Tidak Ada Revisi",
        persetujuanDataIjazah: Boolean(initialData.persetujuanDataIjazah && initialData.persetujuanDataIjazah.length > 0), // Convert string to boolean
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
    const { name, value, type, checked } = e.target;
    
    if (name === "konfirmasiRevisi") {
      // Handle selectbox change for Konfirmasi Revisi
      setFormData((prev) => ({
        ...prev,
        konfirmasiRevisi: value,
      }));
      
      // Clear detail revisi dan berkas when selecting "Tidak Ada Revisi"
      if (value === "Tidak Ada Revisi") {
        setFormData((prev) => ({
          ...prev,
          detailRevisi: "",
          berkasPendukung: "",
        }));
        setSelectedFile(null);
        setFilePreview(null);
      }
    } else if (name === "persetujuanDataIjazah" && type === "checkbox") {
      // Handle checkbox for Persetujuan Data Ijazah
      setFormData((prev) => ({
        ...prev,
        persetujuanDataIjazah: checked,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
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

  const extractFileId = (url) => {
    if (!url) return null;
    const match = url.match(/[-\w]{25,}/);
    return match ? match[0] : null;
  };

  const handlePreviewFile = () => {
    if (formData.berkasPendukung) {
      setPreviewModalOpen(true);
    }
  };

  const getPreviewUrl = (url) => {
    const fileId = extractFileId(url);
    if (fileId) {
      return `https://drive.google.com/file/d/${fileId}/preview`;
    }
    return url;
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
    if (!formData.nomorWa) {
      setError("Nomor WhatsApp wajib diisi");
      return;
    }

    // Validate persetujuan data ijazah checkbox
    if (!formData.persetujuanDataIjazah) {
      setError("Anda harus menyetujui bahwa data yang dikirmkan sudah benar");
      return;
    }

    // Validate konfirmasi revisi
    if (formData.konfirmasiRevisi === "Ada Revisi") {
      if (!formData.detailRevisi) {
        setError("Detail revisi wajib diisi jika memilih 'Ada Revisi'");
        return;
      }
      if (!formData.berkasPendukung) {
        setError("Berkas pendukung wajib diupload jika memilih 'Ada Revisi'");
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
        email: mahasiswaInfo?.email || user?.email || "",
        nim: formData.nim,
        nama: formData.nama,
        nomorWa: formData.nomorWa,
        konfirmasiRevisi: formData.konfirmasiRevisi,
        persetujuanDataIjazah: formData.persetujuanDataIjazah ? "Saya setuju bahwa data yang saya kirimkan sudah benar dan valid." : "",
        detailRevisi:
          formData.konfirmasiRevisi === "Ada Revisi"
            ? formData.detailRevisi
            : "",
        berkasPendukung:
          formData.konfirmasiRevisi === "Ada Revisi"
            ? formData.berkasPendukung
            : "",
      };

      if (isEditing) {
        await updatePengajuan(initialData.nim, dataToSend);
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

      <Container maxWidth="md" sx={{ mt: { xs: 1, sm: 1.5, md: 2 }, px: { xs: 1, sm: 2, md: 3 } }}>
        {initialData?.statusDAAK === "Selesai" && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Pengajuan sudah selesai diproses
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              Anda tidak dapat mengubah data pengajuan ini karena sudah ditandai selesai oleh admin. 
              Jika ada pertanyaan, silakan hubungi admin.
            </Typography>
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Paper sx={{ p: { xs: 2, sm: 3 } }}>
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
                  name="nomorWa"
                  value={formData.nomorWa}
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
                  <InputLabel>Konfirmasi Revisi</InputLabel>
                  <Select
                    name="konfirmasiRevisi"
                    value={formData.konfirmasiRevisi}
                    onChange={handleChange}
                    label="Konfirmasi Revisi"
                  >
                    <MenuItem value="Tidak Ada Revisi">
                      Tidak Ada Revisi
                    </MenuItem>
                    <MenuItem value="Ada Revisi">Ada Revisi</MenuItem>
                  </Select>
                  <FormHelperText>
                    Pilih jika ada yang perlu dikoreksi
                  </FormHelperText>
                </FormControl>
              </Stack>

              {formData.konfirmasiRevisi === "Ada Revisi" && (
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
                        <Stack 
                          direction={{ xs: "column", sm: "row" }} 
                          alignItems={{ xs: "flex-start", sm: "center" }} 
                          spacing={2} 
                          justifyContent="space-between"
                        >
                          <Stack direction="row" alignItems="center" spacing={1} sx={{ width: { xs: "100%", sm: "auto" } }}>
                            <AttachFileIcon color="primary" sx={{ flexShrink: 0 }} />
                            {formData.berkasPendukung && (
                              <Chip
                                label="Uploaded"
                                color="success"
                                size="small"
                              />
                            )}
                            {typeof filePreview === "string" &&
                            filePreview.startsWith("data:image") ? (
                              <Box
                                component="img"
                                src={filePreview}
                                alt="Preview"
                                sx={{
                                  maxHeight: 80,
                                  objectFit: "contain",
                                  borderRadius: 1,
                                }}
                              />
                            ) : null}
                          </Stack>
                          <Stack
                            direction={{ xs: "row", sm: "row" }}
                            spacing={1}
                            sx={{ 
                              width: { xs: "100%", sm: "auto" },
                              justifyContent: { xs: "flex-end" }
                            }}
                          >
                            {selectedFile && !formData.berkasPendukung && (
                              <Button
                                variant="contained"
                                size="small"
                                startIcon={<CloudUploadIcon />}
                                onClick={handleUploadFile}
                                disabled={uploading}
                                sx={{ width: { xs: "100%", sm: "auto" } }}
                              >
                                {uploading ? "Uploading..." : "Upload"}
                              </Button>
                            )}
                            {formData.berkasPendukung && (
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={<VisibilityIcon />}
                                onClick={handlePreviewFile}
                                sx={{ width: { xs: "100%", sm: "auto" } }}
                              >
                                Preview
                              </Button>
                            )}
                            {formData.berkasPendukung && (
                              <Button
                                variant="outlined"
                                size="small"
                                component="label"
                                startIcon={<CloudUploadIcon />}
                                sx={{ width: { xs: "100%", sm: "auto" } }}
                              >
                                Upload Ulang
                                <input
                                  id="file-upload-replace"
                                  type="file"
                                  hidden
                                  accept="image/jpeg,image/png,image/jpg,application/pdf"
                                  onChange={handleFileSelect}
                                />
                              </Button>
                            )}
                            <IconButton
                              onClick={handleRemoveFile}
                              size="small"
                              color="error"
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Stack>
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

              <Box
                sx={{
                  border: "1px solid",
                  borderColor: "rgba(0, 0, 0, 0.23)",
                  borderRadius: 1,
                  p: 2,
                  backgroundColor: "rgba(0, 0, 0, 0.02)",
                  mt: 2,
                }}
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      name="persetujuanDataIjazah"
                      checked={formData.persetujuanDataIjazah}
                      onChange={handleChange}
                    />
                  }
                  label={
                    <Typography
                      sx={{
                        fontWeight: 700,
                        fontStyle: "italic",
                      }}
                    >
                      Saya setuju bahwa data yang saya kirimkan sudah benar dan valid.
                    </Typography>
                  }
                />
              </Box>

              <Stack direction={{ xs: "column-reverse", sm: "row" }} spacing={2} justifyContent="flex-end">
                <Button
                  variant="outlined"
                  onClick={onCancel}
                  disabled={loading}
                  size="large"
                  sx={{ width: { xs: "100%", sm: "auto" } }}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading || initialData?.statusDAAK === "Selesai"}
                  startIcon={
                    loading ? <CircularProgress size={20} /> : <SaveIcon />
                  }
                  size="large"
                  sx={{ width: { xs: "100%", sm: "auto" } }}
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

      {/* Preview Modal */}
      <Dialog
        open={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        maxWidth="lg"
        fullWidth
        fullScreen
        PaperProps={{
          sx: { height: "100vh" },
        }}
      >
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", p: 2 }}>
          <Typography variant="h6">Preview Berkas Pendukung</Typography>
          <IconButton
            onClick={() => setPreviewModalOpen(false)}
            size="small"
          >
            ✕
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 0, display: "flex", justifyContent: "center", alignItems: "center", bgcolor: "#f5f5f5" }}>
          {formData.berkasPendukung && (
            <Box
              component="iframe"
              src={getPreviewUrl(formData.berkasPendukung)}
              sx={{
                width: "100%",
                height: "calc(100vh - 80px)",
                border: "none",
              }}
              title="Preview Berkas"
              allow="autoplay"
            />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}

PengajuanForm.propTypes = {
  initialData: PropTypes.object,
  mahasiswaInfo: PropTypes.object,
  onCancel: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired,
};

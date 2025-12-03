import { useState, useEffect } from "react";
import {
  Box,
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Button,
  Chip,
  Stack,
  TextField,
  InputAdornment,
  Typography,
  AppBar,
  Toolbar,
  Card,
  CardContent,
  Grid,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Alert,
  Collapse,
  CircularProgress,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CloseIcon from "@mui/icons-material/Close";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { useAuth } from "../contexts/AuthContext";
import {
  fetchKonfirmasiData,
  updateStatusPengajuan,
  fetchMahasiswaData,
} from "../services/api";
import PengajuanForm from "./PengajuanForm";

export default function KonfirmasiDashboard() {
  // Component for mahasiswa document preview and admin management
  const { user, isAdmin, isMahasiswa } = useAuth();
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Data mahasiswa dari endpoint utama (untuk ijazah & transkrip)
  const [mahasiswaInfo, setMahasiswaInfo] = useState(null);
  const [pengajuanData, setPengajuanData] = useState(null);

  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Modal states
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  // Edit status inline
  const [editingRow, setEditingRow] = useState(null);
  const [statusValue, setStatusValue] = useState("");

  // Preview modal for mahasiswa documents
  const [previewModal, setPreviewModal] = useState({
    open: false,
    title: "",
    url: "",
  });

  // Expand/collapse states for mahasiswa cards
  const [expandedDocuments, setExpandedDocuments] = useState(true);
  const [expandedPengajuan, setExpandedPengajuan] = useState(true);

  const extractFileId = (url) => {
    // Extract file ID from Google Drive URL
    const match = url.match(/[-\w]{25,}/);
    return match ? match[0] : null;
  };

  const handleOpenPreview = (title, url) => {
    const fileId = extractFileId(url);
    const previewUrl = fileId
      ? `https://drive.google.com/file/d/${fileId}/preview`
      : url;
    setPreviewModal({ open: true, title, url: previewUrl });
  };

  const handleClosePreview = () => {
    setPreviewModal({ open: false, title: "", url: "" });
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    handleSearch();
  }, [searchTerm, data]);

  const loadData = async () => {
    try {
      setLoading(true);

      if (isMahasiswa && user?.email) {
        // Load data mahasiswa dari endpoint utama (ijazah & transkrip)
        const mahasiswaList = await fetchMahasiswaData();
        const mahasiswaData = mahasiswaList.find((m) => m.email === user.email);
        setMahasiswaInfo(mahasiswaData || null);

        // Load data pengajuan dari endpoint konfirmasi
        const konfirmasiResult = await fetchKonfirmasiData();
        const pengajuan = konfirmasiResult.find(
          (item) => item.emailAddress === user.email
        );
        setPengajuanData(pengajuan || null);

        setData([]);
        setFilteredData([]);
      } else {
        // Admin: load semua data konfirmasi
        const result = await fetchKonfirmasiData();
        setData(result);
        setFilteredData(result);
      }

      setError(null);
    } catch (err) {
      setError(err.message || "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (!searchTerm.trim()) {
      setFilteredData(data);
      setPage(0);
      return;
    }

    const search = searchTerm.toLowerCase();
    const filtered = data.filter((item) => {
      return (
        item.nim?.toLowerCase().includes(search) ||
        item.nama?.toLowerCase().includes(search) ||
        item.emailAddress?.toLowerCase().includes(search) ||
        item.nomorWa?.toLowerCase().includes(search)
      );
    });
    setFilteredData(filtered);
    setPage(0);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleNewPengajuan = () => {
    // Pass mahasiswa data untuk auto-fill NIM dan Nama
    setEditingItem({
      nim: mahasiswaInfo?.nim || "",
      nama: mahasiswaInfo?.nama || "",
    });
    setShowForm(true);
  };

  const handleEditPengajuan = (item) => {
    setEditingItem(item);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingItem(null);
  };

  const handleFormSuccess = () => {
    handleCloseForm();
    loadData();
  };

  const handleViewDetail = (item) => {
    setSelectedDetail(item);
    setShowDetailModal(true);
    setActiveTab(0);
  };

  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedDetail(null);
    setActiveTab(0);
  };

  const handleEditStatus = (item) => {
    setEditingRow(item.rowIndex);
    setStatusValue(item.statusPengajuan || "");
  };

  const handleSaveStatus = async (rowIndex) => {
    try {
      await updateStatusPengajuan(rowIndex, statusValue);
      setEditingRow(null);
      setStatusValue("");
      loadData();
    } catch (err) {
      alert("Gagal update status: " + err.message);
    }
  };

  const handleCancelEdit = () => {
    setEditingRow(null);
    setStatusValue("");
  };

  // Stats calculation
  const totalPengajuan = filteredData.length;
  const adaRevisi = filteredData.filter(
    (item) => item.persetujuanDataIjazah !== "Tidak Ada Revisi"
  ).length;
  const menungguReview = filteredData.filter(
    (item) =>
      !item.statusPengajuan ||
      item.statusPengajuan.toLowerCase().includes("menunggu")
  ).length;
  const disetujui = filteredData.filter(
    (item) =>
      item.statusPengajuan?.toLowerCase().includes("disetujui") ||
      item.statusPengajuan?.toLowerCase().includes("selesai")
  ).length;

  if (showForm) {
    return (
      <PengajuanForm
        initialData={editingItem}
        mahasiswaInfo={mahasiswaInfo}
        onCancel={handleCloseForm}
        onSuccess={handleFormSuccess}
      />
    );
  }

  // Tampilan khusus untuk mahasiswa
  if (isMahasiswa) {
    // Jika belum ada data mahasiswa
    if (!mahasiswaInfo) {
      return (
        <Box
          sx={{ bgcolor: "grey.50", minHeight: "100vh", pb: { xs: 3, sm: 4 } }}
        >
          <AppBar position="static" color="primary" elevation={0}>
            <Toolbar sx={{ gap: 2 }}>
              <Box sx={{ flexGrow: 1 }}>
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 700,
                    fontSize: { xs: "1.25rem", sm: "1.5rem" },
                    mb: 0.5,
                  }}
                >
                  Dokumen Akademik Saya
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Preview Ijazah dan Transkrip Nilai
                </Typography>
              </Box>
              <IconButton
                onClick={loadData}
                disabled={loading}
                sx={{ color: "white" }}
              >
                <RefreshIcon />
              </IconButton>
            </Toolbar>
          </AppBar>

          <Container maxWidth="md" sx={{ mt: { xs: 4, sm: 6 } }}>
            {loading ? (
              <Card elevation={3} sx={{ textAlign: "center", py: 8 }}>
                <CardContent>
                  <Typography variant="h6">Memuat data...</Typography>
                </CardContent>
              </Card>
            ) : (
              <Card elevation={3} sx={{ textAlign: "center", py: 8 }}>
                <CardContent>
                  <Typography variant="h1" sx={{ fontSize: "4rem", mb: 2 }}>
                    📄
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                    Data Tidak Ditemukan
                  </Typography>
                  <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                  >
                    Data ijazah Anda belum terdaftar dalam sistem.
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 4 }}
                  >
                    Email: {user?.email}
                  </Typography>
                  <Button
                    variant="outlined"
                    onClick={loadData}
                    startIcon={<RefreshIcon />}
                  >
                    Muat Ulang
                  </Button>
                </CardContent>
              </Card>
            )}
          </Container>
        </Box>
      );
    }

    // Jika ada data mahasiswa
    return (
      <Box
        sx={{ bgcolor: "grey.50", minHeight: "100vh", pb: { xs: 3, sm: 4 } }}
      >
        {/* Header */}
        <AppBar position="static" color="primary" elevation={0}>
          <Toolbar sx={{ gap: 2 }}>
            <Box sx={{ flexGrow: 1 }}>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 700,
                  fontSize: { xs: "1.25rem", sm: "1.5rem" },
                  mb: 0.5,
                }}
              >
                Dokumen Akademik Saya
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  opacity: 0.9,
                  fontSize: { xs: "0.813rem", sm: "0.875rem" },
                }}
              >
                Preview Ijazah dan Transkrip Nilai
              </Typography>
            </Box>
            {pengajuanData ? (
              <Button
                variant="contained"
                color="inherit"
                startIcon={<EditIcon />}
                onClick={() => handleEditPengajuan(pengajuanData)}
                disabled={loading}
                sx={{
                  bgcolor: "rgba(255,255,255,0.2)",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.3)" },
                  fontSize: { xs: "0.813rem", sm: "0.875rem" },
                }}
              >
                Edit Pengajuan
              </Button>
            ) : (
              <Button
                variant="contained"
                color="inherit"
                startIcon={<AddIcon />}
                onClick={handleNewPengajuan}
                disabled={loading}
                sx={{
                  bgcolor: "rgba(255,255,255,0.2)",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.3)" },
                  fontSize: { xs: "0.813rem", sm: "0.875rem" },
                }}
              >
                Ajukan Revisi
              </Button>
            )}
            <IconButton
              onClick={loadData}
              disabled={loading}
              sx={{ color: "white" }}
            >
              <RefreshIcon />
            </IconButton>
          </Toolbar>
        </AppBar>

        <Container
          maxWidth="lg"
          sx={{ mt: { xs: 3, sm: 4 }, px: { xs: 2, sm: 3 } }}
        >
          {/* Error Alert */}
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {/* Profile Card */}
          <Card
            elevation={3}
            sx={{
              mb: 3,
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
            }}
          >
            <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
              <Grid container spacing={3} alignItems="center">
                <Grid item xs={12} md={8}>
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 700,
                      mb: 1,
                      fontSize: { xs: "1.5rem", sm: "2rem" },
                    }}
                  >
                    {mahasiswaInfo.nama}
                  </Typography>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={{ xs: 1, sm: 3 }}
                  >
                    <Box>
                      <Typography
                        variant="body2"
                        sx={{ opacity: 0.9, mb: 0.5 }}
                      >
                        NIM
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {pengajuanData?.nim || mahasiswaInfo.nim}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography
                        variant="body2"
                        sx={{ opacity: 0.9, mb: 0.5 }}
                      >
                        Email
                      </Typography>
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 600,
                          fontSize: { xs: "0.875rem", sm: "1.25rem" },
                        }}
                      >
                        {mahasiswaInfo.email}
                      </Typography>
                    </Box>
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Document Preview Cards */}
          <Card elevation={2} sx={{ mb: 3 }}>
            <Box
              sx={{
                bgcolor: "grey.100",
                p: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                cursor: "pointer",
              }}
              onClick={() => setExpandedDocuments(!expandedDocuments)}
            >
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                📄 Preview Dokumen
              </Typography>
              <IconButton size="small">
                {expandedDocuments ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              </IconButton>
            </Box>
            <Collapse in={expandedDocuments}>
              <Box sx={{ p: 2 }}>
                <Grid container spacing={2}>
                  {/* Ijazah Card */}
                  <Grid item xs={12} md={6} size={6}>
                    <Card
                      elevation={2}
                      sx={{
                        height: "100%",
                        transition: "transform 0.2s, box-shadow 0.2s",
                        "&:hover": {
                          transform: "translateY(-4px)",
                          boxShadow: 6,
                        },
                      }}
                    >
                      <Box
                        sx={{
                          bgcolor: "primary.main",
                          color: "white",
                          p: 2,
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                        }}
                      >
                        <Box
                          sx={{
                            width: 48,
                            height: 48,
                            borderRadius: "50%",
                            bgcolor: "rgba(255,255,255,0.2)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "1.2rem",
                          }}
                        >
                          📄
                        </Box>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            Ijazah
                          </Typography>
                          <Typography variant="body2" sx={{ opacity: 0.9 }}>
                            Dokumen Ijazah Sarjana
                          </Typography>
                        </Box>
                      </Box>
                      <CardContent sx={{ p: 3 }}>
                        {mahasiswaInfo.linkIjazah ? (
                          <>
                            <Box
                              onClick={() =>
                                handleOpenPreview(
                                  "Ijazah",
                                  mahasiswaInfo.linkIjazah
                                )
                              }
                              sx={{
                                width: "100%",
                                height: 300,
                                borderRadius: 2,
                                mb: 2,
                                position: "relative",
                                cursor: "pointer",
                                border: "2px solid",
                                borderColor: "primary.light",
                                overflow: "hidden",
                                bgcolor: "grey.100",
                                transition: "all 0.3s",
                                "&:hover": {
                                  borderColor: "primary.main",
                                  transform: "scale(1.02)",
                                  boxShadow: 4,
                                },
                                "&::after": {
                                  content: '"🔍 Klik untuk preview"',
                                  position: "absolute",
                                  bottom: 0,
                                  left: 0,
                                  right: 0,
                                  bgcolor: "rgba(0,0,0,0.7)",
                                  color: "white",
                                  py: 1,
                                  textAlign: "center",
                                  fontSize: "0.875rem",
                                  opacity: 0,
                                  transition: "opacity 0.3s",
                                },
                                "&:hover::after": {
                                  opacity: 1,
                                },
                              }}
                            >
                              <iframe
                                src={`https://drive.google.com/file/d/${extractFileId(
                                  mahasiswaInfo.linkIjazah
                                )}/preview`}
                                width="100%"
                                height="100%"
                                style={{
                                  border: "none",
                                  pointerEvents: "none",
                                }}
                                title="Thumbnail Ijazah"
                              />
                            </Box>
                            <Button
                              variant="contained"
                              fullWidth
                              href={mahasiswaInfo.linkIjazah}
                              target="_blank"
                              sx={{ py: 1.5, mt: 2 }}
                            >
                              Buka di Google Drive
                            </Button>
                          </>
                        ) : (
                          <Box
                            sx={{
                              textAlign: "center",
                              py: 8,
                              color: "text.secondary",
                            }}
                          >
                            <Typography variant="h6" gutterBottom>
                              Belum Ada Dokumen
                            </Typography>
                            <Typography variant="body2">
                              Dokumen ijazah belum diunggah
                            </Typography>
                          </Box>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>

                  {/* Transkrip Nilai Card */}
                  <Grid item xs={12} md={6} size={6}>
                    <Card
                      elevation={2}
                      sx={{
                        height: "100%",
                        transition: "transform 0.2s, box-shadow 0.2s",
                        "&:hover": {
                          transform: "translateY(-4px)",
                          boxShadow: 6,
                        },
                      }}
                    >
                      <Box
                        sx={{
                          bgcolor: "success.main",
                          color: "white",
                          p: 2,
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                        }}
                      >
                        <Box
                          sx={{
                            width: 48,
                            height: 48,
                            borderRadius: "50%",
                            bgcolor: "rgba(255,255,255,0.2)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "1.2rem",
                          }}
                        >
                          📊
                        </Box>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            Transkrip Nilai
                          </Typography>
                          <Typography variant="body2" sx={{ opacity: 0.9 }}>
                            Dokumen Transkrip Akademik
                          </Typography>
                        </Box>
                      </Box>
                      <CardContent sx={{ p: 3 }}>
                        {mahasiswaInfo.linkTn ? (
                          <>
                            <Box
                              onClick={() =>
                                handleOpenPreview(
                                  "Transkrip Nilai",
                                  mahasiswaInfo.linkTn
                                )
                              }
                              sx={{
                                width: "100%",
                                height: 300,
                                borderRadius: 2,
                                mb: 2,
                                position: "relative",
                                cursor: "pointer",
                                border: "2px solid",
                                borderColor: "success.light",
                                overflow: "hidden",
                                bgcolor: "grey.100",
                                transition: "all 0.3s",
                                "&:hover": {
                                  borderColor: "success.main",
                                  transform: "scale(1.02)",
                                  boxShadow: 4,
                                },
                                "&::after": {
                                  content: '"🔍 Klik untuk preview"',
                                  position: "absolute",
                                  bottom: 0,
                                  left: 0,
                                  right: 0,
                                  bgcolor: "rgba(0,0,0,0.7)",
                                  color: "white",
                                  py: 1,
                                  textAlign: "center",
                                  fontSize: "0.875rem",
                                  opacity: 0,
                                  transition: "opacity 0.3s",
                                },
                                "&:hover::after": {
                                  opacity: 1,
                                },
                              }}
                            >
                              <iframe
                                src={`https://drive.google.com/file/d/${extractFileId(
                                  mahasiswaInfo.linkTn
                                )}/preview`}
                                width="100%"
                                height="100%"
                                style={{
                                  border: "none",
                                  pointerEvents: "none",
                                }}
                                title="Thumbnail Transkrip"
                              />
                            </Box>
                            <Button
                              variant="contained"
                              fullWidth
                              color="success"
                              href={mahasiswaInfo.linkTn}
                              target="_blank"
                              sx={{ py: 1.5, mt: 2 }}
                            >
                              Buka di Google Drive
                            </Button>
                          </>
                        ) : (
                          <Box
                            sx={{
                              textAlign: "center",
                              py: 8,
                              color: "text.secondary",
                            }}
                          >
                            <Typography variant="h6" gutterBottom>
                              Belum Ada Dokumen
                            </Typography>
                            <Typography variant="body2">
                              Dokumen transkrip nilai belum diunggah
                            </Typography>
                          </Box>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </Box>
            </Collapse>
          </Card>

          {/* Pengajuan Revisi Card */}
          {pengajuanData && (
            <Card elevation={2} sx={{ mt: 3 }}>
              <Box
                sx={{
                  bgcolor: "info.main",
                  color: "white",
                  p: 2,
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  cursor: "pointer",
                }}
                onClick={() => setExpandedPengajuan(!expandedPengajuan)}
              >
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    bgcolor: "rgba(255,255,255,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.5rem",
                  }}
                >
                  📋
                </Box>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Pengajuan Revisi
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Detail Pengajuan Revisi Dokumen
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Button
                    variant="contained"
                    color="inherit"
                    size="small"
                    startIcon={<EditIcon />}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditPengajuan(pengajuanData);
                    }}
                    sx={{
                      bgcolor: "rgba(255,255,255,0.2)",
                      "&:hover": { bgcolor: "rgba(255,255,255,0.3)" },
                    }}
                  >
                    Edit
                  </Button>
                  <IconButton size="small" sx={{ color: "white" }}>
                    {expandedPengajuan ? (
                      <ExpandLessIcon />
                    ) : (
                      <ExpandMoreIcon />
                    )}
                  </IconButton>
                </Stack>
              </Box>
              <Collapse in={expandedPengajuan}>
                <CardContent sx={{ p: 3 }}>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                      >
                        Detail Revisi yang Diajukan
                      </Typography>
                      <Typography variant="body1" sx={{ mb: 2 }}>
                        {pengajuanData.detailRevisi || "-"}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                      >
                        Status
                      </Typography>
                      <Chip
                        label={
                          pengajuanData.statusPengajuan || "Belum Diproses"
                        }
                        color={
                          pengajuanData.statusPengajuan
                            ?.toLowerCase()
                            .includes("disetujui")
                            ? "success"
                            : pengajuanData.statusPengajuan
                                ?.toLowerCase()
                                .includes("ditolak")
                            ? "error"
                            : "warning"
                        }
                        sx={{ mb: 2 }}
                      />
                    </Grid>
                    {pengajuanData.persetujuanDataIjazah &&
                      pengajuanData.persetujuanDataIjazah !==
                        "Tidak Ada Revisi" && (
                        <Grid item xs={12}>
                          <Alert severity="warning">
                            <Typography
                              variant="subtitle2"
                              sx={{ fontWeight: 600, mb: 0.5 }}
                            >
                              Catatan dari Admin
                            </Typography>
                            <Typography variant="body2">
                              {pengajuanData.persetujuanDataIjazah}
                            </Typography>
                          </Alert>
                        </Grid>
                      )}
                    {pengajuanData.berkasPendukung && (
                      <Grid item xs={12}>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          gutterBottom
                        >
                          Berkas Pendukung
                        </Typography>
                        <Button
                          variant="outlined"
                          size="small"
                          href={pengajuanData.berkasPendukung}
                          target="_blank"
                          startIcon={<VisibilityIcon />}
                        >
                          Lihat Berkas
                        </Button>
                      </Grid>
                    )}
                  </Grid>
                </CardContent>
              </Collapse>
            </Card>
          )}

          {/* CTA Card if no pengajuan */}
          {!pengajuanData && (
            <Card elevation={2} sx={{ mt: 3, bgcolor: "grey.50" }}>
              <CardContent sx={{ textAlign: "center", py: 6 }}>
                <Typography variant="h2" sx={{ fontSize: "3rem", mb: 2 }}>
                  📝
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                  Belum Ada Pengajuan Revisi
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 3 }}
                >
                  Jika ada kesalahan pada dokumen ijazah atau transkrip nilai,
                  Anda dapat mengajukan revisi.
                </Typography>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<AddIcon />}
                  onClick={handleNewPengajuan}
                  sx={{ px: 4, py: 1.5 }}
                >
                  Ajukan Revisi Sekarang
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Preview Modal for Documents */}
          <Dialog
            open={previewModal.open}
            onClose={handleClosePreview}
            maxWidth="lg"
            fullWidth
            fullScreen={window.innerWidth < 900}
            PaperProps={{
              sx: {
                height: window.innerWidth < 900 ? "100%" : "90vh",
              },
            }}
          >
            <DialogTitle>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Preview {previewModal.title}
                </Typography>
                <IconButton onClick={handleClosePreview} size="small">
                  <CloseIcon />
                </IconButton>
              </Box>
            </DialogTitle>
            <DialogContent
              sx={{
                p: 0,
                height: "100%",
                bgcolor: "white",
                mt: 0,
                pt: "0 !important",
                position: "relative",
              }}
              dividers
            >
              {previewModal.url ? (
                <iframe
                  src={previewModal.url}
                  width="100%"
                  height="100%"
                  style={{
                    border: "none",
                    minHeight: "70vh",
                    display: "block",
                    backgroundColor: "white",
                  }}
                  title={`Preview ${previewModal.title}`}
                  allow="autoplay"
                />
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: "70vh",
                    bgcolor: "white",
                  }}
                >
                  <CircularProgress />
                </Box>
              )}
            </DialogContent>
            <DialogActions
              sx={{
                justifyContent: "space-between",
                p: 2,
                flexWrap: "wrap",
                gap: 1,
              }}
            >
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
              >
                ⚠️ Tidak bisa melihat preview? File mungkin memerlukan
                permission.
              </Typography>
              <Box sx={{ display: "flex", gap: 1 }}>
                <Button onClick={handleClosePreview}>Tutup</Button>
                <Button
                  variant="contained"
                  href={previewModal.url.replace("/preview", "/view")}
                  target="_blank"
                  startIcon={<VisibilityIcon />}
                >
                  Buka di Google Drive
                </Button>
              </Box>
            </DialogActions>
          </Dialog>
        </Container>
      </Box>
    );
  }

  // Admin view with table
  return (
    <Box sx={{ bgcolor: "grey.50", minHeight: "100vh", pb: { xs: 2, sm: 4 } }}>
      {/* Header */}
      <AppBar position="static" color="default">
        <Toolbar
          sx={{ flexWrap: { xs: "wrap", sm: "nowrap" }, gap: { xs: 1, sm: 0 } }}
        >
          <Typography
            variant="h6"
            sx={{
              flexGrow: 1,
              fontWeight: 600,
              fontSize: { xs: "1rem", sm: "1.25rem" },
              minWidth: { xs: "100%", sm: "auto" },
            }}
          >
            Kelola Konfirmasi Ijazah
          </Typography>
          <IconButton
            onClick={loadData}
            disabled={loading}
            sx={{ ml: { xs: 0, sm: 1 } }}
          >
            <RefreshIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container
        maxWidth="xl"
        sx={{ mt: { xs: 2, sm: 3 }, px: { xs: 1, sm: 2, md: 3 } }}
      >
        {/* Error Alert */}
        {error && (
          <Alert
            severity="error"
            sx={{
              mb: { xs: 2, sm: 3 },
              fontSize: { xs: "0.813rem", sm: "0.875rem" },
            }}
          >
            {error}
          </Alert>
        )}

        {/* Stats Cards - Only for Admin */}
        {isAdmin && (
          <Grid
            container
            spacing={{ xs: 1.5, sm: 2 }}
            sx={{ mb: { xs: 2, sm: 3 } }}
          >
            <Grid item xs={6} sm={6} md={3}>
              <Card>
                <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                  <Stack
                    direction="row"
                    spacing={{ xs: 1, sm: 2 }}
                    alignItems="center"
                  >
                    <Box
                      sx={{
                        width: { xs: 36, sm: 48 },
                        height: { xs: 36, sm: 48 },
                        borderRadius: "50%",
                        bgcolor: "primary.lighter",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{ fontSize: { xs: "1rem", sm: "1.25rem" } }}
                      >
                        📋
                      </Typography>
                    </Box>
                    <Box>
                      <Typography
                        variant="h4"
                        fontWeight={700}
                        sx={{ fontSize: { xs: "1.5rem", sm: "2rem" } }}
                      >
                        {totalPengajuan}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
                      >
                        Total Pengajuan
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={6} sm={6} md={3}>
              <Card>
                <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                  <Stack
                    direction="row"
                    spacing={{ xs: 1, sm: 2 }}
                    alignItems="center"
                  >
                    <Box
                      sx={{
                        width: { xs: 36, sm: 48 },
                        height: { xs: 36, sm: 48 },
                        borderRadius: "50%",
                        bgcolor: "warning.lighter",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{ fontSize: { xs: "1rem", sm: "1.25rem" } }}
                      >
                        ⚠️
                      </Typography>
                    </Box>
                    <Box>
                      <Typography
                        variant="h4"
                        fontWeight={700}
                        sx={{ fontSize: { xs: "1.5rem", sm: "2rem" } }}
                      >
                        {adaRevisi}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
                      >
                        Ada Revisi
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={6} sm={6} md={3}>
              <Card>
                <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                  <Stack
                    direction="row"
                    spacing={{ xs: 1, sm: 2 }}
                    alignItems="center"
                  >
                    <Box
                      sx={{
                        width: { xs: 36, sm: 48 },
                        height: { xs: 36, sm: 48 },
                        borderRadius: "50%",
                        bgcolor: "info.lighter",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{ fontSize: { xs: "1rem", sm: "1.25rem" } }}
                      >
                        ⏳
                      </Typography>
                    </Box>
                    <Box>
                      <Typography
                        variant="h4"
                        fontWeight={700}
                        sx={{ fontSize: { xs: "1.5rem", sm: "2rem" } }}
                      >
                        {menungguReview}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
                      >
                        Menunggu Review
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={6} sm={6} md={3}>
              <Card>
                <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                  <Stack
                    direction="row"
                    spacing={{ xs: 1, sm: 2 }}
                    alignItems="center"
                  >
                    <Box
                      sx={{
                        width: { xs: 36, sm: 48 },
                        height: { xs: 36, sm: 48 },
                        borderRadius: "50%",
                        bgcolor: "success.lighter",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{ fontSize: { xs: "1rem", sm: "1.25rem" } }}
                      >
                        ✅
                      </Typography>
                    </Box>
                    <Box>
                      <Typography
                        variant="h4"
                        fontWeight={700}
                        sx={{ fontSize: { xs: "1.5rem", sm: "2rem" } }}
                      >
                        {disetujui}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
                      >
                        Disetujui
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {/* Search Bar - Only for Admin */}
        {isAdmin && (
          <Paper sx={{ p: { xs: 1.5, sm: 2 }, mb: { xs: 2, sm: 3 } }}>
            <TextField
              fullWidth
              placeholder="Cari NIM, Nama, Email, atau WhatsApp..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              size="small"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiInputBase-input": {
                  fontSize: { xs: "0.875rem", sm: "1rem" },
                },
              }}
            />
          </Paper>
        )}

        {/* Table */}
        <Paper sx={{ overflowX: "auto" }}>
          <TableContainer>
            <Table
              sx={{
                tableLayout: { xs: "auto", md: "fixed" },
                width: "100%",
                minWidth: { xs: "800px", md: "100%" },
              }}
            >
              <TableHead>
                <TableRow>
                  <TableCell
                    sx={{
                      width: { xs: "auto", md: "60px" },
                      fontSize: { xs: "0.813rem", sm: "0.875rem" },
                    }}
                  >
                    No
                  </TableCell>
                  <TableCell
                    sx={{
                      width: { xs: "auto", md: "120px" },
                      fontSize: { xs: "0.813rem", sm: "0.875rem" },
                    }}
                  >
                    NIM
                  </TableCell>
                  <TableCell
                    sx={{
                      width: { xs: "auto", md: "180px" },
                      fontSize: { xs: "0.813rem", sm: "0.875rem" },
                    }}
                  >
                    Nama
                  </TableCell>
                  <TableCell
                    sx={{
                      width: { xs: "auto", md: "200px" },
                      fontSize: { xs: "0.813rem", sm: "0.875rem" },
                    }}
                  >
                    Email
                  </TableCell>
                  <TableCell
                    sx={{
                      width: { xs: "auto", md: "120px" },
                      fontSize: { xs: "0.813rem", sm: "0.875rem" },
                    }}
                  >
                    WhatsApp
                  </TableCell>
                  <TableCell
                    sx={{
                      width: { xs: "auto", md: "150px" },
                      fontSize: { xs: "0.813rem", sm: "0.875rem" },
                    }}
                  >
                    Status
                  </TableCell>
                  <TableCell
                    sx={{
                      width: { xs: "auto", md: "200px" },
                      fontSize: { xs: "0.813rem", sm: "0.875rem" },
                    }}
                  >
                    Aksi
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      <Typography color="text.secondary">
                        {loading ? "Memuat data..." : "Tidak ada data"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredData
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((item, index) => (
                      <TableRow key={index} hover>
                        <TableCell
                          sx={{ fontSize: { xs: "0.813rem", sm: "0.875rem" } }}
                        >
                          {page * rowsPerPage + index + 1}
                        </TableCell>
                        <TableCell
                          sx={{
                            whiteSpace: "normal",
                            wordWrap: "break-word",
                            fontSize: { xs: "0.813rem", sm: "0.875rem" },
                          }}
                        >
                          {item.nim}
                        </TableCell>
                        <TableCell
                          sx={{
                            whiteSpace: "normal",
                            wordWrap: "break-word",
                            fontSize: { xs: "0.813rem", sm: "0.875rem" },
                          }}
                        >
                          {item.nama}
                        </TableCell>
                        <TableCell
                          sx={{
                            whiteSpace: "normal",
                            wordWrap: "break-word",
                            fontSize: { xs: "0.813rem", sm: "0.875rem" },
                          }}
                        >
                          {item.emailAddress}
                        </TableCell>
                        <TableCell
                          sx={{
                            whiteSpace: "normal",
                            wordWrap: "break-word",
                            fontSize: { xs: "0.813rem", sm: "0.875rem" },
                          }}
                        >
                          {item.nomorWa}
                        </TableCell>
                        <TableCell
                          sx={{ fontSize: { xs: "0.813rem", sm: "0.875rem" } }}
                        >
                          {editingRow === item.rowIndex ? (
                            <Stack
                              direction="row"
                              spacing={1}
                              alignItems="center"
                            >
                              <TextField
                                size="small"
                                value={statusValue}
                                onChange={(e) => setStatusValue(e.target.value)}
                                sx={{ width: "120px" }}
                              />
                              <Button
                                size="small"
                                onClick={() => handleSaveStatus(item.rowIndex)}
                              >
                                Save
                              </Button>
                              <Button size="small" onClick={handleCancelEdit}>
                                Cancel
                              </Button>
                            </Stack>
                          ) : (
                            <Chip
                              label={item.statusPengajuan || "Belum Diproses"}
                              size="small"
                              color={
                                item.statusPengajuan
                                  ?.toLowerCase()
                                  .includes("disetujui")
                                  ? "success"
                                  : item.statusPengajuan
                                      ?.toLowerCase()
                                      .includes("ditolak")
                                  ? "error"
                                  : "warning"
                              }
                              onClick={() => handleEditStatus(item)}
                              sx={{ cursor: "pointer" }}
                            />
                          )}
                        </TableCell>
                        <TableCell>
                          <Stack
                            direction={{ xs: "column", sm: "row" }}
                            spacing={1}
                          >
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={
                                <VisibilityIcon
                                  sx={{
                                    display: { xs: "none", sm: "inline-flex" },
                                  }}
                                />
                              }
                              onClick={() => handleViewDetail(item)}
                              sx={{
                                fontSize: { xs: "0.75rem", sm: "0.813rem" },
                              }}
                            >
                              Detail
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              color="secondary"
                              startIcon={
                                <EditIcon
                                  sx={{
                                    display: { xs: "none", sm: "inline-flex" },
                                  }}
                                />
                              }
                              onClick={() => handleEditPengajuan(item)}
                              sx={{
                                fontSize: { xs: "0.75rem", sm: "0.813rem" },
                              }}
                            >
                              Edit
                            </Button>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={filteredData.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25, 50]}
            labelRowsPerPage="Baris per halaman:"
            sx={{
              ".MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows":
                {
                  fontSize: { xs: "0.813rem", sm: "0.875rem" },
                },
            }}
          />
        </Paper>
      </Container>

      {/* Detail Modal for Admin */}
      {selectedDetail && (
        <Dialog
          open={showDetailModal}
          onClose={handleCloseDetailModal}
          maxWidth="md"
          fullWidth
          fullScreen={window.innerWidth < 600}
          PaperProps={{
            sx: {
              height: { xs: "100vh", sm: "90vh" },
              maxHeight: { xs: "100vh", sm: 900 },
            },
          }}
        >
          <DialogTitle sx={{ p: { xs: 2, sm: 3 } }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={1}
            >
              <Box>
                <Typography
                  variant="h6"
                  fontWeight={600}
                  sx={{ fontSize: { xs: "1.125rem", sm: "1.25rem" } }}
                >
                  {selectedDetail.nama}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontSize: { xs: "0.813rem", sm: "0.875rem" } }}
                >
                  NIM: {selectedDetail.nim} | {selectedDetail.emailAddress}
                </Typography>
              </Box>
              <IconButton onClick={handleCloseDetailModal} size="small">
                <CloseIcon />
              </IconButton>
            </Stack>
          </DialogTitle>

          <Tabs
            value={activeTab}
            onChange={(e, newValue) => setActiveTab(newValue)}
            sx={{
              borderBottom: 1,
              borderColor: "divider",
              px: { xs: 2, sm: 3 },
            }}
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab
              icon={<Typography>📄</Typography>}
              label="Ijazah"
              iconPosition="start"
              sx={{ fontSize: { xs: "0.813rem", sm: "0.875rem" } }}
            />
            <Tab
              icon={<Typography>📋</Typography>}
              label="Transkrip Nilai"
              iconPosition="start"
              sx={{ fontSize: { xs: "0.813rem", sm: "0.875rem" } }}
            />
          </Tabs>

          <DialogContent sx={{ p: 0, bgcolor: "white" }}>
            {activeTab === 0 && selectedDetail.linkDriveIjazah && (
              <Box
                sx={{
                  width: "100%",
                  height: { xs: "60vh", sm: "70vh" },
                  bgcolor: "white",
                  borderRadius: 1,
                  overflow: "hidden",
                  border: "1px solid",
                  borderColor: "divider",
                }}
              >
                <iframe
                  src={`https://drive.google.com/file/d/${extractFileId(
                    selectedDetail.linkDriveIjazah
                  )}/preview`}
                  width="100%"
                  height="100%"
                  style={{
                    border: "none",
                    display: "block",
                    backgroundColor: "white",
                  }}
                  title="Preview Ijazah Admin"
                  allow="autoplay"
                />
              </Box>
            )}

            {activeTab === 1 && selectedDetail.linkDriveTranskrip && (
              <Box
                sx={{
                  width: "100%",
                  height: { xs: "60vh", sm: "70vh" },
                  bgcolor: "white",
                  borderRadius: 1,
                  overflow: "hidden",
                  border: "1px solid",
                  borderColor: "divider",
                }}
              >
                <iframe
                  src={`https://drive.google.com/file/d/${extractFileId(
                    selectedDetail.linkDriveTranskrip
                  )}/preview`}
                  width="100%"
                  height="100%"
                  style={{
                    border: "none",
                    display: "block",
                    backgroundColor: "white",
                  }}
                  title="Preview Transkrip Admin"
                  allow="autoplay"
                />
              </Box>
            )}

            {activeTab === 0 && !selectedDetail.linkDriveIjazah && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: "60vh",
                }}
              >
                <Typography variant="body1" color="text.secondary">
                  Dokumen Ijazah tidak tersedia
                </Typography>
              </Box>
            )}

            {activeTab === 1 && !selectedDetail.linkDriveTranskrip && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: "60vh",
                }}
              >
                <Typography variant="body1" color="text.secondary">
                  Dokumen Transkrip tidak tersedia
                </Typography>
              </Box>
            )}
          </DialogContent>

          <DialogActions sx={{ p: { xs: 2, sm: 3 } }}>
            <Button
              onClick={handleCloseDetailModal}
              sx={{ fontSize: { xs: "0.813rem", sm: "0.875rem" } }}
            >
              Tutup
            </Button>
            <Button
              variant="contained"
              href={
                activeTab === 0
                  ? selectedDetail.linkDriveIjazah
                  : selectedDetail.linkDriveTranskrip
              }
              target="_blank"
              sx={{ fontSize: { xs: "0.813rem", sm: "0.875rem" } }}
            >
              Buka di Google Drive
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
}

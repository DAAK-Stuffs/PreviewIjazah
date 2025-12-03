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
  MenuItem,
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
  Snackbar,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CloseIcon from "@mui/icons-material/Close";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import DescriptionIcon from "@mui/icons-material/Description";
import AssignmentIcon from "@mui/icons-material/Assignment";
import { useAuth } from "../contexts/AuthContext";
import {
  fetchKonfirmasiData,
  updateStatusPengajuan,
  updateStatusToSelesai,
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

  // Status value state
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
  const [tabValue, setTabValue] = useState(0);

  // Konfirmasi dialog state
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [pendingSelesaiNim, setPendingSelesaiNim] = useState(null);

  // Toast/Snackbar state
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastSeverity, setToastSeverity] = useState("info");

  // Filter konfirmasi state
  const [konfirmasiFilter, setKonfirmasiFilter] = useState(""); // "", "ada-revisi", "tidak-ada-revisi", "belum-dikonfirmasi"

  // Filter status state
  const [statusFilter, setStatusFilter] = useState(""); // "", "Sedang diproses", "Ada catatan", "Selesai"

  // Status edit dialog state
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedItemForStatus, setSelectedItemForStatus] = useState(null);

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

  /**
   * Get status badge color based on statusDAAK value
   * "Sedang diproses" -> warning (yellow)
   * "Ada catatan" -> error (orange)
   * "Selesai" -> success (green)
   */
  const getStatusColor = (status) => {
    switch (status) {
      case "Sedang diproses":
        return "warning";
      case "Ada catatan":
        return "error";
      case "Selesai":
        return "success";
      default:
        return "default";
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    handleSearch();
  }, [searchTerm, data, konfirmasiFilter, statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);

      if (isMahasiswa && user?.email) {
        // Load data mahasiswa dari endpoint utama (ijazah & transkrip)
        // OPTIMASI: Hanya fetch data user yang login, bukan semua mahasiswa
        try {
          const mahasiswaListData = await fetchMahasiswaData();
          const mahasiswaData = mahasiswaListData.find((m) => m.email === user.email);
          setMahasiswaInfo(mahasiswaData || null);
        } catch (err) {
          // Jika fetch ijazah/transkrip gagal, continue dengan konfirmasi data saja
          console.warn("Failed to load ijazah data:", err.message);
          setMahasiswaInfo(null);
        }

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
    let filtered = data;

    // Filter berdasarkan search term (hanya NIM atau Nama)
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter((item) => {
        return (
          item.nim?.toLowerCase().includes(search) ||
          item.nama?.toLowerCase().includes(search)
        );
      });
    }

    // Filter berdasarkan konfirmasi
    if (konfirmasiFilter) {
      filtered = filtered.filter((item) => {
        if (konfirmasiFilter === "ada-revisi") {
          return item.persetujuanDataIjazah && item.persetujuanDataIjazah !== "Tidak Ada Revisi";
        } else if (konfirmasiFilter === "tidak-ada-revisi") {
          return item.persetujuanDataIjazah === "Tidak Ada Revisi";
        } else if (konfirmasiFilter === "belum-dikonfirmasi") {
          return !item.persetujuanDataIjazah;
        }
        return true;
      });
    }

    // Filter berdasarkan status
    if (statusFilter) {
      filtered = filtered.filter((item) => {
        return item.statusDAAK === statusFilter;
      });
    }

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
      isNew: true, // Flag untuk membedakan new vs edit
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

  const showToast = (message, severity = "info") => {
    setToastMessage(message);
    setToastSeverity(severity);
    setToastOpen(true);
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
    setSelectedItemForStatus(item);
    setStatusValue(item.statusDAAK || "");
    setStatusDialogOpen(true);
  };

  const handleSaveStatus = async () => {
    try {
      await updateStatusPengajuan(selectedItemForStatus.nim, statusValue);
      setStatusDialogOpen(false);
      setSelectedItemForStatus(null);
      setStatusValue("");
      loadData();
    } catch (err) {
      alert("Gagal update status: " + err.message);
    }
  };

  const handleCloseStatusDialog = () => {
    setStatusDialogOpen(false);
    setSelectedItemForStatus(null);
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
            ) : null}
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
          sx={{ mt: { xs: 1, sm: 1.5, md: 2 }, px: { xs: 1, sm: 2, md: 3 }, pb: { xs: 2, sm: 3 } }}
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
            <CardContent sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
              <Grid container spacing={{ xs: 2, sm: 3 }} alignItems="center">
                <Grid item xs={12} md={8}>
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 700,
                      mb: 2,
                      fontSize: { xs: "1.25rem", sm: "1.75rem", md: "2rem" },
                    }}
                  >
                    {mahasiswaInfo.nama}
                  </Typography>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={{ xs: 1.5, sm: 3 }}
                  >
                    <Box>
                      <Typography
                        variant="body2"
                        sx={{ opacity: 0.9, mb: 0.5, fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
                      >
                        NIM
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: "1rem", sm: "1.25rem" } }}>
                        {pengajuanData?.nim || mahasiswaInfo.nim}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography
                        variant="body2"
                        sx={{ opacity: 0.9, mb: 0.5, fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
                      >
                        Email
                      </Typography>
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 600,
                          fontSize: { xs: "0.813rem", sm: "1.25rem" },
                          wordBreak: "break-word"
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

          {/* Tabbed Section: Preview Dokumen & Pengajuan Revisi */}
          <Card elevation={2} sx={{ mb: 3 }}>
            <Box sx={{ borderBottom: 1, borderColor: "divider", bgcolor: "#f5f5f5" }}>
              <Tabs
                value={tabValue}
                onChange={(e, newValue) => setTabValue(newValue)}
                sx={{
                  bgcolor: "#f5f5f5",
                  "& .MuiTab-root": {
                    fontSize: { xs: "0.875rem", sm: "1rem" },
                    fontWeight: 500,
                    color: "text.secondary",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      bgcolor: "#e8e8e8",
                      color: "primary.main",
                    },
                  },
                  "& .MuiTab-root.Mui-selected": {
                    bgcolor: "white",
                    color: "primary.main",
                    fontWeight: 600,
                  },
                  "& .MuiTabs-indicator": {
                    backgroundColor: "primary.main",
                    height: 3,
                  },
                }}
              >
                <Tab label="📄 Preview Dokumen" icon={<DescriptionIcon />} iconPosition="start" />
                <Tab label="📋 Pengajuan Revisi" icon={<AssignmentIcon />} iconPosition="start" />
              </Tabs>
            </Box>

            {/* Tab 1: Preview Dokumen */}
            {tabValue === 0 && (
              <Box sx={{ p: { xs: 1.5, sm: 2, md: 3 }, bgcolor: "#f8f9ff", minHeight: "400px" }}>
                <Grid container spacing={{ xs: 1.5, sm: 2, md: 2.5 }}>
                  {/* Ijazah Card */}
                  <Grid item xs={12} sm={6} md={6} size={6}>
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
                          p: { xs: 1.5, sm: 2 },
                          display: "flex",
                          alignItems: "center",
                          gap: { xs: 1, sm: 2 },
                        }}
                      >
                        <Box
                          sx={{
                            width: { xs: 40, sm: 48 },
                            height: { xs: 40, sm: 48 },
                            borderRadius: "50%",
                            bgcolor: "rgba(255,255,255,0.2)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: { xs: "1rem", sm: "1.2rem" },
                            flexShrink: 0,
                          }}
                        >
                          📄
                        </Box>
                        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: "0.938rem", sm: "1.1rem" } }}>
                            Ijazah
                          </Typography>
                          <Typography variant="body2" sx={{ opacity: 0.9, fontSize: { xs: "0.75rem", sm: "0.813rem" } }}>
                            Dokumen Ijazah Akademik
                          </Typography>
                        </Box>
                      </Box>
                      <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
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
                                height: { xs: 140, sm: 200, md: 300 },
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
                                  py: { xs: 0.5, sm: 1 },
                                  textAlign: "center",
                                  fontSize: { xs: "0.75rem", sm: "0.875rem" },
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
                              sx={{ py: { xs: 1, sm: 1.5 }, mt: 2, fontSize: { xs: "0.813rem", sm: "0.875rem" } }}
                            >
                              Buka di Google Drive
                            </Button>
                          </>
                        ) : (
                          <Box
                            sx={{
                              textAlign: "center",
                              py: { xs: 4, sm: 6, md: 8 },
                              color: "text.secondary",
                            }}
                          >
                            <Typography variant="h6" gutterBottom sx={{ fontSize: { xs: "1rem", sm: "1.1rem" } }}>
                              Belum Ada Dokumen
                            </Typography>
                            <Typography variant="body2" sx={{ fontSize: { xs: "0.813rem", sm: "0.875rem" } }}>
                              Dokumen ijazah belum diunggah
                            </Typography>
                          </Box>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>

                  {/* Transkrip Nilai Card */}
                  <Grid item xs={12} sm={6} md={6} size={6}>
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
                          p: { xs: 1.5, sm: 2 },
                          display: "flex",
                          alignItems: "center",
                          gap: { xs: 1, sm: 2 },
                        }}
                      >
                        <Box
                          sx={{
                            width: { xs: 40, sm: 48 },
                            height: { xs: 40, sm: 48 },
                            borderRadius: "50%",
                            bgcolor: "rgba(255,255,255,0.2)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: { xs: "1rem", sm: "1.2rem" },
                            flexShrink: 0,
                          }}
                        >
                          📊
                        </Box>
                        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: "0.938rem", sm: "1.1rem" } }}>
                            Transkrip Nilai
                          </Typography>
                          <Typography variant="body2" sx={{ opacity: 0.9, fontSize: { xs: "0.75rem", sm: "0.813rem" } }}>
                            Dokumen Transkrip Akademik
                          </Typography>
                        </Box>
                      </Box>
                      <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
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
                                height: { xs: 140, sm: 200, md: 300 },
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
                                  py: { xs: 0.5, sm: 1 },
                                  textAlign: "center",
                                  fontSize: { xs: "0.75rem", sm: "0.875rem" },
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
                              sx={{ py: { xs: 1, sm: 1.5 }, mt: 2, fontSize: { xs: "0.813rem", sm: "0.875rem" } }}
                            >
                              Buka di Google Drive
                            </Button>
                          </>
                        ) : (
                          <Box
                            sx={{
                              textAlign: "center",
                              py: { xs: 4, sm: 6, md: 8 },
                              color: "text.secondary",
                            }}
                          >
                            <Typography variant="h6" gutterBottom sx={{ fontSize: { xs: "1rem", sm: "1.1rem" } }}>
                              Belum Ada Dokumen
                            </Typography>
                            <Typography variant="body2" sx={{ fontSize: { xs: "0.813rem", sm: "0.875rem" } }}>
                              Dokumen transkrip nilai belum diunggah
                            </Typography>
                          </Box>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* Tab 2: Pengajuan Revisi */}
            {tabValue === 1 && (
              <Box sx={{ p: { xs: 1.5, sm: 2, md: 3 }, bgcolor: "#f0f8f4", minHeight: "400px" }}>
                {loading ? (
                  <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", py: { xs: 8, sm: 12 }, gap: 2 }}>
                    <CircularProgress size={48} />
                    <Typography variant="body1" color="text.secondary">
                      Memuat data pengajuan...
                    </Typography>
                  </Box>
                ) : pengajuanData ? (
                  <Box>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3, flexWrap: "wrap", gap: 2 }}>
                      <Box>
                        {(pengajuanData?.statusDAAK || pengajuanData?.statusPengajuan) && (
                          <Chip
                            label={pengajuanData.statusDAAK || pengajuanData.statusPengajuan}
                            color={getStatusColor(pengajuanData.statusDAAK || pengajuanData.statusPengajuan)}
                            size="medium"
                            sx={{ fontWeight: 600 }}
                          />
                        )}
                      </Box>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<EditIcon />}
                        onClick={() => handleEditPengajuan(pengajuanData)}
                      >
                        Edit
                      </Button>
                    </Box>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                      <Box>
                        <Typography
                          variant="subtitle1"
                          sx={{ fontWeight: 600, mb: 1, fontSize: { xs: "0.938rem", sm: "1rem" } }}
                        >
                          Detail Revisi yang Diajukan
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{
                            display: "block",
                            p: 1.5,
                            bgcolor: "#f5f5f5",
                            borderRadius: 1,
                            fontSize: { xs: "0.8rem", sm: "0.875rem" },
                            fontStyle: "italic",
                            color: "text.secondary",
                            whiteSpace: "pre-wrap",
                            wordBreak: "break-word",
                            borderLeft: "3px solid",
                            borderLeftColor: "primary.main",
                          }}
                        >
                          {pengajuanData.detailRevisi || "-"}
                        </Typography>
                      </Box>

                      <Box>
                        <Typography
                          variant="subtitle1"
                          sx={{ fontWeight: 600, mb: 1, fontSize: { xs: "0.938rem", sm: "1rem" } }}
                        >
                          Catatan dari DAAK
                        </Typography>
                        {pengajuanData?.statusPengajuan ? (
                          <Typography
                            variant="caption"
                            sx={{
                              display: "block",
                              p: 1.5,
                              bgcolor: "#f5f5f5",
                              borderRadius: 1,
                              fontSize: { xs: "0.8rem", sm: "0.875rem" },
                              fontStyle: "italic",
                              color: "text.secondary",
                              whiteSpace: "pre-wrap",
                              wordBreak: "break-word",
                              borderLeft: "3px solid",
                              borderLeftColor: "info.main",
                            }}
                          >
                            {pengajuanData.statusPengajuan}
                          </Typography>
                        ) : (
                          <Typography
                            variant="caption"
                            sx={{
                              display: "block",
                              p: 1.5,
                              bgcolor: "#f5f5f5",
                              borderRadius: 1,
                              fontSize: { xs: "0.8rem", sm: "0.875rem" },
                              fontStyle: "italic",
                              color: "text.secondary",
                              borderLeft: "3px solid",
                              borderLeftColor: "divider",
                            }}
                          >
                            Belum ada catatan dari DAAK
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </Box>
                ) : (
                <Box
                  sx={{
                    textAlign: "center",
                    py: { xs: 4, sm: 6, md: 8 },
                    color: "text.secondary",
                  }}
                >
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
                </Box>
              )}
              </Box>
            )}
          </Card>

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

        {/* Search Bar & Filter - Only for Admin */}
        {isAdmin && (
          <Paper sx={{ p: { xs: 1.5, sm: 2.5 }, mb: { xs: 2, sm: 3 } }}>
            <Stack spacing={{ xs: 1.5, sm: 1 }} direction={{ xs: "column", sm: "row" }} alignItems={{ xs: "stretch", sm: "center" }}>
              {/* Search Box */}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <TextField
                  fullWidth
                  placeholder="Cari NIM atau Nama..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  size="small"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ fontSize: "1.25rem" }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    "& .MuiInputBase-input": {
                      fontSize: { xs: "0.875rem", sm: "1rem" },
                    },
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 1.5,
                    },
                  }}
                />
              </Box>
              
              {/* Filter Selectbox */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1}
                sx={{ minWidth: { xs: "auto", sm: "450px" }, alignItems: "center" }}
              >
                {/* Konfirmasi Filter */}
                <TextField
                  select
                  size="small"
                  label="Konfirmasi"
                  value={konfirmasiFilter}
                  onChange={(e) => setKonfirmasiFilter(e.target.value)}
                  sx={{
                    flex: 1,
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 1.5,
                    },
                  }}
                >
                  <MenuItem value="">Semua</MenuItem>
                  <MenuItem value="ada-revisi">Ada Revisi</MenuItem>
                  <MenuItem value="tidak-ada-revisi">Tidak Ada Revisi</MenuItem>
                </TextField>

                {/* Status Filter */}
                <TextField
                  select
                  size="small"
                  label="Status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  sx={{
                    flex: 1,
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 1.5,
                    },
                  }}
                >
                  <MenuItem value="">Semua</MenuItem>
                  <MenuItem value="Sedang diproses">Proses pengecekan</MenuItem>
                  <MenuItem value="Ada catatan">Ada catatan</MenuItem>
                  <MenuItem value="Selesai">Selesai</MenuItem>
                </TextField>

                {/* Reset Filter Button */}
                {(searchTerm || konfirmasiFilter || statusFilter) && (
                  <Button
                    variant="outlined"
                    color="error"
                    size="small"
                    onClick={() => {
                      setSearchTerm("");
                      setKonfirmasiFilter("");
                      setStatusFilter("");
                    }}
                    sx={{
                      borderRadius: 1.5,
                      textTransform: "none",
                      fontWeight: 500,
                      minWidth: "auto",
                    }}
                  >
                    Reset
                  </Button>
                )}
              </Stack>
            </Stack>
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
                    Konfirmasi
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{
                      width: { xs: "auto", md: "150px" },
                      fontSize: { xs: "0.813rem", sm: "0.875rem" },
                    }}
                  >
                    Status
                  </TableCell>
                  <TableCell
                    align="center"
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
                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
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
                          sx={{
                            whiteSpace: "normal",
                            wordWrap: "break-word",
                            fontSize: { xs: "0.813rem", sm: "0.875rem" },
                          }}
                        >
                          <Chip
                            label={item.persetujuanDataIjazah || "Belum Dikonfirmasi"}
                            size="small"
                            color={item.persetujuanDataIjazah === "Tidak Ada Revisi" ? "success" : (item.persetujuanDataIjazah ? "warning" : "default")}
                          />
                        </TableCell>
                        <TableCell
                          align="center"
                          sx={{ fontSize: { xs: "0.813rem", sm: "0.875rem" } }}
                        >
                          <Chip
                            label={item.statusDAAK || "-"}
                            size="small"
                            color={getStatusColor(item.statusDAAK)}
                            onClick={() => handleEditStatus(item)}
                            sx={{ cursor: "pointer" }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Stack
                            direction={{ xs: "column", sm: "row" }}
                            spacing={1}
                            justifyContent="center"
                          >
                            <Button
                              variant="contained"
                              color="primary"
                              endIcon={<VisibilityIcon />}
                              onClick={() => handleViewDetail(item)}
                              sx={{
                                borderRadius: "20px",
                                textTransform: "none",
                                fontWeight: 500,
                                px: { xs: 2, sm: 3 },
                                py: { xs: 0.75, sm: 1 },
                                fontSize: { xs: "0.75rem", sm: "0.813rem" },
                              }}
                            >
                              Detail
                            </Button>
                            <Button
                              variant="contained"
                              color="success"
                              endIcon={<CheckCircleIcon />}
                              onClick={() => {
                                setPendingSelesaiNim(item.nim);
                                setConfirmDialogOpen(true);
                              }}
                              sx={{
                                borderRadius: "20px",
                                textTransform: "none",
                                fontWeight: 500,
                                px: { xs: 2, sm: 3 },
                                py: { xs: 0.75, sm: 1 },
                                fontSize: { xs: "0.75rem", sm: "0.813rem" },
                              }}
                            >
                              Selesai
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
              icon={<Typography>✏️</Typography>}
              label="Detail Revisi & Catatan"
              iconPosition="start"
              sx={{ fontSize: { xs: "0.813rem", sm: "0.875rem" } }}
            />
            <Tab
              icon={<Typography>📎</Typography>}
              label="Lampiran"
              iconPosition="start"
              sx={{ fontSize: { xs: "0.813rem", sm: "0.875rem" } }}
            />
          </Tabs>

          <DialogContent sx={{ p: 0, bgcolor: "white" }}>
            {activeTab === 0 && (
              <Box sx={{ p: { xs: 2, sm: 3 }, maxHeight: "60vh", overflowY: "auto" }}>
                <Stack spacing={3}>
                  {/* Detail Revisi */}
                  <Box>
                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: 600, mb: 1, fontSize: { xs: "0.938rem", sm: "1rem" } }}
                    >
                      Detail Revisi dari Mahasiswa
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        p: 2,
                        bgcolor: "#f5f5f5",
                        borderRadius: 1,
                        border: "1px solid",
                        borderColor: "divider",
                        fontSize: { xs: "0.875rem", sm: "0.938rem" },
                        minHeight: "80px",
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-word",
                        color: "text.primary",
                      }}
                    >
                      {selectedDetail.detailRevisi || "-"}
                    </Typography>
                  </Box>

                  {/* Catatan Admin */}
                  <Box>
                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: 600, mb: 1, fontSize: { xs: "0.938rem", sm: "1rem" } }}
                    >
                      Catatan Admin
                    </Typography>
                    <TextField
                      fullWidth
                      multiline
                      rows={4}
                      value={statusValue || selectedDetail.statusPengajuan || ""}
                      onChange={(e) => setStatusValue(e.target.value)}
                      placeholder="Masukkan catatan atau feedback untuk mahasiswa..."
                      variant="outlined"
                      size="small"
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          fontSize: { xs: "0.875rem", sm: "0.938rem" },
                        },
                      }}
                    />
                  </Box>
                </Stack>
              </Box>
            )}

            {activeTab === 1 && (
              <Box sx={{ p: { xs: 2, sm: 3 } }}>
                {selectedDetail.berkasPendukung ? (
                  <Box>
                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: 600, mb: 2, fontSize: { xs: "0.938rem", sm: "1rem" } }}
                    >
                      File Lampiran dari Mahasiswa
                    </Typography>
                    {selectedDetail.berkasPendukung && selectedDetail.berkasPendukung.includes("drive.google.com") ? (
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
                            selectedDetail.berkasPendukung
                          )}/preview`}
                          width="100%"
                          height="100%"
                          style={{
                            border: "none",
                            display: "block",
                            backgroundColor: "white",
                          }}
                          title="Preview Lampiran"
                          allow="autoplay"
                        />
                      </Box>
                    ) : (
                      <Box sx={{ textAlign: "center", py: 4 }}>
                        <Typography variant="body2" color="text.secondary">
                          File lampiran tidak bisa di-preview. 
                          <br />
                          <Button href={selectedDetail.berkasPendukung} target="_blank" sx={{ mt: 1 }}>
                            Buka di Google Drive
                          </Button>
                        </Typography>
                      </Box>
                    )}
                  </Box>
                ) : (
                  <Box sx={{ textAlign: "center", py: 4 }}>
                    <Typography variant="body2" color="text.secondary">
                      Tidak ada file lampiran
                    </Typography>
                  </Box>
                )}
              </Box>
            )}
          </DialogContent>

          <DialogActions sx={{ p: { xs: 2, sm: 3 }, display: "flex", gap: 1 }}>
            {activeTab === 0 && (
              <>
                <Button
                  variant="contained"
                  color="success"
                  startIcon={<CheckCircleIcon />}
                  onClick={async () => {
                    try {
                      if (!statusValue.trim()) {
                        showToast("Catatan tidak boleh kosong", "warning");
                        return;
                      }
                      // Save catatan admin dan set status to "Ada catatan"
                      await updateStatusPengajuan(selectedDetail.nim, statusValue);
                      
                      setShowDetailModal(false);
                      setStatusValue("");
                      loadData();
                      showToast("Catatan berhasil dikirim", "success");
                    } catch (error) {
                      showToast("Error: " + error.message, "error");
                    }
                  }}
                  sx={{ fontSize: { xs: "0.813rem", sm: "0.875rem" } }}
                >
                  Kirim Catatan
                </Button>
                
                <Button
                  variant="contained"
                  onClick={() => {
                    if (!statusValue.trim()) {
                      showToast("Catatan tidak boleh kosong", "warning");
                      return;
                    }
                    setPendingSelesaiNim(selectedDetail.nim);
                    setConfirmDialogOpen(true);
                  }}
                  sx={{ fontSize: { xs: "0.813rem", sm: "0.875rem" } }}
                >
                  Kirim Catatan & Tandai Selesai
                </Button>
              </>
            )}
          </DialogActions>
        </Dialog>
      )}

      {/* Konfirmasi Dialog untuk Kirim Catatan & Tandai Selesai */}
      <Dialog
        open={confirmDialogOpen}
        onClose={() => setConfirmDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 600, fontSize: "1.1rem" }}>
          Konfirmasi Kirim Catatan & Tandai Selesai
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Anda yakin ingin <strong>mengirimen catatan dan menandai pengajuan ini sebagai selesai</strong>?
          </Typography>
          <Box sx={{ mb: 2, p: 2, bgcolor: "#f5f5f5", borderRadius: 1, border: "1px solid", borderColor: "divider" }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, fontSize: "0.875rem" }}>
              Catatan yang akan dikirim:
            </Typography>
            <Typography variant="body2" sx={{ fontSize: "0.813rem", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
              {statusValue || "-"}
            </Typography>
          </Box>
          <Typography variant="body2" color="warning.main" sx={{ mb: 1 }}>
            ⚠️ Mahasiswa tidak akan bisa mengedit pengajuan ini lagi setelah ditandai selesai.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button
            variant="outlined"
            onClick={() => {
              setConfirmDialogOpen(false);
              setPendingSelesaiNim(null);
            }}
          >
            Batal
          </Button>
          <Button
            variant="contained"
            color="success"
            onClick={async () => {
              try {
                // Save catatan dan mark as selesai
                await updateStatusPengajuan(pendingSelesaiNim, statusValue);
                await updateStatusToSelesai(pendingSelesaiNim);
                setConfirmDialogOpen(false);
                setPendingSelesaiNim(null);
                setShowDetailModal(false);
                setStatusValue("");
                loadData();
                showToast("Catatan berhasil dikirim dan pengajuan ditandai selesai", "success");
              } catch (error) {
                showToast("Error: " + error.message, "error");
              }
            }}
          >
            Ya, Kirim & Tandai Selesai
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast/Snackbar */}
      <Snackbar
        open={toastOpen}
        autoHideDuration={3000}
        onClose={() => setToastOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert onClose={() => setToastOpen(false)} severity={toastSeverity} sx={{ width: "100%" }}>
          {toastMessage}
        </Alert>
      </Snackbar>

      {/* Status Edit Dialog */}
      <Dialog
        open={statusDialogOpen}
        onClose={handleCloseStatusDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 600, fontSize: "1.1rem" }}>
          Ubah Status
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              NIM: <strong>{selectedItemForStatus?.nim}</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Nama: <strong>{selectedItemForStatus?.nama}</strong>
            </Typography>
            <Box sx={{ pt: 1 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                Pilih Status Baru:
              </Typography>
              <TextField
                select
                fullWidth
                size="medium"
                value={statusValue || ""}
                onChange={(e) => setStatusValue(e.target.value)}
                variant="outlined"
              >
                <MenuItem value="">Pilih Status</MenuItem>
                <MenuItem value="Sedang diproses">Proses pengecekan</MenuItem>
                <MenuItem value="Ada catatan">Ada catatan</MenuItem>
                <MenuItem value="Selesai">Selesai</MenuItem>
              </TextField>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button variant="outlined" onClick={handleCloseStatusDialog}>
            Batal
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleSaveStatus}
            disabled={!statusValue}
          >
            Simpan Status
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
